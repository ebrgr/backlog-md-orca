export type BacklogTask = {
  id: string
  title: string
  status: string
  labels: string[]
  priority?: string | null
  acceptanceCriteriaCompleted?: number
  acceptanceCriteriaCount?: number
  updatedAt?: string | null
  archived?: boolean
  path?: string
}

export type PluginSettings = {
  backlogPath: string
  counterStatus: string
  showDone: boolean
  startCommand: string
  dispatchPrompt: string
  agents: string
}

export type TaskSnapshot = {
  state: 'loading' | 'ready' | 'no-workspace' | 'no-backlog' | 'cli-missing' | 'cli-error' | 'schema-error'
  workspaceId: string | null
  tasks: BacklogTask[]
  statuses: string[]
  message: string
  settings?: PluginSettings
  /** Mirrors settings.showDone for the panel. */
  showDone?: boolean
}

declare module 'orca' {
  interface PluginRequests {
    'tasks.get': { output: TaskSnapshot }
    'tasks.open': { input: { workspaceId: string; id: string }; output: { opened: true } }
  }
  interface PluginPanelEvents {
    'tasks.changed': TaskSnapshot
  }
}
