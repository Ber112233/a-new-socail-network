import { useCallback } from 'react'
import { client } from '../amplify'
import { updateUser, getUser } from '../graphql/operations'
import { calculateDNA as calc, type QuizAnswer } from '../utils/calculateDNA'
import type { PhilosophyDNA, User } from '../types'

export function usePhilosophyDNA() {
  const calculateDNA = useCallback((answers: QuizAnswer[]): PhilosophyDNA => calc(answers), [])

  const saveDNA = useCallback(async (dna: PhilosophyDNA, userID: string): Promise<void> => {
    await client.graphql({
      query: updateUser,
      variables: { input: { id: userID, philosophyDNA: dna } },
    })
  }, [])

  const getDNA = useCallback(async (userID: string): Promise<PhilosophyDNA | null> => {
    const res = (await client.graphql({
      query: getUser,
      variables: { id: userID },
    })) as { data: { getUser: User | null } }
    return res.data.getUser?.philosophyDNA ?? null
  }, [])

  return { calculateDNA, saveDNA, getDNA }
}
