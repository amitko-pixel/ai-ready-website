'use client'

import { IconUsers, IconGitBranch, IconChartBar, IconActivity } from '@tabler/icons-react'

interface DashboardStatsProps {
  stats: {
    totalLeads: number
    activeSequences: number
    activeCampaigns: number
    todayActivities: number
  }
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  const cards = [
    {
      name: 'Total Leads',
      value: stats.totalLeads.toLocaleString(),
      icon: IconUsers,
      color: 'heat-60',
    },
    {
      name: 'Active Sequences',
      value: stats.activeSequences.toLocaleString(),
      icon: IconGitBranch,
      color: 'heat-70',
    },
    {
      name: 'Active Campaigns',
      value: stats.activeCampaigns.toLocaleString(),
      icon: IconChartBar,
      color: 'heat-80',
    },
    {
      name: 'Today\'s Activities',
      value: stats.todayActivities.toLocaleString(),
      icon: IconActivity,
      color: 'heat-90',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.name}
            className="bg-heat-5 border border-heat-20 rounded-lg p-6 hover:border-heat-30 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-heat-60">{card.name}</p>
                <p className={`text-3xl font-bold text-${card.color} mt-2`}>
                  {card.value}
                </p>
              </div>
              <div className={`p-3 bg-heat-10 rounded-lg text-${card.color}`}>
                <Icon size={24} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
