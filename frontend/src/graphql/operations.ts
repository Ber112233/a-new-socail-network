/**
 * Hand-written GraphQL operation documents covering everything the UI needs.
 *
 * These mirror the operations Amplify's `codegen` produces for the schema in
 * `amplify/backend/api/philosophia/schema.graphql`. Once you run
 * `amplify codegen`, you can switch the hooks to import from the generated
 * `src/graphql/{queries,mutations,subscriptions}.ts` instead — the operation
 * names here match the generated ones.
 */

/* ------------------------------- USER -------------------------------- */

export const createUser = /* GraphQL */ `
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      id
      email
      username
      bio
      avatar
      credibilityScore
      philosophyDNA {
        marxismo existencialismo liberalismo libertarianismo
        pragmatismo postestructuralismo critica conservadurismo
      }
      createdAt
    }
  }
`

export const updateUser = /* GraphQL */ `
  mutation UpdateUser($input: UpdateUserInput!) {
    updateUser(input: $input) {
      id
      email
      username
      bio
      avatar
      credibilityScore
      philosophyDNA {
        marxismo existencialismo liberalismo libertarianismo
        pragmatismo postestructuralismo critica conservadurismo
      }
      updatedAt
    }
  }
`

export const getUser = /* GraphQL */ `
  query GetUser($id: ID!) {
    getUser(id: $id) {
      id
      email
      username
      bio
      avatar
      credibilityScore
      philosophyDNA {
        marxismo existencialismo liberalismo libertarianismo
        pragmatismo postestructuralismo critica conservadurismo
      }
      createdAt
    }
  }
`

export const getUserByUsername = /* GraphQL */ `
  query GetUserByUsername($username: String!) {
    getUserByUsername(username: $username) {
      items {
        id
        email
        username
        bio
        avatar
        credibilityScore
        philosophyDNA {
          marxismo existencialismo liberalismo libertarianismo
          pragmatismo postestructuralismo critica conservadurismo
        }
        createdAt
      }
    }
  }
`

/* ------------------------------- POST -------------------------------- */

const POST_FIELDS = /* GraphQL */ `
  id
  userID
  content
  postType
  ideologies
  concepts
  likesCount
  commentsCount
  createdAt
  user {
    id
    username
    avatar
  }
`

export const createPost = /* GraphQL */ `
  mutation CreatePost($input: CreatePostInput!) {
    createPost(input: $input) { ${POST_FIELDS} }
  }
`

export const deletePost = /* GraphQL */ `
  mutation DeletePost($input: DeletePostInput!) {
    deletePost(input: $input) { id }
  }
`

export const getPost = /* GraphQL */ `
  query GetPost($id: ID!) {
    getPost(id: $id) { ${POST_FIELDS} }
  }
`

export const listPosts = /* GraphQL */ `
  query ListPosts($limit: Int, $nextToken: String, $filter: ModelPostFilterInput) {
    listPosts(limit: $limit, nextToken: $nextToken, filter: $filter) {
      items { ${POST_FIELDS} }
      nextToken
    }
  }
`

/* ------------------------------ COMMENT ------------------------------ */

const COMMENT_FIELDS = /* GraphQL */ `
  id
  postID
  userID
  content
  parentCommentID
  createdAt
  user { id username avatar }
`

export const createComment = /* GraphQL */ `
  mutation CreateComment($input: CreateCommentInput!) {
    createComment(input: $input) { ${COMMENT_FIELDS} }
  }
`

export const deleteComment = /* GraphQL */ `
  mutation DeleteComment($input: DeleteCommentInput!) {
    deleteComment(input: $input) { id }
  }
`

export const commentsByPost = /* GraphQL */ `
  query CommentsByPost($postID: ID!, $limit: Int, $nextToken: String) {
    commentsByPost(postID: $postID, limit: $limit, nextToken: $nextToken) {
      items { ${COMMENT_FIELDS} }
      nextToken
    }
  }
`

/* ----------------------------- REACTION ------------------------------ */

export const createReaction = /* GraphQL */ `
  mutation CreateReaction($input: CreateReactionInput!) {
    createReaction(input: $input) {
      id postID commentID userID reactionType createdAt
    }
  }
`

export const deleteReaction = /* GraphQL */ `
  mutation DeleteReaction($input: DeleteReactionInput!) {
    deleteReaction(input: $input) { id }
  }
`

export const reactionsByPost = /* GraphQL */ `
  query ReactionsByPost($postID: ID!, $limit: Int) {
    reactionsByPost(postID: $postID, limit: $limit) {
      items { id postID userID reactionType }
    }
  }
`

/* ------------------------------- ROOM -------------------------------- */

export const listRooms = /* GraphQL */ `
  query ListRooms($limit: Int) {
    listRooms(limit: $limit) {
      items { id name description roomType membersCount }
    }
  }
`

export const getRoom = /* GraphQL */ `
  query GetRoom($id: ID!) {
    getRoom(id: $id) {
      id name description roomType membersCount
    }
  }
`

export const createRoom = /* GraphQL */ `
  mutation CreateRoom($input: CreateRoomInput!) {
    createRoom(input: $input) { id name description roomType membersCount }
  }
`

export const updateRoom = /* GraphQL */ `
  mutation UpdateRoom($input: UpdateRoomInput!) {
    updateRoom(input: $input) { id membersCount }
  }
`

/* --------------------------- ROOM MEMBERSHIP ------------------------- */

export const createUserRoom = /* GraphQL */ `
  mutation CreateUserRoom($input: CreateUserRoomInput!) {
    createUserRoom(input: $input) { id userID roomID }
  }
`

export const deleteUserRoom = /* GraphQL */ `
  mutation DeleteUserRoom($input: DeleteUserRoomInput!) {
    deleteUserRoom(input: $input) { id }
  }
`

export const userRoomsByUser = /* GraphQL */ `
  query UserRoomsByUser($userID: ID!, $limit: Int) {
    userRoomsByUser(userID: $userID, limit: $limit) {
      items { id userID roomID }
    }
  }
`

/* ---------------------------- ROOM MESSAGE --------------------------- */

const MESSAGE_FIELDS = /* GraphQL */ `
  id roomID userID username content createdAt
`

export const createRoomMessage = /* GraphQL */ `
  mutation CreateRoomMessage($input: CreateRoomMessageInput!) {
    createRoomMessage(input: $input) { ${MESSAGE_FIELDS} }
  }
`

export const roomMessagesByRoom = /* GraphQL */ `
  query RoomMessagesByRoom($roomID: ID!, $limit: Int, $sortDirection: ModelSortDirection) {
    roomMessagesByRoom(roomID: $roomID, limit: $limit, sortDirection: $sortDirection) {
      items { ${MESSAGE_FIELDS} }
      nextToken
    }
  }
`

export const onCreateRoomMessage = /* GraphQL */ `
  subscription OnCreateRoomMessage($roomID: ID) {
    onCreateRoomMessage(filter: { roomID: { eq: $roomID } }) { ${MESSAGE_FIELDS} }
  }
`

/* ------------------------------- FOLLOW ------------------------------ */

export const createUserFollows = /* GraphQL */ `
  mutation CreateUserFollows($input: CreateUserFollowsInput!) {
    createUserFollows(input: $input) { id followerID followedID }
  }
`

export const deleteUserFollows = /* GraphQL */ `
  mutation DeleteUserFollows($input: DeleteUserFollowsInput!) {
    deleteUserFollows(input: $input) { id }
  }
`

export const followsByFollower = /* GraphQL */ `
  query FollowsByFollower($followerID: ID!, $limit: Int) {
    userFollowsByFollower(followerID: $followerID, limit: $limit) {
      items { id followerID followedID followed { id username avatar } }
    }
  }
`

export const followsByFollowed = /* GraphQL */ `
  query FollowsByFollowed($followedID: ID!, $limit: Int) {
    userFollowsByFollowed(followedID: $followedID, limit: $limit) {
      items { id followerID followedID follower { id username avatar } }
    }
  }
`

/* ----------------------------- PHILOSOPHER --------------------------- */

export const listPhilosophers = /* GraphQL */ `
  query ListPhilosophers($limit: Int) {
    listPhilosophers(limit: $limit) {
      items { id name bio mainIdeology era keyWorks }
    }
  }
`

export const philosophersByIdeology = /* GraphQL */ `
  query PhilosophersByIdeology($mainIdeology: String!, $limit: Int) {
    philosophersByIdeology(mainIdeology: $mainIdeology, limit: $limit) {
      items { id name bio mainIdeology era keyWorks }
    }
  }
`

export const createPhilosopher = /* GraphQL */ `
  mutation CreatePhilosopher($input: CreatePhilosopherInput!) {
    createPhilosopher(input: $input) { id name mainIdeology }
  }
`

/* ------------------------------- CONCEPT ----------------------------- */

export const listConcepts = /* GraphQL */ `
  query ListConcepts($limit: Int) {
    listConcepts(limit: $limit) {
      items { id name definition relatedIdeologies postCount }
    }
  }
`

export const createConcept = /* GraphQL */ `
  mutation CreateConcept($input: CreateConceptInput!) {
    createConcept(input: $input) { id name }
  }
`
