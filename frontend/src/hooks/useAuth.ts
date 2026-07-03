import { useCallback } from 'react'
import {
  signUp as cognitoSignUp,
  signIn as cognitoSignIn,
  signOut as cognitoSignOut,
  confirmSignUp as cognitoConfirmSignUp,
  resetPassword as cognitoResetPassword,
  confirmResetPassword as cognitoConfirmResetPassword,
  getCurrentUser,
  fetchUserAttributes,
} from 'aws-amplify/auth'
import { client } from '../amplify'
import { useAuthStore } from '../store/authStore'
import { createUser, getUser, updateUser } from '../graphql/operations'
import type { User, PhilosophyDNA } from '../types'

/**
 * Wraps Cognito auth + the DynamoDB `User` profile row.
 * The Cognito `userId` (sub) is used as the `User.id`.
 */
export function useAuth() {
  const { user, loading, error, initialized, setUser, patchUser, setLoading, setError, setInitialized, reset } =
    useAuthStore()

  /** Ensure a User row exists for the signed-in Cognito identity. */
  const loadProfile = useCallback(async (): Promise<User | null> => {
    const current = await getCurrentUser()
    const attrs = await fetchUserAttributes()
    const id = current.userId
    const email = attrs.email ?? ''
    const username = attrs.preferred_username ?? current.username ?? email.split('@')[0]

    const existing = (await client.graphql({
      query: getUser,
      variables: { id },
    })) as { data: { getUser: User | null } }

    let profile = existing.data.getUser
    if (!profile) {
      const created = (await client.graphql({
        query: createUser,
        variables: { input: { id, email, username, credibilityScore: 50 } },
      })) as { data: { createUser: User } }
      profile = created.data.createUser
    }
    setUser(profile)
    return profile
  }, [setUser])

  const getCurrentUserProfile = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      return await loadProfile()
    } catch {
      setUser(null)
      return null
    } finally {
      setLoading(false)
      setInitialized(true)
    }
  }, [loadProfile, setError, setLoading, setInitialized, setUser])

  const signUp = useCallback(
    async (email: string, password: string, username: string) => {
      setLoading(true)
      setError(null)
      try {
        const result = await cognitoSignUp({
          username: email,
          password,
          options: { userAttributes: { email, preferred_username: username } },
        })
        return result // { isSignUpComplete, nextStep }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Sign up failed')
        throw e
      } finally {
        setLoading(false)
      }
    },
    [setError, setLoading],
  )

  const confirmSignUp = useCallback(
    async (email: string, code: string) => {
      setError(null)
      return cognitoConfirmSignUp({ username: email, confirmationCode: code })
    },
    [setError],
  )

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true)
      setError(null)
      try {
        await cognitoSignIn({ username: email, password })
        return await loadProfile()
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Login failed')
        throw e
      } finally {
        setLoading(false)
      }
    },
    [loadProfile, setError, setLoading],
  )

  const logout = useCallback(async () => {
    await cognitoSignOut()
    reset()
  }, [reset])

  const forgotPassword = useCallback((email: string) => cognitoResetPassword({ username: email }), [])

  const confirmForgotPassword = useCallback(
    (email: string, code: string, newPassword: string) =>
      cognitoConfirmResetPassword({ username: email, confirmationCode: code, newPassword }),
    [],
  )

  const updateProfile = useCallback(
    async (patch: { bio?: string; avatar?: string; philosophyDNA?: PhilosophyDNA }) => {
      if (!user) return
      const res = (await client.graphql({
        query: updateUser,
        variables: { input: { id: user.id, ...patch } },
      })) as { data: { updateUser: User } }
      patchUser(res.data.updateUser)
      return res.data.updateUser
    },
    [user, patchUser],
  )

  return {
    user,
    loading,
    error,
    initialized,
    isAuthenticated: !!user,
    signUp,
    confirmSignUp,
    login,
    logout,
    forgotPassword,
    confirmForgotPassword,
    getCurrentUserProfile,
    updateProfile,
  }
}
