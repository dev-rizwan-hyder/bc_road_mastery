import { Head, useForm, Link } from '@inertiajs/react'
import AdminLayout from '@/layouts/admin-layout'
import { useState } from 'react'
import { AlertCircle, CheckCircle, Clock } from 'lucide-react'

export default function SubscriptionShow({ subscription }) {
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [showDisputeModal, setShowDisputeModal] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [disputeReason, setDisputeReason] = useState('')

  const { post, processing } = useForm()

  const handleCancel = () => {
    post(`/admin/subscriptions/${subscription.id}/cancel`, {
      data: { reason: cancelReason },
    })
    setShowCancelModal(false)
  }

  const handleMarkDisputed = () => {
    post(`/admin/subscriptions/${subscription.id}/mark-disputed`, {
      data: { dispute_reason: disputeReason },
    })
    setShowDisputeModal(false)
  }

  const handleResolveDispute = () => {
    post(`/admin/subscriptions/${subscription.id}/resolve-dispute`)
  }

  const getPlanName = (planType) => {
    switch (planType) {
      case '7-day-express':
        return '7-Day Express'
      case '30-day-access':
      case '30-day-all-access':
        return '30-Day All-Access'
      case '1-year-lifetime':
      case '1-year-all-access':
        return '1-Year All-Access'
      case 'lifetime-unlimited':
        return 'Lifetime Unlimited'
      default:
        return planType
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'text-green-600'
      case 'cancelled':
        return 'text-red-600'
      case 'expired':
        return 'text-gray-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <AdminLayout>
      <Head title={`Subscription #${subscription.id}`} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/admin/subscriptions" className="text-blue-600 hover:text-blue-800 mb-6 inline-block">
          ← Back to Subscriptions
        </Link>

        {/* Main Subscription Card */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Subscription #{subscription.id}</h1>
              <p className={`text-lg font-semibold mt-2 ${getStatusColor(subscription.status)}`}>
                {subscription.status.toUpperCase()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-600">Plan</p>
              <p className="text-2xl font-bold text-gray-900">{getPlanName(subscription.plan_type)}</p>
            </div>
          </div>

          {/* User Information */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">User Information</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="text-lg font-medium text-gray-900">{subscription.user.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="text-lg font-medium text-gray-900">{subscription.user.email}</p>
              </div>
            </div>
          </div>

          {/* Subscription Details */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Subscription Details</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">Started</p>
                <p className="text-lg font-medium text-gray-900">{subscription.starts_at?.split('T')[0]}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Expires</p>
                <p className="text-lg font-medium text-gray-900">
                  {subscription.expires_at?.split('T')[0] || 'Never (Lifetime)'}
                </p>
              </div>
            </div>
          </div>

          {/* Dispute Information */}
          {subscription.payment_disputed && (
            <div className="mb-8 pb-8 border-b border-red-200 bg-red-50 p-4 rounded">
              <div className="flex items-start">
                <AlertCircle className="text-red-600 mr-3 mt-1" />
                <div>
                  <h3 className="font-semibold text-red-900">Payment Disputed</h3>
                  <p className="text-red-800 mt-1">{subscription.dispute_reason || 'No reason specified'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Cancel Information */}
          {subscription.status === 'cancelled' && (
            <div className="mb-8 pb-8 border-b border-red-200 bg-red-50 p-4 rounded">
              <div className="flex items-start">
                <AlertCircle className="text-red-600 mr-3 mt-1" />
                <div>
                  <h3 className="font-semibold text-red-900">Cancelled</h3>
                  <p className="text-red-800 mt-1">
                    {subscription.cancel_reason || 'No reason specified'}
                  </p>
                  <p className="text-red-700 text-sm mt-2">
                    Cancelled on: {subscription.cancelled_at?.split('T')[0]}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {subscription.status === 'active' && (
            <div className="flex gap-4">
              <button
                onClick={() => setShowCancelModal(true)}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Cancel Subscription
              </button>
              {!subscription.payment_disputed && (
                <button
                  onClick={() => setShowDisputeModal(true)}
                  className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
                >
                  Mark as Disputed
                </button>
              )}
              {subscription.payment_disputed && (
                <button
                  onClick={handleResolveDispute}
                  disabled={processing}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                >
                  Resolve Dispute
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cancel Subscription</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to cancel this subscription?
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason (optional)
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                rows="3"
                placeholder="Enter cancellation reason..."
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCancel}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {showDisputeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Mark as Disputed</h3>
            <p className="text-gray-600 mb-4">
              Please provide details about the payment dispute.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dispute Reason (optional)
              </label>
              <textarea
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                rows="3"
                placeholder="Enter dispute details..."
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowDisputeModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleMarkDisputed}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50"
              >
                Mark Disputed
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
