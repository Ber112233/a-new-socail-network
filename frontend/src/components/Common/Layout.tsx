import Header from './Header'
import Sidebar from './Sidebar'

interface Props {
  children: React.ReactNode
}

/** App shell for authenticated routes: header + sidebar + content column. */
export default function Layout({ children }: Props) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        <aside className="hidden w-52 shrink-0 sm:block">
          <div className="sticky top-20">
            <Sidebar />
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
      {/* Mobile bottom nav */}
      <div className="fixed inset-x-0 bottom-0 border-t border-gray-200 bg-white p-2 sm:hidden">
        <Sidebar />
      </div>
    </div>
  )
}
