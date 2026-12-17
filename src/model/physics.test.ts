import { describe, expect, it } from 'vitest'
import {
  averagePowerTw,
  capacityTw,
  capexTrillionUsd,
  capitalRecoveryFactor,
  electricityForFuelTwh,
  storageCapexTrillionUsd,
  storageEnergyTwh,
  vreLossFactor,
} from './physics'

const PETROLEUM_TWH = 65_000

describe('spec arithmetic benchmarks', () => {
  const powerTw = averagePowerTw(PETROLEUM_TWH)

  it('converts 65,000 TWh/year into continuous power', () => {
    expect(powerTw).toBeCloseTo(7.4201, 3)
  })

  it('sizes nuclear at a 90% capacity factor and $3,000/kW', () => {
    const nuclearTw = capacityTw(PETROLEUM_TWH, 0.9)
    expect(nuclearTw).toBeCloseTo(8.2445, 3)
    expect(capexTrillionUsd(nuclearTw, 3_000)).toBeCloseTo(24.73, 1)
  })

  it('sizes the synthetic-fuel electricity input', () => {
    const electricity = electricityForFuelTwh(PETROLEUM_TWH, 0.6)
    expect(electricity).toBeCloseTo(108_333.33, 1)
    const nuclearTw = capacityTw(electricity, 0.9)
    expect(nuclearTw).toBeCloseTo(13.7418, 2)
    expect(capexTrillionUsd(nuclearTw, 3_000)).toBeCloseTo(41.23, 1)
    expect(capexTrillionUsd(nuclearTw, 1_500)).toBeCloseTo(20.61, 1)
  })

  it('sizes the solar energy lower bound and the storage-loss case', () => {
    const solarTw = capacityTw(PETROLEUM_TWH, 0.2)
    expect(solarTw).toBeCloseTo(37.1005, 3)
    const withStorage = solarTw * vreLossFactor(0.8, 0.9, 1)
    expect(withStorage).toBeCloseTo(40.4, 1)
    expect(capexTrillionUsd(withStorage, 300) + storageCapexTrillionUsd(storageEnergyTwh(powerTw, 24 * 7), 70)).toBeCloseTo(99.38, 1)
  })

  it('prices seven days of usable storage at $70/kWh', () => {
    const energy = storageEnergyTwh(powerTw, 24 * 7)
    expect(energy).toBeCloseTo(1246.58, 1)
    expect(storageCapexTrillionUsd(energy, 70)).toBeCloseTo(87.26, 1)
  })

  it('uses a 1/N capital recovery factor at a zero discount rate', () => {
    expect(capitalRecoveryFactor(0, 20)).toBeCloseTo(0.05, 8)
    expect(capitalRecoveryFactor(0.07, 60)).toBeGreaterThan(0.07)
    expect(capitalRecoveryFactor(0.07, 60)).toBeLessThan(0.08)
  })
})
