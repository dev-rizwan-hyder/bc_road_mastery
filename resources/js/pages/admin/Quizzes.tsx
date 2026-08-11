import { Head, Link } from '@inertiajs/react'

export default function Quizzes({ courses }: any) {
  return (
    <div className="p-6">
      <Head title="Admin — Quizzes" />
      <h1 className="text-2xl font-bold mb-4">Quizzes (Courses)</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {courses.map((c: any) => (
          <div key={c.id} className="rounded border p-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold">{c.title}</div>
                <div className="text-sm text-gray-500">Questions: {c.questions_count}</div>
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/questions?course=${c.id}`} className="px-3 py-1 rounded border">Questions</Link>
                <form method="post" action={`/admin/quizzes/${c.id}`}>
                  <input type="hidden" name="_method" value="DELETE" />
                  <button className="px-3 py-1 rounded bg-red-600 text-white">Delete</button>
                </form>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
