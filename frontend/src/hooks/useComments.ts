import { useCallback } from 'react'
import { client } from '../amplify'
import {
  createComment as createCommentOp,
  deleteComment as deleteCommentOp,
  commentsByPost as commentsByPostOp,
} from '../graphql/operations'
import type { Comment, CreateCommentInput } from '../types'

/** Nest flat comments into a one-level tree (parent → replies). */
function nest(flat: Comment[]): Comment[] {
  const roots: Comment[] = []
  const byId = new Map<string, Comment>()
  flat.forEach((c) => byId.set(c.id, { ...c, replies: [] }))
  byId.forEach((c) => {
    if (c.parentCommentID && byId.has(c.parentCommentID)) {
      byId.get(c.parentCommentID)!.replies!.push(c)
    } else {
      roots.push(c)
    }
  })
  const asc = (a: Comment, b: Comment) => (a.createdAt < b.createdAt ? -1 : 1)
  roots.sort(asc)
  roots.forEach((r) => r.replies!.sort(asc))
  return roots
}

export function useComments() {
  const createComment = useCallback(async (input: CreateCommentInput): Promise<Comment> => {
    const res = (await client.graphql({
      query: createCommentOp,
      variables: { input },
    })) as { data: { createComment: Comment } }
    return res.data.createComment
  }, [])

  const getComments = useCallback(async (postID: string): Promise<Comment[]> => {
    const res = (await client.graphql({
      query: commentsByPostOp,
      variables: { postID, limit: 200 },
    })) as { data: { commentsByPost: { items: Comment[] } } }
    return nest(res.data.commentsByPost.items)
  }, [])

  const deleteComment = useCallback(async (id: string): Promise<void> => {
    await client.graphql({ query: deleteCommentOp, variables: { input: { id } } })
  }, [])

  return { createComment, getComments, deleteComment }
}
