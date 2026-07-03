export * from './user'
export * from './post'
export * from './room'
export * from './api'

export const IDEOLOGIES = [
  'marxismo',
  'existencialismo',
  'liberalismo',
  'libertarianismo',
  'pragmatismo',
  'postestructuralismo',
  'critica',
  'conservadurismo',
] as const

export type Ideology = (typeof IDEOLOGIES)[number]

export const IDEOLOGY_LABELS: Record<Ideology, string> = {
  marxismo: 'Marxismo',
  existencialismo: 'Existencialismo',
  liberalismo: 'Liberalismo',
  libertarianismo: 'Libertarianismo',
  pragmatismo: 'Pragmatismo',
  postestructuralismo: 'Postestructuralismo',
  critica: 'Teoría Crítica',
  conservadurismo: 'Conservadurismo',
}

export const IDEOLOGY_COLORS: Record<Ideology, string> = {
  marxismo: '#E53935',
  existencialismo: '#8E24AA',
  liberalismo: '#1E88E5',
  libertarianismo: '#FDD835',
  pragmatismo: '#43A047',
  postestructuralismo: '#00897B',
  critica: '#FB8C00',
  conservadurismo: '#5E35B1',
}
