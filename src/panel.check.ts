import { defineCheck } from 'orca/testing'
import { ready, states } from './panel-data'

export default defineCheck({
  grouped: { requests: { 'tasks.get': ready, 'tasks.open': { opened: true } } },
  showDone: { requests: { 'tasks.get': { ...ready, showDone: true } } },
  searchById: { requests: { 'tasks.get': ready }, persisted: { plugin: { search: 'TASK-002' } } },
  searchByTitle: { requests: { 'tasks.get': ready }, persisted: { plugin: { search: 'keyboard' } } },
  searchByLabel: { requests: { 'tasks.get': ready }, persisted: { plugin: { search: 'panel' } } },
  noMatches: { requests: { 'tasks.get': ready }, persisted: { plugin: { search: 'absent' } } },
  empty: { requests: { 'tasks.get': { ...ready, tasks: [] } } },
  ...Object.fromEntries(Object.entries(states).map(([name, snapshot]) => [name, { requests: { 'tasks.get': snapshot } }]))
})
