import { ReactNode } from 'react'

export default function OutreachLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-base">
      {children}
    </div>
  )
}
