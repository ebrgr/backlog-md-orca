import {
  atom, Badge, Button, Collapsible, EmptyState, Heading, Input, List, ListItem,
  Markdown, plugin, read, Row, set, Stack, Text, type PanelContext
} from 'orca'
import type { BacklogTask, TaskSnapshot } from './protocol'

const snapshot = atom<TaskSnapshot | null>(null)
const search = atom('search', '', { persist: 'plugin' })
const openError = atom('')
const titles: Record<TaskSnapshot['state'], string> = {
  loading: 'Loading Backlog.md…', ready: 'Backlog.md',
  'no-workspace': 'No workspace selected', 'no-backlog': 'No Backlog.md found',
  'cli-missing': 'Backlog CLI not found', 'cli-error': 'Could not read tasks',
  'schema-error': 'Unsupported Backlog response'
}

export function setup(ctx: PanelContext): void {
  let receivedUpdate = false
  ctx.subscriptions.push(plugin.on('tasks.changed', value => {
    receivedUpdate = true
    set(snapshot, value)
    set(openError, '')
  }))
  // A watch update can arrive before the initial request resolves; keep the newer value.
  void plugin.request('tasks.get').then(value => {
    if (!ctx.signal.aborted && !receivedUpdate) set(snapshot, value)
  }).catch(error => {
    if (!ctx.signal.aborted && !receivedUpdate) set(snapshot, {
      state: 'cli-error', workspaceId: null, tasks: [], statuses: [], message: String(error)
    })
  })
}

async function openTask(workspaceId: string, id: string): Promise<void> {
  set(openError, '')
  try { await plugin.request('tasks.open', { workspaceId, id }) }
  catch (error) { set(openError, String(error)) }
}

function matches(task: BacklogTask, query: string): boolean {
  return [task.id, task.title, ...task.labels].some(value => value.toLowerCase().includes(query))
}

export default function Panel() {
  const value = read(snapshot)
  const query = read(search).trim().toLowerCase()
  const error = read(openError)
  if (!value || value.state !== 'ready') {
    const state = value?.state || 'loading'
    return <Stack gap="md">
      <Heading>Backlog.md</Heading>
      <EmptyState title={titles[state]} description={value?.message || 'Waiting for the task snapshot.'} />
      {state === 'cli-missing' ? <Markdown content="Install the Backlog.md CLI, or set **backlogPath** to the absolute path of an installed executable in the plugin settings." /> : null}
    </Stack>
  }
  const statuses = value.showDone === true ? value.statuses : value.statuses.slice(0, -1)
  const tasks = value.tasks.filter(task => !task.archived && statuses.includes(task.status) && matches(task, query))
  return <Stack gap="md">
    <Heading>Backlog.md</Heading>
    <Input key="search" label="Search tasks" type="search" placeholder="Search id, title or label"
      value={read(search)} onChange={text => set(search, text)} />
    {query ? <Button variant="ghost" onPress={() => set(search, '')}>Clear search</Button> : null}
    {error ? <EmptyState title="Could not open task" description={error} /> : null}
    {!tasks.length ? <EmptyState title={query ? 'No matching tasks' : 'No tasks to show'}
      description={query ? 'Try another id, title or label.' : value.showDone === true ? 'This workspace has no active tasks.' : 'Tasks in the last status are hidden unless Show done is enabled.'} /> : null}
    {statuses.map(status => {
      const items = tasks.filter(task => task.status === status)
      return <Collapsible key={status} title={status} description={`${items.length} tasks`} defaultOpen>
        <List label={`${status} tasks`}>
          {items.map(task => <ListItem key={task.id} title={`${task.id} · ${task.title}`}
            disabled={!value.workspaceId}
            onPress={() => value.workspaceId ? openTask(value.workspaceId, task.id) : undefined}>
            <Row gap="xs" wrap>
              {task.labels.map(label => <Badge key={label}>{label}</Badge>)}
              {task.priority ? <Badge tone="accent">{task.priority}</Badge> : null}
              <Text muted size="xs">{`${task.acceptanceCriteriaCompleted ?? 0}/${task.acceptanceCriteriaCount ?? 0} criteria`}</Text>
            </Row>
          </ListItem>)}
        </List>
      </Collapsible>
    })}
  </Stack>
}
