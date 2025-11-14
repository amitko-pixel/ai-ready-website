import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/session'
import { IconFile, IconCheck, IconX } from '@tabler/icons-react'
import { formatDistanceToNow } from 'date-fns'

export default async function UploadHistory() {
  const user = await getCurrentUser()
  if (!user) return null

  const uploads = await prisma.cSVUpload.findMany({
    where: { userId: (user as any).id },
    orderBy: { uploadedAt: 'desc' },
    take: 10,
  })

  if (uploads.length === 0) {
    return null
  }

  return (
    <div className="bg-heat-5 border border-heat-20 rounded-lg p-6">
      <h2 className="text-xl font-bold text-heat-100 mb-4">Recent Uploads</h2>
      <div className="space-y-3">
        {uploads.map((upload) => (
          <div
            key={upload.id}
            className="flex items-center justify-between p-4 bg-heat-10 rounded-md"
          >
            <div className="flex items-center space-x-3">
              <IconFile className="text-heat-60 flex-shrink-0" size={20} />
              <div>
                <h3 className="font-semibold text-heat-100">{upload.filename}</h3>
                <p className="text-xs text-heat-60">
                  {formatDistanceToNow(new Date(upload.uploadedAt), { addSuffix: true })} •{' '}
                  {upload.recordCount} total records
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="flex items-center space-x-2 text-sm">
                  <IconCheck className="text-green-500" size={16} />
                  <span className="text-green-500">{upload.successCount}</span>
                </div>
                {upload.errorCount > 0 && (
                  <div className="flex items-center space-x-2 text-sm mt-1">
                    <IconX className="text-red-500" size={16} />
                    <span className="text-red-500">{upload.errorCount}</span>
                  </div>
                )}
              </div>
              <span className="px-2 py-1 text-xs font-medium bg-heat-20 text-heat-100 rounded">
                {upload.fileType}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
