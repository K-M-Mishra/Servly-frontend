import { describe, expect, it } from 'vitest'
import { cities, getAvailableWorkers, nearbyTravelFee } from '../localities'
import { services } from '../services'

describe('services & localities catalogue', () => {
  it('defines 12 service categories with valid positive fees and experience', () => {
    expect(services).toHaveLength(12)
    for (const service of services) {
      expect(service.name).toBeTruthy()
      expect(service.professionals.length).toBeGreaterThan(0)
      for (const pro of service.professionals) {
        expect(pro.fee).toBeGreaterThan(0)
        expect(pro.experience).toBeGreaterThan(0)
      }
    }
  })

  it('returns only available local workers for a valid city and locality', () => {
    const workers = getAvailableWorkers('Lucknow', 'Indira Nagar', 'local')
    expect(workers.length).toBeGreaterThan(0)
    expect(workers.every((w) => w.city === 'Lucknow' && w.area === 'Indira Nagar' && w.available)).toBe(true)
  })

  it('excludes unavailable workers from local results', () => {
    const delhiLajpat = getAvailableWorkers('Delhi', 'Lajpat Nagar', 'local')
    expect(delhiLajpat.some((w) => w.name === 'Dev Mehta')).toBe(false)
    expect(delhiLajpat.some((w) => w.name === 'Naveen Arora')).toBe(true)
  })

  it('expands to neighbouring zones when scope is nearby', () => {
    const nearby = getAvailableWorkers('Lucknow', 'Indira Nagar', 'nearby')
    const neighbours = cities.Lucknow['Indira Nagar']
    expect(nearby.length).toBeGreaterThan(0)
    expect(nearby.every((w) => neighbours.includes(w.area))).toBe(true)
    expect(nearbyTravelFee).toBe(49)
  })

  it('handles missing or unknown city/area safely without throwing', () => {
    expect(getAvailableWorkers('Lucknow', '', 'local')).toEqual([])
    expect(getAvailableWorkers('UnknownCity', 'Indira Nagar', 'local')).toEqual([])
    expect(getAvailableWorkers('Lucknow', 'UnknownArea', 'nearby')).toEqual([])
  })
})
