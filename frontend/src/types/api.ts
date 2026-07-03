export interface Philosopher {
  id: string
  name: string
  bio?: string | null
  mainIdeology?: string | null
  era?: string | null
  keyWorks?: (string | null)[] | null
}

export interface Concept {
  id: string
  name: string
  definition?: string | null
  relatedIdeologies?: (string | null)[] | null
  postCount?: number | null
}

export interface Paginated<T> {
  items: T[]
  nextToken?: string | null
}
