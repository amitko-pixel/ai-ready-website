import { getCurrentUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import DashboardStats from '@/components/outreach/dashboard/DashboardStats'
import RecentActivity from '@/components/outreach/dashboard/RecentActivity'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  // Fetch dashboard statistics
  const [
    totalLeads,
    activeSequences,
    activeCampaigns,
    todayActivities,
  ] = await Promise.all([
    prisma.lead.count({
      where: { csvUpload: { userId: (user as any).id } },
    }),
    prisma.sequence.count({
      where: { userId: (user as any).id, isActive: true },
    }),
    prisma.campaign.count({
      where: { userId: (user as any).id, status: 'active' },
    }),
    prisma.activity.count({
      where: {
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
  ])

  const stats = {
    totalLeads,
    activeSequences,
    activeCampaigns,
    todayActivities,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-heat-100">Dashboard</h1>
        <p className="text-heat-60 mt-2">
          Welcome back! Here's an overview of your outreach performance.
        </p>
      </div>

      <DashboardStats stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity userId={(user as any).id} />
        <div className="bg-heat-5 border border-heat-20 rounded-lg p-6">
          <h2 className="text-xl font-bold text-heat-100 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <a
              href="/outreach/upload"
              className="block p-4 bg-heat-10 border border-heat-20 rounded-md hover:bg-heat-15 transition-colors"
            >
              <h3 className="font-semibold text-heat-100">Upload Leads</h3>
              <p className="text-sm text-heat-60">Import contacts from CSV files</p>
            </a>
            <a
              href="/outreach/templates"
              className="block p-4 bg-heat-10 border border-heat-20 rounded-md hover:bg-heat-15 transition-colors"
            >
              <h3 className="font-semibold text-heat-100">Create Template</h3>
              <p className="text-sm text-heat-60">Build email and LinkedIn templates</p>
            </a>
            <a
              href="/outreach/sequences"
              className="block p-4 bg-heat-10 border border-heat-20 rounded-md hover:bg-heat-15 transition-colors"
            >
              <h3 className="font-semibold text-heat-100">New Sequence</h3>
              <p className="text-sm text-heat-60">Set up automated outreach flows</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
