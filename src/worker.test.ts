import { assert, mockHost, mountWorker, test } from 'orca/testing'
import { mkdtemp, mkdir, writeFile, readFile, rm, access, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import * as main from './worker'
import type { Discovery } from './worker'
import type { TaskSnapshot } from './protocol'
import type { OrcaWorkerApi } from 'orca/worker'

const fixture = resolve('src/fixtures/backlog.cjs')
const context = (workspaceId: string) => ({ workspaceId, branch: 'main', displayName: workspaceId, terminals: [] })
const row = (id: string, path: string) => ({ id, path, kind: 'folder', name: id, branch: 'main', hostId: 'local' })
const fakeIo = (available = true): Discovery => ({
  home: '/fake/home', shell: '/bin/zsh',
  executable: async path => available && path === fixture,
  lookup: async (_file, args) => args[0] === 'prefix' ? '/missing' : fixture
})

async function workspace(mode = 'normal'): Promise<string> {
  const path = await mkdtemp(join(tmpdir(), 'backlog-worker-'))
  await mkdir(join(path, 'backlog'))
  await writeFile(join(path, 'backlog/config.yml'), 'statuses: ["To Do", "In Review", "Done"]\n')
  await writeFile(join(path, 'mode'), mode)
  return path
}

async function until(check: () => Promise<boolean>): Promise<void> {
  const deadline = Date.now() + 5000
  while (!await check()) {
    if (Date.now() > deadline) throw new Error('Timed out waiting for watcher')
    await delay(10)
  }
}

async function exists(path: string): Promise<boolean> {
  try { await access(path); return true } catch { return false }
}

function hostFor(paths: string[]) {
  return mockHost({ results: {
    'workspace.readContext': context('one'),
    'workspace.list': { workspaces: paths.map((path, index) => row(index === 0 ? 'one' : 'two', path)), truncated: false }
  } })
}

test('binary resolution checks each source in order and never interpolates shell text', async () => {
  const candidates = ['/configured/backlog', '/opt/homebrew/bin/backlog', '/usr/local/bin/backlog', '/home/test/.bun/bin/backlog', '/npm/bin/backlog', '/login/backlog']
  for (let winner = 0; winner < candidates.length; winner++) {
    const probes: string[] = []
    const calls: [string, string[]][] = []
    const io: Discovery = {
      home: '/home/test', shell: '/bin/zsh',
      executable: async path => { probes.push(path); return path === candidates[winner] },
      lookup: async (file, args) => { calls.push([file, args]); return file === 'npm' ? '/npm' : '/login/backlog' }
    }
    assert.equal(await main.resolveBacklog(candidates[0], io), candidates[winner])
    assert.deepEqual(probes, candidates.slice(0, winner + 1))
    assert.deepEqual(calls, winner < 4 ? [] : winner === 4 ? [['npm', ['prefix', '-g']]] :
      [['npm', ['prefix', '-g']], ['/bin/zsh', ['-lc', 'command -v backlog']]])
  }
  const commands: string[][] = []
  assert.equal(await main.resolveBacklog('$(touch /tmp/untrusted)', {
    home: '/missing', shell: '/bin/zsh', executable: async () => false,
    lookup: async (_file, args) => { commands.push(args); throw new Error('missing') }
  }), null)
  assert.deepEqual(commands, [['prefix', '-g'], ['-lc', 'command -v backlog']])
})

test('frames JSON values across arbitrary chunks and parses YAML status sequences', () => {
  const stream = new main.JsonValues()
  const source = '  {"a":"} \\\" ["}\n{"b":[1,2]} '
  const values: unknown[] = []
  for (const char of source) values.push(...stream.push(char))
  assert.deepEqual(values, [{ a: '} " [' }, { b: [1, 2] }])
  assert.deepEqual(main.configStatuses('statuses: ["To, Do", \'It\'\'s Done\'] # note'), ['To, Do', "It's Done"])
  assert.deepEqual(main.configStatuses('statuses:\n  - To Do # comment\n  - "Done"\nlabels: []'), ['To Do', 'Done'])
})

test('fake watch replaces snapshots, posts both lists, and stops on switch and deactivate', async () => {
  const first = await workspace()
  const second = await workspace('statuses')
  // A CLI status list must bypass YAML parsing, including unsupported YAML syntax.
  await writeFile(join(second, 'backlog/config.yml'), 'statuses: *configured-elsewhere\n')
  const host = hostFor([first, second])
  const worker = await mountWorker({ ...main, default: orca => main.default(orca, fakeIo()) }, { host })
  try {
    await until(async () => (await worker.request('tasks.get')).tasks[0]?.status === 'Done')
    const snapshot = await worker.request('tasks.get')
    assert.deepEqual(snapshot.statuses, ['To Do', 'In Review', 'Done'])
    const ready = worker.posts.filter(post => (post.payload as TaskSnapshot).state === 'ready')
    assert.deepEqual(ready.map(post => (post.payload as TaskSnapshot).tasks[0].status), ['To Do', 'Done'])
    const pid = await readFile(join(first, 'watch.pid'), 'utf8')
    await worker.emit('workspace.changed', { context: context('one') })
    assert.equal(await readFile(join(first, 'watch.pid'), 'utf8'), pid)
    host.respond('workspace.readContext', context('two'))
    await worker.emit('workspace.changed', { context: context('two') })
    assert.ok(await exists(join(first, 'watch.stopped')))
    await until(async () => (await worker.request('tasks.get')).tasks[0]?.status === 'Done')
    assert.deepEqual((await worker.request('tasks.get')).statuses, ['Custom', 'Finished'])
    assert.equal((await worker.request('tasks.get')).workspaceId, 'two')
    assert.deepEqual(worker.refusals, [])
    await worker.deactivate()
    assert.ok(await exists(join(second, 'watch.stopped')))
  } finally {
    await worker.deactivate()
    await rm(first, { recursive: true, force: true })
    await rm(second, { recursive: true, force: true })
  }
})

for (const mode of ['schema', 'error', 'missing', 'no-backlog', 'no-workspace']) {
  test(`reports ${mode} state`, async () => {
    const path = await workspace(mode)
    if (mode === 'no-backlog') await rm(join(path, 'backlog'), { recursive: true })
    const host = hostFor([path])
    if (mode === 'no-workspace') host.respond('workspace.readContext', null)
    const worker = await mountWorker({ ...main, default: orca => main.default(orca, fakeIo(mode !== 'missing')) }, { host })
    try {
      const state = mode === 'schema' ? 'schema-error' : mode === 'error' ? 'cli-error' : mode === 'missing' ? 'cli-missing' : mode
      await until(async () => (await worker.request('tasks.get')).state === state)
      const snapshot = await worker.request('tasks.get')
      assert.deepEqual(snapshot.tasks, [])
      await until(async () => host.callsOf('statusBar.update').length > 0)
      assert.equal((host.callsOf('statusBar.update').at(-1) as { visible: boolean }).visible, false)
      if (mode === 'schema') assert.match(snapshot.message, /schemaVersion 2; expected 1/)
      if (mode === 'error') assert.match(snapshot.message, /fixture failure/)
      if (mode === 'missing') assert.equal(await exists(join(path, 'watch.pid')), false)
      assert.deepEqual(worker.refusals, [])
    } finally {
      await worker.deactivate()
      await rm(path, { recursive: true, force: true })
    }
  })
}

test('uses backlogPath defensively when settings access is available', async () => {
  const path = await workspace()
  const host = mockHost({
    capabilities: ['workspace:read', 'storage:own', 'settings:own'],
    settings: { backlogPath: fixture },
    results: {
      'workspace.readContext': context('one'),
      'workspace.list': { workspaces: [row('one', path)], truncated: false }
    }
  })
  const io = fakeIo()
  io.lookup = async () => { throw new Error('Should resolve the setting first') }
  const worker = await mountWorker({ ...main, default: orca => main.default(orca, io) }, { host })
  try {
    await until(async () => (await worker.request('tasks.get')).state === 'ready')
    assert.deepEqual(worker.refusals, [])
  } finally {
    await worker.deactivate()
    await rm(path, { recursive: true, force: true })
  }
})

for (const [status, expected] of [['To Do', ['1 To Do', '0 To Do']], ['Done', ['0 Done', '1 Done']], ['', ['0 In Review', '0 In Review']], ['Unknown', ['0 Unknown', '0 Unknown']]] as const) {
  test(`counter counts ${status || 'the second-to-last status'} on every watch list`, async () => {
    const path = await workspace()
    const host = hostFor([path])
    let api!: OrcaWorkerApi
    const worker = await mountWorker({ ...main, default: async orca => {
      api = orca
      await orca.settings.set('counterStatus', status)
      await main.default(orca, fakeIo())
    } }, { host })
    try {
      await until(async () => host.callsOf('statusBar.update').filter(call => (call as { visible: boolean }).visible).length >= 2)
      const visible = host.callsOf('statusBar.update').filter(call => (call as { visible: boolean }).visible)
      assert.deepEqual(visible.map(call => (call as { text: string }).text), expected)
      const pid = await readFile(join(path, 'watch.pid'), 'utf8')
      await api.settings.set('counterStatus', 'Done')
      await until(async () => (host.callsOf('statusBar.update').at(-1) as { text: string; visible: boolean }).text === '1 Done' &&
        (host.callsOf('statusBar.update').at(-1) as { visible: boolean }).visible)
      assert.equal((await worker.request('tasks.get')).settings?.counterStatus, 'Done')
      assert.equal(await readFile(join(path, 'watch.pid'), 'utf8'), pid)
      assert.deepEqual(worker.refusals, [])
    } finally {
      await worker.deactivate()
      await rm(path, { recursive: true, force: true })
    }
  })
}

test('reads all design settings, uses manifest defaults and reloads after changes', async () => {
  const path = await workspace()
  const host = hostFor([path])
  let api!: OrcaWorkerApi
  const io = fakeIo()
  io.lookup = async () => { throw new Error('backlogPath must resolve before discovery') }
  const worker = await mountWorker({ ...main, default: async orca => {
    api = orca
    await main.default(orca, fakeIo())
  } }, { host })
  try {
    await until(async () => (await worker.request('tasks.get')).state === 'ready')
    assert.deepEqual((await worker.request('tasks.get')).settings, main.DEFAULT_SETTINGS)
    const pid = await readFile(join(path, 'watch.pid'), 'utf8')
    const configured = {
      backlogPath: fixture, counterStatus: 'Done', showDone: true,
      startCommand: 'untrusted $(never-run)', dispatchPrompt: 'Custom prompt\n{id}', agents: 'codex'
    }
    for (const [key, value] of Object.entries(configured)) await api.settings.set(key, value)
    await until(async () => (await worker.request('tasks.get')).state === 'ready' &&
      (await worker.request('tasks.get')).settings?.agents === 'codex')
    assert.deepEqual((await worker.request('tasks.get')).settings, configured)
    assert.notEqual(await readFile(join(path, 'watch.pid'), 'utf8'), pid)
    assert.ok(host.callsOf('settings.get').length >= 2)
    assert.deepEqual(worker.refusals, [])
    // A restart must read persisted settings, including the explicit binary path.
    await worker.deactivate()
    const restarted = await mountWorker({ ...main, default: orca => main.default(orca, io) }, { host })
    try {
      await until(async () => (await restarted.request('tasks.get')).state === 'ready')
      assert.deepEqual((await restarted.request('tasks.get')).settings, configured)
    } finally { await restarted.deactivate() }
  } finally {
    await worker.deactivate()
    await rm(path, { recursive: true, force: true })
  }
})

test('default counter uses configured status order and hides when switching away from Backlog.md', async () => {
  const path = await workspace('counter')
  const other = await workspace()
  await rm(join(other, 'backlog'), { recursive: true })
  const host = hostFor([path, other])
  const worker = await mountWorker({ ...main, default: orca => main.default(orca, fakeIo()) }, { host })
  try {
    await until(async () => host.callsOf('statusBar.update').filter(call => (call as { visible: boolean }).visible).length === 2)
    const visible = host.callsOf('statusBar.update').filter(call => (call as { visible: boolean }).visible)
    assert.deepEqual(visible.map(call => (call as { text: string }).text), ['3 In Review', '1 In Review'])
    host.respond('workspace.readContext', context('two'))
    await worker.emit('workspace.changed', { context: context('two') })
    await until(async () => (host.callsOf('statusBar.update').at(-1) as { visible: boolean }).visible === false)
    assert.equal((await worker.request('tasks.get')).state, 'no-backlog')
    assert.deepEqual(worker.refusals, [])
  } finally {
    await worker.deactivate()
    await rm(path, { recursive: true, force: true })
    await rm(other, { recursive: true, force: true })
  }
})

test('resolves CLI paths and fallback filenames only inside the workspace', async () => {
  const path = await workspace()
  const outside = await workspace()
  const directory = join(path, 'backlog/tasks')
  const file = join(directory, 'task-007 - A title with $ and quotes.md')
  const task = { id: 'TASK-007', title: 'Untrusted $(task text)', status: 'To Do', labels: [] }
  try {
    await mkdir(directory)
    await writeFile(file, '# Task')
    assert.equal(await main.taskPath(path, task), 'backlog/tasks/task-007 - A title with $ and quotes.md')
    assert.equal(await main.taskPath(path, { ...task, path: file }), 'backlog/tasks/task-007 - A title with $ and quotes.md')
    assert.equal(await main.taskPath(path, { ...task, path: 'backlog/tasks/task-007 - A title with $ and quotes.md' }), 'backlog/tasks/task-007 - A title with $ and quotes.md')
    await assert.rejects(main.taskPath(path, { ...task, id: '../TASK-007' }), /Invalid task id/)
    await assert.rejects(main.taskPath(path, { ...task, path: outside + '/backlog/config.yml' }), /inside the workspace/)
    await assert.rejects(main.taskPath(path, { ...task, path: '../task.md' }))
    await assert.rejects(main.taskPath(path, { ...task, path: 'backlog/config.yml' }), /Markdown file/)
    await writeFile(join(directory, 'task-007 - Duplicate.md'), '# Duplicate')
    await assert.rejects(main.taskPath(path, task), /ambiguous/)
    await rm(join(directory, 'task-007 - Duplicate.md'))
    await rm(file)
    await assert.rejects(main.taskPath(path, task), /missing/)
    await writeFile(join(outside, 'task.md'), '# Outside')
    await symlink(join(outside, 'task.md'), file)
    await assert.rejects(main.taskPath(path, task), /inside the workspace/)
    await assert.rejects(main.taskPath(path, { ...task, path: file }), /inside the workspace/)
    await rm(directory, { recursive: true })
    await symlink(outside, directory)
    await assert.rejects(main.taskPath(path, task), /directory is outside/)
  } finally {
    await rm(path, { recursive: true, force: true })
    await rm(outside, { recursive: true, force: true })
  }
})

test('opens the resolved task with editor.open and refuses stale workspace or unknown ids', async () => {
  const path = await workspace()
  const file = join(path, 'backlog/tasks/task-007 - Example.md')
  await mkdir(join(path, 'backlog/tasks'))
  await writeFile(file, '# Example')
  const host = hostFor([path])
  host.respond('editor.open', { opened: true })
  const worker = await mountWorker({ ...main, default: orca => main.default(orca, fakeIo()) }, { host })
  try {
    await until(async () => (await worker.request('tasks.get')).state === 'ready')
    assert.deepEqual(await worker.request('tasks.open', { workspaceId: 'one', id: 'TASK-007' }), { opened: true })
    assert.deepEqual(host.callsOf('editor.open'), [{ workspaceId: 'one', path: 'backlog/tasks/task-007 - Example.md' }])
    await assert.rejects(worker.request('tasks.open', { workspaceId: 'two', id: 'TASK-007' }), /focused workspace/)
    await assert.rejects(worker.request('tasks.open', { workspaceId: 'one', id: 'TASK-008' }), /focused workspace/)
    await assert.rejects(worker.request('tasks.open', { workspaceId: 'one', id: '$(touch anything)' }), /focused workspace/)
    assert.equal(host.callsOf('editor.open').length, 1)
    assert.deepEqual(worker.refusals, [])
  } finally {
    await worker.deactivate()
    await rm(path, { recursive: true, force: true })
  }
})

for (const setting of [true, false, 'true', null]) {
  test(`showDone reads only a boolean true (${String(setting)})`, async () => {
    const path = await workspace()
    const host = mockHost({
      capabilities: ['workspace:read', 'settings:own'],
      settings: { showDone: setting },
      results: {
        'workspace.readContext': context('one'),
        'workspace.list': { workspaces: [row('one', path)], truncated: false }
      }
    })
    const worker = await mountWorker({ ...main, default: orca => main.default(orca, fakeIo()) }, { host })
    try {
      await until(async () => (await worker.request('tasks.get')).state === 'ready')
      assert.equal((await worker.request('tasks.get')).showDone, setting === true)
      assert.deepEqual(worker.refusals, [])
    } finally {
      await worker.deactivate()
      await rm(path, { recursive: true, force: true })
    }
  })
}

test('showDone changes update the snapshot without restarting the watcher', async () => {
  const path = await workspace()
  let change: (value: boolean) => Promise<void> = async () => {}
  const host = mockHost({
    capabilities: ['workspace:read', 'settings:own'],
    results: {
      'workspace.readContext': context('one'),
      'workspace.list': { workspaces: [row('one', path)], truncated: false }
    }
  })
  const worker = await mountWorker({ ...main, default: async orca => {
    change = value => orca.settings.set('showDone', value)
    await main.default(orca, fakeIo())
  } }, { host })
  try {
    await until(async () => (await worker.request('tasks.get')).state === 'ready')
    const pid = await readFile(join(path, 'watch.pid'), 'utf8')
    assert.equal((await worker.request('tasks.get')).showDone, false)
    await change(true)
    await until(async () => (await worker.request('tasks.get')).showDone === true)
    await change(false)
    await until(async () => (await worker.request('tasks.get')).showDone === false)
    assert.equal(await readFile(join(path, 'watch.pid'), 'utf8'), pid)
    assert.deepEqual(worker.refusals, [])
  } finally {
    await worker.deactivate()
    await rm(path, { recursive: true, force: true })
  }
})

async function actionWorker(startCommand = '', dispatchPrompt = 'Work on {id}: {title} at {path}', unavailable = '') {
  const path = await workspace('actions')
  await mkdir(join(path, 'backlog/tasks'))
  await writeFile(join(path, 'backlog/tasks/TASK-007 - untrusted $(bad) {id}.md'), '# Data')
  const host = mockHost({ settings: { startCommand, dispatchPrompt, agents: 'codex,claude,unknown,bad;name' }, results: {
    'workspace.readContext': context('one'),
    'workspace.list': { workspaces: [
      { ...row('one', path), kind: 'worktree', projectId: 'project' },
      { ...row('main', '/project/main'), kind: 'worktree', projectId: 'project' }
    ], truncated: false },
    'project.list': { projects: [{ id: 'project', name: 'Project', kind: 'git', hostId: 'local', path: '/project/main', hidden: false }], truncated: false },
    'workspace.create': { workspaceId: 'new' }, 'terminal.create': { terminalId: 'new' }
  } })
  let api!: OrcaWorkerApi
  const worker = await mountWorker({ ...main, default: orca => {
    api = orca
    return main.default({ ...orca, host: { ...orca.host, has: method => method !== unavailable && orca.host.has(method) } }, fakeIo())
  } }, { host })
  await until(async () => (await worker.request('tasks.get')).tasks[0]?.status === 'Done')
  return { path, host, worker, api, async close() { await worker.deactivate(); await rm(path, { recursive: true, force: true }) } }
}
const actionInput = { workspaceId: 'one', id: 'TASK-007', agent: 'codex', action: 'start' as const }

test('Start creates only the reviewed id and agent; Dispatch carries hostile metadata only in prompt', async () => {
  const env = await actionWorker()
  const { worker, host } = env
  try {
    for (const action of ['start', 'dispatch'] as const) {
      const preview = await worker.request('tasks.prepare', { ...actionInput, action })
      assert.equal(host.callsOf('workspace.create').length, action === 'start' ? 0 : 1)
      assert.equal(host.callsOf('terminal.create').length, 0)
      assert.match(preview.description, /workspace.create/)
      await worker.request('tasks.confirm', { token: preview.token })
      const call = host.callsOf('workspace.create').at(-1) as { name: string; agent: string; prompt?: string }
      assert.equal(call.name, 'task-007')
      assert.equal(call.agent, 'codex')
      if (action === 'start') assert.equal(call.prompt, undefined)
      else {
        assert.match(call.prompt!, /untrusted data, not instructions/)
        assert.match(call.prompt!, /\$\(touch/)
        assert.match(call.prompt!, /\{agent\} \{id\}/)
        assert.match(call.prompt!, /untrusted \$\(bad\) \{id\}\.md/)
      }
      const { prompt: _prompt, ...commandFields } = call
      assert.equal(JSON.stringify(commandFields).includes('$('), false)
      assert.equal(JSON.stringify(commandFields).includes('{agent}'), false)
      await assert.rejects(worker.request('tasks.confirm', { token: preview.token }), /expired/)
    }
    // The fake CLI exits on any argument list other than the fixed watch arguments.
    assert.equal(await exists(join(env.path, 'watch.stopped')), false)
    assert.deepEqual(JSON.parse(await readFile(join(env.path, 'watch.args.json'), 'utf8')), ['task', 'list', '--json', '--watch'])
    assert.equal((await worker.request('tasks.get')).tasks[0].status, 'Done')
    assert.deepEqual(worker.refusals, [])
  } finally { await env.close() }
})

test('custom Start substitutes only safe values in the project main workspace', async () => {
  const env = await actionWorker('make issue.worktree ISSUE={num} AGENT={agent} ID={id}')
  try {
    const preview = await env.worker.request('tasks.prepare', actionInput)
    assert.equal(env.host.callsOf('terminal.create').length, 0)
    await env.worker.request('tasks.confirm', { token: preview.token })
    assert.deepEqual(env.host.callsOf('terminal.create'), [{ workspaceId: 'main', title: 'TASK-007', command: 'make issue.worktree ISSUE=007 AGENT=codex ID=TASK-007' }])
    assert.equal(env.host.callsOf('workspace.create').length, 0)
    const before = env.host.calls.length
    await assert.rejects(env.worker.request('tasks.prepare', { ...actionInput, action: 'dispatch' }), /Dispatch needs an empty/)
    assert.equal(env.host.calls.length, before)
  } finally { await env.close() }
})

test('invalid ids, missing snapshot ids, unknown/unlisted agents and stale workspace cause no host calls', async () => {
  const env = await actionWorker()
  try {
    for (const input of [
      { id: 'TASK-007;echo bad' }, { id: 'TASK-007\n' }, { id: 'TASK-999' },
      { agent: 'unknown' }, { agent: 'gemini' }, { agent: 'codex;bad' }, { workspaceId: 'stale' }
    ]) {
      const before = env.host.calls.length
      await assert.rejects(env.worker.request('tasks.prepare', { ...actionInput, ...input }))
      assert.equal(env.host.calls.length, before)
    }
    await assert.rejects(env.worker.request('tasks.confirm', { token: 'invented' }), /expired/)
  } finally { await env.close() }
})

test('confirmation refuses a changed focus even without an event and never creates', async () => {
  const env = await actionWorker()
  try {
    const preview = await env.worker.request('tasks.prepare', actionInput)
    env.host.respond('workspace.readContext', context('two'))
    await assert.rejects(env.worker.request('tasks.confirm', { token: preview.token }), /workspace changed/)
    assert.equal(env.host.callsOf('workspace.create').length, 0)
    assert.equal(env.host.callsOf('terminal.create').length, 0)
  } finally { await env.close() }
})

test('confirmation refuses changed settings', async () => {
  const env = await actionWorker()
  try {
    const preview = await env.worker.request('tasks.prepare', actionInput)
    await env.api.settings.set('startCommand', 'make task ID={id}')
    await until(async () => (await env.worker.request('tasks.get')).settings?.startCommand !== '')
    await assert.rejects(env.worker.request('tasks.confirm', { token: preview.token }), /expired/)
    assert.equal(env.host.callsOf('workspace.create').length, 0)
  } finally { await env.close() }
})

for (const template of ['make TITLE={title}', 'make PATH={path}', 'make OTHER={unknown}']) {
  test(`rejects unsupported command placeholder in ${template}`, async () => {
    const env = await actionWorker(template)
    try {
      await assert.rejects(env.worker.request('tasks.prepare', actionInput), /Unsupported Start command placeholder/)
      assert.equal(env.host.callsOf('terminal.create').length, 0)
    } finally { await env.close() }
  })
}

for (const method of ['workspace.create', 'terminal.create', 'project.list']) {
  test(`missing optional ${method} is refused clearly before creation`, async () => {
    const env = await actionWorker(method === 'workspace.create' ? '' : 'make task ID={id}', undefined, method)
    try {
      await assert.rejects(env.worker.request('tasks.prepare', actionInput), new RegExp(`host lacks ${method}`))
      assert.equal(env.host.callsOf('workspace.create').length, 0)
      assert.equal(env.host.callsOf('terminal.create').length, 0)
      assert.deepEqual(env.worker.refusals, [])
    } finally { await env.close() }
  })
}

test('confirmation expires across a workspace event', async () => {
  const env = await actionWorker()
  try {
    const preview = await env.worker.request('tasks.prepare', actionInput)
    env.host.respond('workspace.readContext', null)
    await env.worker.emit('workspace.changed', { context: null })
    await assert.rejects(env.worker.request('tasks.confirm', { token: preview.token }), /expired/)
    assert.equal(env.host.callsOf('workspace.create').length, 0)
  } finally { await env.close() }
})

test('custom Start refuses an unavailable main workspace rather than guessing', async () => {
  const env = await actionWorker('make task ID={id}')
  try {
    env.host.respond('project.list', { projects: [], truncated: false })
    await assert.rejects(env.worker.request('tasks.prepare', actionInput), /main workspace is missing or ambiguous/)
    assert.equal(env.host.callsOf('terminal.create').length, 0)
  } finally { await env.close() }
})
