import { atom, Heading, plugin, read, set, Stack, Text, type PanelContext } from 'orca'
import type { TaskSnapshot } from './protocol'

const snapshot = atom<TaskSnapshot | null>(null)

export function setup(ctx: PanelContext): void {
  ctx.subscriptions.push(plugin.on('tasks.changed', value => set(snapshot, value)))
  void plugin.request('tasks.get').then(value => set(snapshot, value))
}

// TASK-002 adds grouped tasks, filtering and the complete panel UI.
export default function Panel() {
  const value = read(snapshot)
  return <Stack gap="md">
    <Heading>Backlog.md</Heading>
    <Text>{value?.state === 'ready' ? `${value.tasks.length} tasks` : value?.message || 'Loading Backlog.md…'}</Text>
  </Stack>
}
