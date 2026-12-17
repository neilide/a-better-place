import type { ScenarioId, ScenarioMeta } from './types'

export const SCENARIOS: ScenarioMeta[] = [
  {
    id: 'A',
    supply: 'nuclear',
    endUse: 'synfuel',
    name: 'Nuclear + synthetic fuels',
    film: 'Nuclear · Fuels',
    supplyLabel: 'Firm nuclear',
    endUseLabel: 'Synthetic fuels',
  },
  {
    id: 'B',
    supply: 'vre',
    endUse: 'synfuel',
    name: 'Wind & solar + synthetic fuels',
    film: 'Wind & solar · Fuels',
    supplyLabel: 'Wind and solar',
    endUseLabel: 'Synthetic fuels',
  },
  {
    id: 'C',
    supply: 'nuclear',
    endUse: 'electrify',
    name: 'Nuclear + electrification',
    film: 'Nuclear · Electric',
    supplyLabel: 'Firm nuclear',
    endUseLabel: 'Electrify uses',
  },
  {
    id: 'D',
    supply: 'vre',
    endUse: 'electrify',
    name: 'Wind & solar + electrification',
    film: 'Wind & solar · Electric',
    supplyLabel: 'Wind and solar',
    endUseLabel: 'Electrify uses',
  },
]

export function scenarioMeta(id: ScenarioId): ScenarioMeta {
  const found = SCENARIOS.find((scenario) => scenario.id === id)
  if (!found) throw new Error(`Unknown scenario ${id}`)
  return found
}
