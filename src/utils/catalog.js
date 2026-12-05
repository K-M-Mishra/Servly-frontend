import { services } from '../services'
import { cities } from '../localities'

/** Pre-sorted list of all supported cities. */
export const CITY_NAMES = Object.freeze(Object.keys(cities).sort())

const areaCache = new Map()
for (const cityName of CITY_NAMES) {
  areaCache.set(cityName, Object.freeze(Object.keys(cities[cityName]).sort()))
}

/**
 * Returns sorted locality names for a given city.
 * @param {string} city
 * @returns {readonly string[]}
 */
export function getAreaNames(city) {
  return areaCache.get(city) ?? []
}

/** Pre-computed homepage catalogue cards with minimum starting fee per trade. */
export const CATALOGUE_PREVIEW = Object.freeze(
  services.map(({ name, professionals }) => ({
    name,
    startingCost: Math.min(...professionals.map((person) => person.fee)),
  }))
)

/**
 * Filters service categories matching the active search query and available workers.
 * @param {Array<object>} workers
 * @param {string} search
 * @param {number} travel
 * @returns {Array<{ name: string, count: number, startingCost: number }>}
 */
export function matchingCategories(workers, search, travel) {
  const normalizedSearch = search.trim().toLowerCase()
  const grouped = new Map()

  for (const worker of workers) {
    const existing = grouped.get(worker.service)
    const total = worker.fee + travel
    if (existing) {
      existing.count += 1
      if (total < existing.startingCost) {
        existing.startingCost = total
      }
    } else {
      grouped.set(worker.service, { count: 1, startingCost: total })
    }
  }

  return services.flatMap(({ name }) => {
    if (normalizedSearch && !name.toLowerCase().includes(normalizedSearch)) return []
    const summary = grouped.get(name)
    if (!summary) return []
    return [{ name, ...summary }]
  })
}

/**
 * Sorts workers by lowest visit fee or highest experience.
 * @param {Array<object>} workers
 * @param {string} service
 * @param {'price' | 'experience'} sortBy
 * @returns {Array<object>}
 */
export function getSortedProfessionals(workers, service, sortBy) {
  if (!service) return []
  return workers
    .filter((worker) => worker.service === service)
    .sort((a, b) =>
      sortBy === 'experience'
        ? b.experience - a.experience || a.fee - b.fee
        : a.fee - b.fee || b.experience - a.experience
    )
}

/**
 * Derives 1–2 uppercase initials for a professional's avatar badge.
 * @param {string} name
 * @returns {string}
 */
export function getWorkerInitials(name) {
  if (typeof name !== 'string') return ''
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
