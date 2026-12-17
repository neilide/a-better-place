export const ink = {
  paper: '#E4DDD0',
  paperRaised: '#F4F0E6',
  ink: '#1C1B17',
  muted: '#5E594F',
  faint: 'rgba(28, 27, 23, 0.14)',
  teal: '#0E6E68',
  tealWash: '#D7EBE6',
  amber: '#C56A12',
  amberWash: '#F6E3CC',
  coral: '#A33B2B',
  nuclear: '#0E6E68',
  wind: '#2C6E96',
  solar: '#E09A2B',
  hydro: '#6E8B72',
  other: '#C4BEB2',
  gas: '#B7A48A',
  coal: '#3E3A34',
} as const

export const TECH_DRAW: { key: 'nuclear' | 'wind' | 'solar' | 'hydro' | 'other' | 'gas' | 'coal'; label: string; color: string }[] = [
  { key: 'nuclear', label: 'Nuclear', color: ink.nuclear },
  { key: 'wind', label: 'Wind', color: ink.wind },
  { key: 'solar', label: 'Solar', color: ink.solar },
  { key: 'hydro', label: 'Hydro', color: ink.hydro },
  { key: 'other', label: 'Other', color: ink.other },
  { key: 'gas', label: 'Gas', color: ink.gas },
  { key: 'coal', label: 'Coal', color: ink.coal },
]
