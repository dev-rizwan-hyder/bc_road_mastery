import { Head, Link, useForm } from '@inertiajs/react'
import AdminLayout from '@/layouts/admin-layout'
import Heading from '@/components/heading'
import { Search, Filter, MoreVertical, Trash2, AlertCircle } from 'lucide-react'
import { useState } from 'react'

export default function SubscriptionsIndex({ subscriptions, filters }) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '')
  const [statusFilter, setStatusFilter] = useState(filters.status || '')
  const [planFilter, setPlanFilter] = useState(filters.plan || '')

  const handleFilter = () => {
    const params = new URLSearchParams()
    if (searchTerm) params.append('search', searchTerm)
    if (statusFilter) params.append('status', statusFilter)
    if (planFilter) params.append('plan', planFilter)
    window.location.href = `/admin/subscriptions?${params.toString()}`
  }

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'expired':
        return 'bg-gray-100 text-gray-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPlanBadgeColor = (planType) => {
    switch (planType) {
      case '7-day-express':
        return 'bg-blue-100 text-blue-800'
      case '30-day-access':
      case '30-day-all-access':
        return 'bg-purple-100 text-purple-800'
      case '1-year-lifetime':
      case '1-year-all-access':
        return 'bg-yellow-100 text-yellow-800'
      case 'lifetime-unlimited':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <AdminLayout>
      <Head title="Subscriptions Management" />

      <Heading
        title="Subscriptions Management"
        description="Monitor and manage user subscriptions"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="User name or email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Plan</label>
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Plans</option>
                <option value="7-day-express">7-Day Express</option>
                <option value="30-day-all-access">30-Day All-Access</option>
                <option value="1-year-all-access">1-Year All-Access</option>
                <option value="lifetime-unlimited">Lifetime Unlimited</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={handleFilter}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center"
              >
                <Filter size={18} className="mr-2" />
                Filter
              </button>
            </div>
          </div>
        </div>

        {/* Subscriptions Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {subscriptions.data && subscriptions.data.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Plan</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Started</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Expires</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Disputed</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {subscriptions.data.map((subscription) => (
                    <tr key={subscription.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm">
                        <div>
                          <p className="font-medium text-gray-900">{subscription.user.name}</p>
                          <p className="text-gray-500 text-xs">{subscription.user.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getPlanBadgeColor(subscription.plan_type)}`}>
                          {subscription.plan_type === '7-day-express' && '7-Day Express'}
                          {subscription.plan_type === '30-day-access' && '30-Day All-Access'}
                          {subscription.plan_type === '30-day-all-access' && '30-Day All-Access'}
                          {subscription.plan_type === '1-year-lifetime' && '1-Year All-Access'}
                          {subscription.plan_type === '1-year-all-access' && '1-Year All-Access'}
                          {subscription.plan_type === 'lifetime-unlimited' && 'Lifetime Unlimited'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(subscription.status)}`}>
                          {subscription.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{subscription.starts_at?.split('T')[0]}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {subscription.expires_at?.split('T')[0] || 'Never'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {subscription.payment_disputed ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                            <AlertCircle size={14} className="mr-1" /> Disputed
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Link
                          href={`/admin/subscriptions/${subscription.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-600">No subscriptions found</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {subscriptions.links && subscriptions.links.length > 0 && (
          <div className="mt-6 flex justify-center">
            <nav className="inline-flex rounded-md shadow-sm space-x-1">
              {subscriptions.links.map((link, index) => (
                <Link
                  key={index}
                  href={link.url || '#'}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    link.active
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  } ${!link.url ? 'cursor-not-allowed opacity-50' : ''}`}
                  dangerouslySetInnerHTML={{ __html: link.label }}
                />
              ))}
            </nav>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
