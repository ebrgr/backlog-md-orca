import type { TaskSnapshot } from './protocol'

// Made-up tasks keep check scenarios independent of the user's workspace and CLI.
export const ready: TaskSnapshot = {
  state: 'ready', workspaceId: 'demo', statuses: ['Queued', 'In Review', 'Finished'], message: '',
  tasks: [
    { id: 'TASK-003', title: 'Ship the panel', status: 'Finished', labels: ['release'] },
    { id: 'TASK-002', title: 'Polish keyboard navigation', status: 'In Review', labels: ['accessibility'], priority: 'high', acceptanceCriteriaCompleted: 2, acceptanceCriteriaCount: 4 },
    { id: 'TASK-001', title: 'Build the list', status: 'Queued', labels: ['panel'] }
  ]
}

export const states: Record<string, TaskSnapshot> = {
  loading: { ...ready, state: 'loading', tasks: [], message: 'Loading Backlog.md…' },
  noWorkspace: { ...ready, state: 'no-workspace', workspaceId: null, tasks: [], message: 'Focus a workspace to read its Backlog.md tasks.' },
  noBacklog: { ...ready, state: 'no-backlog', tasks: [], message: 'This workspace has no Backlog.md configuration.' },
  cliMissing: { ...ready, state: 'cli-missing', tasks: [], message: 'Backlog CLI not found. Install Backlog.md or configure backlogPath.' },
  cliError: { ...ready, state: 'cli-error', tasks: [], message: 'Backlog CLI watch stopped (2). fixture failure' },
  schemaError: { ...ready, state: 'schema-error', tasks: [], message: 'Unsupported Backlog schemaVersion 2; expected 1.' }
}
