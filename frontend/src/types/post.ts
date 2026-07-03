import type { User } from './user'

export type PostType = 'HOT_TAKE' | 'ESSAY' | 'RESOURCE' | 'POLL' | 'REFERENCE'

export type ReactionType =
  | 'LIKE'
  | 'AGREE'
  | 'INTERESTING'
  | 'DISAGREE'
  | 'BRILLIANT'

export interface Reaction {
  id: string
  postID?: string | null
  commentID?: string | null
  userID: string
  reactionType: ReactionType
  createdAt?: string
}

export interface Comment {
  id: string
  postID: string
  userID: string
  user?: User | null
  content: string
  parentCommentID?: string | null
  replies?: Comment[]
  reactions?: Reaction[]
  createdAt: string
  updatedAt?: string
}

export interface Post {
  id: string
  userID: string
  user?: User | null
  content: string
  postType: PostType
  ideologies?: (string | null)[] | null
  concepts?: (string | null)[] | null
  reactions?: Reaction[]
  comments?: Comment[]
  likesCount?: number | null
  commentsCount?: number | null
  createdAt: string
  updatedAt?: string
}

export interface CreatePostInput {
  userID: string
  content: string
  postType: PostType
  ideologies?: string[]
  concepts?: string[]
  likesCount?: number
  commentsCount?: number
}

export interface CreateCommentInput {
  postID: string
  userID: string
  content: string
  parentCommentID?: string | null
}

export interface CreateReactionInput {
  userID: string
  reactionType: ReactionType
  postID?: string
  commentID?: string
}
