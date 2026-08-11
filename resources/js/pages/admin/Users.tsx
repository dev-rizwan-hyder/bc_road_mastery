import { Head } from '@inertiajs/react'

export default function Users({ free, premium }: any) {
  return (
    <div className="p-6">
      <Head title="Admin — Users" />
      <h1 className="text-2xl font-bold mb-4">Users</h1>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded border p-4">
          <h2 className="font-semibold">Free Users</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {free.map((u: any) => (
              <li key={u.id} className="flex justify-between">
                <div>{u.email}</div>
                <div className="flex gap-2">
                  <form method="post" action={`/admin/users/${u.id}`}>
                    <input type="hidden" name="_method" value="DELETE" />
                    <button className="px-2 py-1 bg-red-600 text-white rounded">Delete</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded border p-4">
          <h2 className="font-semibold">Premium Users</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {premium.map((u: any) => (
              <li key={u.id} className="flex justify-between">
                <div>{u.email}</div>
                <div className="flex gap-2">
                  <form method="post" action={`/admin/users/${u.id}/send-reset`}>
                    <button className="px-2 py-1 border rounded">Send Reset</button>
                  </form>
                  <form method="post" action={`/admin/users/${u.id}`}>
                    <input type="hidden" name="_method" value="DELETE" />
                    <button className="px-2 py-1 bg-red-600 text-white rounded">Delete</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
