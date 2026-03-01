'use client'

import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()

  async function logout() {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })
    router.push('/prihlasenie')
  }

  return (
    <button onClick={logout} className="text-sm text-white/60 hover:text-white transition-colors">
      Odhlásiť
    </button>
  )
}
