'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  IconDashboard,
  IconUsers,
  IconTemplate,
  IconGitBranch,
  IconChartBar,
  IconSettings,
  IconLogout,
  IconUpload,
} from '@tabler/icons-react'

interface OutreachNavProps {
  user: any
}

const navigation = [
  { name: 'Dashboard', href: '/outreach/dashboard', icon: IconDashboard },
  { name: 'Leads', href: '/outreach/leads', icon: IconUsers },
  { name: 'Upload', href: '/outreach/upload', icon: IconUpload },
  { name: 'Templates', href: '/outreach/templates', icon: IconTemplate },
  { name: 'Sequences', href: '/outreach/sequences', icon: IconGitBranch },
  { name: 'Campaigns', href: '/outreach/campaigns', icon: IconChartBar },
  { name: 'Settings', href: '/outreach/settings', icon: IconSettings },
]

export default function OutreachNav({ user }: OutreachNavProps) {
  const pathname = usePathname()

  return (
    <nav className="border-b border-heat-20 bg-black">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/outreach/dashboard" className="text-xl font-bold text-heat-80">
              Outreach Hub
            </Link>

            <div className="hidden md:flex space-x-1">
              {navigation.map((item) => {
                const isActive = pathname?.startsWith(item.href)
                const Icon = item.icon

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`
                      flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium
                      transition-colors duration-200
                      ${isActive
                        ? 'bg-heat-20 text-heat-100'
                        : 'text-heat-60 hover:bg-heat-10 hover:text-heat-90'
                      }
                    `}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-sm text-heat-60">
              {user?.name || user?.email}
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/outreach/login' })}
              className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-heat-60 hover:bg-heat-10 hover:text-heat-90 transition-colors"
            >
              <IconLogout size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
