import { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import OutreachNav from '@/components/outreach/OutreachNav'

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser()

  // Redirect to login if not authenticated
  if (!user) {
    redirect('/outreach/login')
  }

  return (
    <>
      <OutreachNav user={user} />
      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {children}
      </main>
    </>
  )
}
