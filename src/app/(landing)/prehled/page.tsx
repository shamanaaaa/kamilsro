import DashboardAutoRefresh from '@/components/home/DashboardAutoRefresh'
import DashboardFilters from '@/components/home/DashboardFilters'
import LogoutButton from '@/components/home/LogoutButton'
import WarrantyRequestCard from '@/components/home/WarrantyRequestCard'
import config from '@payload-config'
import { headers } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { Suspense } from 'react'

export const metadata = {
  title: 'Prehľad reklamácií | Moja Kúpeľňa',
  robots: { index: false, follow: false },
}

export default async function PrehledPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; brand?: string }>
}) {
  const payload = await getPayload({ config })
  const headersList = await headers()

  const { user } = await payload.auth({ headers: headersList })
  if (!user) redirect('/prihlasenie')

  const { status: filterStatus, brand: filterBrand } = await searchParams

  // Fetch all requests (max 200) — filtered in JS so stats bar always shows full counts
  const { docs: allRequests, totalDocs } = await payload.find({
    collection: 'warranty-requests',
    sort: '-createdAt',
    limit: 200,
    overrideAccess: true,
  })

  const countByStatus = (s: string) =>
    allRequests.filter((r: any) => (r.status ?? 'new') === s).length

  // Apply client-side filter
  const requests = allRequests.filter((r: any) => {
    if (filterStatus && (r.status ?? 'new') !== filterStatus) return false
    if (filterBrand && r.brand !== filterBrand) return false
    return true
  })

  const isFiltered = Boolean(filterStatus || filterBrand)

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardAutoRefresh />

      {/* Header */}
      <header className="bg-[#1a3c5e] text-white px-6 py-4 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-white/60 hover:text-white text-sm transition-colors"
            >
              ← Stránka
            </Link>
            <h1 className="text-xl font-bold">Prehľad reklamácií</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white/60 text-sm hidden sm:block">{user.email}</span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Stats bar */}
      <div className="bg-white border-b px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-4 sm:gap-6 text-sm">
          <span className="text-gray-500">
            Celkom: <strong className="text-gray-800">{totalDocs}</strong>
          </span>
          <span className="text-amber-600">
            Nové: <strong>{countByStatus('new')}</strong>
          </span>
          <span className="text-blue-600">
            V riešení: <strong>{countByStatus('in-progress')}</strong>
          </span>
          <span className="text-green-600">
            Vybavené: <strong>{countByStatus('resolved')}</strong>
          </span>
        </div>
      </div>

      {/* Filters */}
      <Suspense>
        <DashboardFilters />
      </Suspense>

      {/* Requests grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {requests.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p className="text-5xl mb-4">{isFiltered ? '🔍' : '📋'}</p>
            <p className="text-lg font-medium">
              {isFiltered ? 'Žiadne reklamácie zodpovedajú filtru.' : 'Žiadne reklamácie zatiaľ.'}
            </p>
            {isFiltered ? (
              <Link href="/prehled" className="text-sm mt-2 underline hover:text-gray-600 block">
                Zrušiť filter
              </Link>
            ) : (
              <p className="text-sm mt-2">
                Keď zákazník podá žiadosť cez{' '}
                <Link href="/servis" className="underline hover:text-gray-600">
                  servisný formulár
                </Link>
                , zobrazí sa tu.
              </p>
            )}
          </div>
        ) : (
          <>
            {isFiltered && (
              <p className="text-sm text-gray-400 mb-4">
                Zobrazujem {requests.length} z {totalDocs} žiadostí ·{' '}
                <Link href="/prehled" className="underline hover:text-gray-600">
                  Zrušiť filter
                </Link>
              </p>
            )}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {requests.map((r: any) => (
                <WarrantyRequestCard key={r.id} request={r} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
