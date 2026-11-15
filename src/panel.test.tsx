import { assert, mockHost, mount, test } from 'orca/testing'
import * as panel from './panel'
import type { TaskSnapshot } from './protocol'

test('shows the worker snapshot and subsequent states', async () => {
  const snapshot: TaskSnapshot = { state: 'ready', workspaceId: 'one', tasks: [], statuses: ['To Do'], message: '' }
  const view = await mount(panel, { host: mockHost({ requests: { 'tasks.get': () => snapshot } }) })
  assert.ok(view.find({ text: '0 tasks' }))
  await view.post('tasks.changed', { ...snapshot, state: 'cli-missing', message: 'Backlog CLI not found.' })
  assert.ok(view.find({ text: 'Backlog CLI not found.' }))
  assert.deepEqual(view.errors, [])
  assert.deepEqual(view.refusals, [])
  await view.unmount()
})
