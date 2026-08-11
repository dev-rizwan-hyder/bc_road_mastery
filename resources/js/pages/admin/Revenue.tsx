import { Head } from '@inertiajs/react'

export default function Revenue({ totalUsers, provinceCounts, totalRevenue, provinceRevenue, weeklyRevenue, monthlyRevenue, yearlyRevenue }: any) {
  return (
    <div className="p-6">
      <Head title="Admin — Revenue" />
      <h1 className="text-2xl font-bold mb-4">Revenue & Users</h1>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <div className="rounded border p-4">
          <div className="text-sm text-gray-500">Total users</div>
          <div className="text-2xl font-semibold">{totalUsers}</div>
        </div>
        <div className="rounded border p-4">
          <div className="text-sm text-gray-500">Total Revenue</div>
          <div className="text-2xl font-semibold">${totalRevenue}</div>
        </div>
        <div className="rounded border p-4">
          <div className="text-sm text-gray-500">This month</div>
          <div className="text-2xl font-semibold">${monthlyRevenue}</div>
        </div>
      </div>

      <div className="rounded border p-4 mb-4">
        <h2 className="font-semibold mb-2">Province revenue</h2>
        <ul className="text-sm">
          {provinceRevenue.map((p: any) => (
            <li key={p.province_id}>Province {p.province_id}: ${p.total}</li>
          ))}
        </ul>
      </div>

      <div className="rounded border p-4">
        <h2 className="font-semibold mb-2">Breakdown</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-sm text-gray-500">Weekly</div>
            <div className="text-lg font-semibold">${weeklyRevenue}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Monthly</div>
            <div className="text-lg font-semibold">${monthlyRevenue}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Yearly</div>
            <div className="text-lg font-semibold">${yearlyRevenue}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
