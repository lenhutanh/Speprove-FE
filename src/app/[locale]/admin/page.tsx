import { PageHeader } from '@/components/shared/page-header'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function AdminDashboardPage() {
  return (
    <div className='space-y-6'>
      <PageHeader
        title='Dashboard'
        description='Tổng quan hệ thống Speprove CMS.'
      />

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader>
            <CardDescription>Khung quản trị</CardDescription>
            <CardTitle className='text-lg'>Sẵn sàng</CardTitle>
          </CardHeader>
        </Card>
      </div>
    </div>
  )
}
