import { useEffect, useState } from 'react'
import { client } from '../../amplify'
import { getUserByUsername, updateUser } from '../../graphql/operations'
import { useAuth } from '../../hooks/useAuth'
import { useFollow } from '../../hooks/useFollow'
import { useAuthStore } from '../../store/authStore'
import PhilosophyDNA from './PhilosophyDNA'
import LoadingSpinner from '../Common/LoadingSpinner'
import type { User } from '../../types'

interface Props {
  username: string
}

export default function ProfileCard({ username }: Props) {
  const currentUser = useAuthStore((s) => s.user)
  const { updateProfile } = useAuth()
  const { followUser, unfollowUser, getFollowEdge, getFollowers, getFollowing } = useFollow()

  const [profile, setProfile] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [followEdge, setFollowEdge] = useState<string | null>(null)
  const [counts, setCounts] = useState({ followers: 0, following: 0 })
  const [editing, setEditing] = useState(false)
  const [bio, setBio] = useState('')

  const isOwn = currentUser?.username === username

  useEffect(() => {
    let active = true
    ;(async () => {
      setLoading(true)
      try {
        const res = (await client.graphql({
          query: getUserByUsername,
          variables: { username },
        })) as { data: { getUserByUsername: { items: User[] } } }
        const found = res.data.getUserByUsername.items[0] ?? null
        if (!active) return
        setProfile(found)
        setBio(found?.bio ?? '')
        if (found) {
          const [followers, following, edge] = await Promise.all([
            getFollowers(found.id),
            getFollowing(found.id),
            isOwn ? Promise.resolve(null) : getFollowEdge(found.id),
          ])
          if (!active) return
          setCounts({ followers: followers.length, following: following.length })
          setFollowEdge(edge)
        }
      } catch {
        setProfile(null)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username])

  const toggleFollow = async () => {
    if (!profile) return
    if (followEdge) {
      await unfollowUser(followEdge)
      setFollowEdge(null)
      setCounts((c) => ({ ...c, followers: c.followers - 1 }))
    } else {
      await followUser(profile.id)
      const edge = await getFollowEdge(profile.id)
      setFollowEdge(edge)
      setCounts((c) => ({ ...c, followers: c.followers + 1 }))
    }
  }

  const saveBio = async () => {
    await updateProfile({ bio })
    // also reflect on the viewed profile if it's a stale copy
    await client.graphql({ query: updateUser, variables: { input: { id: profile!.id, bio } } })
    setProfile((p) => (p ? { ...p, bio } : p))
    setEditing(false)
  }

  if (loading) return <LoadingSpinner text="Cargando perfil…" />
  if (!profile) return <p className="py-10 text-center text-gray-400">Usuario no encontrado.</p>

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white">
            {profile.username[0]?.toUpperCase()}
          </span>
          <div className="flex-1">
            <h2 className="font-display text-2xl font-bold text-gray-900">@{profile.username}</h2>
            {editing ? (
              <div className="mt-2 flex flex-col gap-2">
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={2}
                  className="w-full rounded border border-gray-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <div className="flex gap-2">
                  <button onClick={saveBio} className="rounded bg-primary px-3 py-1 text-sm font-bold text-white">
                    Guardar
                  </button>
                  <button onClick={() => setEditing(false)} className="rounded px-3 py-1 text-sm text-gray-500">
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-1 text-sm text-gray-600">{profile.bio || 'Sin biografía todavía.'}</p>
            )}
          </div>

          {isOwn ? (
            !editing && (
              <button
                onClick={() => setEditing(true)}
                className="rounded-full border border-gray-300 px-4 py-1 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Editar
              </button>
            )
          ) : (
            <button
              onClick={toggleFollow}
              className={`rounded-full px-4 py-1 text-sm font-semibold ${
                followEdge ? 'border border-gray-300 text-gray-600 hover:bg-gray-50' : 'bg-primary text-white hover:bg-purple-800'
              }`}
            >
              {followEdge ? 'Siguiendo' : 'Seguir'}
            </button>
          )}
        </div>

        <div className="mt-4 flex gap-6 text-sm">
          <span><strong>{counts.followers}</strong> <span className="text-gray-500">seguidores</span></span>
          <span><strong>{counts.following}</strong> <span className="text-gray-500">siguiendo</span></span>
          <span><strong>{profile.credibilityScore ?? 0}%</strong> <span className="text-gray-500">credibilidad</span></span>
        </div>
      </div>

      <PhilosophyDNA dna={profile.philosophyDNA} />
    </div>
  )
}
