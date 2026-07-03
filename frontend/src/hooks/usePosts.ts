import { useCallback } from 'react'
import { client } from '../amplify'
import {
  createPost as createPostOp,
  deletePost as deletePostOp,
  getPost as getPostOp,
  listPosts as listPostsOp,
} from '../graphql/operations'
import type { CreatePostInput, Post } from '../types'

interface FeedResult {
  items: Post[]
  nextToken?: string | null
}

export function usePosts() {
  const createPost = useCallback(async (input: CreatePostInput): Promise<Post> => {
    const res = (await client.graphql({
      query: createPostOp,
      variables: { input: { likesCount: 0, commentsCount: 0, ...input } },
    })) as { data: { createPost: Post } }
    return res.data.createPost
  }, [])

  const getFeed = useCallback(async (limit = 20, nextToken?: string): Promise<FeedResult> => {
    const res = (await client.graphql({
      query: listPostsOp,
      variables: { limit, nextToken },
    })) as { data: { listPosts: FeedResult } }
    const { items, nextToken: next } = res.data.listPosts
    // newest first
    items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    return { items, nextToken: next }
  }, [])

  const getPost = useCallback(async (id: string): Promise<Post | null> => {
    const res = (await client.graphql({
      query: getPostOp,
      variables: { id },
    })) as { data: { getPost: Post | null } }
    return res.data.getPost
  }, [])

  const searchPosts = useCallback(async (query: string, limit = 20): Promise<Post[]> => {
    const res = (await client.graphql({
      query: listPostsOp,
      variables: {
        limit,
        filter: {
          or: [
            { content: { contains: query } },
            { ideologies: { contains: query } },
            { concepts: { contains: query } },
          ],
        },
      },
    })) as { data: { listPosts: FeedResult } }
    return res.data.listPosts.items
  }, [])

  const deletePost = useCallback(async (id: string): Promise<void> => {
    await client.graphql({ query: deletePostOp, variables: { input: { id } } })
  }, [])

  return { createPost, getFeed, getPost, searchPosts, deletePost }
}
