import { Head, useForm } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import Heading from '@/components/heading'
import { Clock, CheckCircle, AlertCircle, TrendingUp, Calendar } from 'lucide-react'

export default function PremiumDashboard({ subscription, attempts, stats }) {
  const getDaysRemainingColor = (days) => {
    if (days < 0) return 'text-green-600'
    if (days < 3) return 'text-red-600'
    if (days < 7) return 'text-yellow-600'
    return 'text-green-600'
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
        return 'bg-amber-100 text-amber-800'
      case 'lifetime-unlimited':
        return 'bg-emerald-100 text-emerald-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <AppLayout>
      <Head title="Premium Dashboard" />

      <Heading title="Premium Dashboard" description="Track your quiz progress and subscription" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Subscription Status Card */}
        {subscription && (
          <div className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow p-6 border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{subscription.plan_name}</h2>
                <p className="text-gray-600 mt-1">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getPlanBadgeColor(subscription.plan_type)}`}>
                    {subscription.status}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-gray-600">Days Remaining</p>
                <p className={`text-3xl font-bold ${getDaysRemainingColor(subscription.days_remaining)}`}>
                  {subscription.days_remaining < 0 ? '∞' : subscription.days_remaining}
                </p>
                {subscription.expires_at && (
                  <p className="text-sm text-gray-500 mt-1">Expires: {subscription.expires_at}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center">
              <CheckCircle className="text-blue-500 mr-3" size={24} />
              <div>
                <p className="text-gray-600 text-sm">Total Attempts</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_attempts}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center">
              <CheckCircle className="text-green-500 mr-3" size={24} />
              <div>
                <p className="text-gray-600 text-sm">Passed</p>
                <p className="text-2xl font-bold text-gray-900">{stats.passed_count}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="flex items-center">
              <TrendingUp className="text-purple-500 mr-3" size={24} />
              <div>
                <p className="text-gray-600 text-sm">Average Score</p>
                <p className="text-2xl font-bold text-gray-900">{stats.average_score}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <div className="flex items-center">
              <AlertCircle className="text-yellow-500 mr-3" size={24} />
              <div>
                <p className="text-gray-600 text-sm">Best Score</p>
                <p className="text-2xl font-bold text-gray-900">{stats.best_score}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Attempts History */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Quiz Results</h3>
          </div>

          {attempts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Quiz Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Result</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Time Spent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Completed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {attempts.map((attempt) => (
                    <tr key={attempt.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{attempt.quiz_title}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="inline-block px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-800">
                          {attempt.score}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {attempt.passed ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                            <CheckCircle size={16} className="mr-1" /> Passed
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-red-100 text-red-800">
                            <AlertCircle size={16} className="mr-1" /> Failed
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Clock size={16} className="mr-2" />
                          {attempt.time_spent_seconds ? `${Math.ceil(attempt.time_spent_seconds / 60)} min` : '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar size={16} className="mr-2" />
                          {attempt.completed_at}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <p className="text-gray-600">No quiz attempts yet. Start practicing to see your results here!</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
