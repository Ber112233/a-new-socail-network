import { useCallback } from 'react'
import { client } from '../amplify'
import { createReaction as createReactionOp, deleteReaction as deleteReactionOp } from '../graphql/operations'
import type { CreateReactionInput, Reaction } from '../types'

export function useReactions() {
  const createReaction = useCallback(async (input: CreateReactionInput): Promise<Reaction> => {
    const res = (await client.graphql({
      query: createReactionOp,
      variables: { input },
    })) as { data: { createReaction: Reaction } }
    return res.data.createReaction
  }, [])

  const deleteReaction = useCallback(async (id: string): Promise<void> => {
    await client.graphql({ query: deleteReactionOp, variables: { input: { id } } })
  }, [])

  return { createReaction, deleteReaction }
}
