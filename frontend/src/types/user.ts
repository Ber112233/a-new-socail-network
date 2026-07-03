export interface PhilosophyDNA {
  marxismo: number
  existencialismo: number
  liberalismo: number
  libertarianismo: number
  pragmatismo: number
  postestructuralismo: number
  critica: number
  conservadurismo: number
}

export interface User {
  id: string
  email: string
  username: string
  bio?: string | null
  avatar?: string | null
  philosophyDNA?: PhilosophyDNA | null
  credibilityScore?: number | null
  postsCount?: number
  followersCount?: number
  followingCount?: number
  createdAt?: string
  updatedAt?: string
}
