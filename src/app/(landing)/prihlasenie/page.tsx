import { getPayload } from 'payload'
import config from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import LoginForm from '@/components/home/LoginForm'

export const metadata = {
  title: 'Prihlásenie | Moja Kúpeľňa',
  robots: { index: false, follow: false },
}

export default async function PrihlaseniePage() {
  const payload = await getPayload({ config })
  const headersList = await headers()
  const { user } = await payload.auth({ headers: headersList })

  // Already logged in → go straight to the dashboard
  if (user) redirect('/prehled')

  return <LoginForm />
}
