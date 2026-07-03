import { useCallback } from 'react'
import { client } from '../amplify'
import {
  createUserFollows,
  deleteUserFollows,
  followsByFollower,
  followsByFollowed,
} from '../graphql/operations'
import { useAuthStore } from '../store/authStore'
import type { User } from '../types'

interface FollowEdge {
  id: string
  followerID: string
  followedID: string
  follower?: User
  followed?: User
}

export function useFollow() {
  const followUser = useCallback(async (followedID: string): Promise<void> => {
    const followerID = useAuthStore.getState().user?.id
    if (!followerID) throw new Error('Not authenticated')
    await client.graphql({ query: createUserFollows, variables: { input: { followerID, followedID } } })
  }, [])

  const unfollowUser = useCallback(async (edgeID: string): Promise<void> => {
    await client.graphql({ query: deleteUserFollows, variables: { input: { id: edgeID } } })
  }, [])

  const getFollowing = useCallback(async (userID: string): Promise<FollowEdge[]> => {
    const res = (await client.graphql({
      query: followsByFollower,
      variables: { followerID: userID, limit: 200 },
    })) as { data: { userFollowsByFollower: { items: FollowEdge[] } } }
    return res.data.userFollowsByFollower.items
  }, [])

  const getFollowers = useCallback(async (userID: string): Promise<FollowEdge[]> => {
    const res = (await client.graphql({
      query: followsByFollowed,
      variables: { followedID: userID, limit: 200 },
    })) as { data: { userFollowsByFollowed: { items: FollowEdge[] } } }
    return res.data.userFollowsByFollowed.items
  }, [])

  /** Returns the follow-edge id if the current user follows `userID`, else null. */
  const getFollowEdge = useCallback(
    async (userID: string): Promise<string | null> => {
      const me = useAuthStore.getState().user?.id
      if (!me) return null
      const following = await getFollowing(me)
      return following.find((e) => e.followedID === userID)?.id ?? null
    },
    [getFollowing],
  )

  return { followUser, unfollowUser, getFollowing, getFollowers, getFollowEdge }
}
