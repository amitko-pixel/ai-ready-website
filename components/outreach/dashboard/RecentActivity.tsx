import { prisma } from '@/lib/prisma'
import { IconMail, IconBrandLinkedin, IconCheck, IconX } from '@tabler/icons-react'
import { formatDistanceToNow } from 'date-fns'

interface RecentActivityProps {
  userId: string
}

export default async function RecentActivity({ userId }: RecentActivityProps) {
  const activities = await prisma.activity.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: {
      lead: true,
    },
  })

  const getIcon = (type: string) => {
    if (type.startsWith('email')) return IconMail
    if (type.startsWith('linkedin')) return IconBrandLinkedin
    return IconCheck
  }

  const getStatusColor = (status: string) => {
    if (status === 'completed') return 'text-green-500'
    if (status === 'failed') return 'text-red-500'
    return 'text-heat-60'
  }

  return (
    <div className="bg-heat-5 border border-heat-20 rounded-lg p-6">
      <h2 className="text-xl font-bold text-heat-100 mb-4">Recent Activity</h2>
      <div className="space-y-3">
        {activities.length === 0 ? (
          <p className="text-heat-60 text-sm">No recent activity</p>
        ) : (
          activities.map((activity) => {
            const Icon = getIcon(activity.type)
            return (
              <div
                key={activity.id}
                className="flex items-start space-x-3 p-3 bg-heat-10 rounded-md"
              >
                <div className={`mt-1 ${getStatusColor(activity.status)}`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-heat-100 font-medium">
                    {activity.type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                  </p>
                  <p className="text-xs text-heat-60 truncate">
                    {activity.lead.email || activity.lead.fullName || 'Unknown lead'}
                  </p>
                  {activity.subject && (
                    <p className="text-xs text-heat-60 truncate mt-1">
                      {activity.subject}
                    </p>
                  )}
                </div>
                <div className="text-xs text-heat-60">
                  {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
