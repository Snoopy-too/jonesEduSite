import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import {
  LayoutDashboard,
  GamepadIcon,
  Image,
  Settings,
  LogOut,
  Users,
  BarChart3
} from "lucide-react"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect("/admin/login")
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800">ESL Games</h1>
          <p className="text-sm text-gray-500">Admin Panel</p>
        </div>

        <nav className="mt-6">
          <NavLink href="/admin" icon={<LayoutDashboard />}>
            Dashboard
          </NavLink>
          <NavLink href="/admin/activities" icon={<GamepadIcon />}>
            Activities
          </NavLink>
          <NavLink href="/admin/classes" icon={<Users />}>
            My Classes
          </NavLink>
          <NavLink href="/admin/analytics" icon={<BarChart3 />}>
            Analytics
          </NavLink>
          <NavLink href="/admin/media" icon={<Image />}>
            Media Library
          </NavLink>
          <NavLink href="/admin/settings" icon={<Settings />}>
            Settings
          </NavLink>
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
              {session.user.name?.[0] || session.user.email?.[0] || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">
                {session.user.name || "User"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {session.user.email}
              </p>
            </div>
          </div>
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

function NavLink({
  href,
  icon,
  children
}: {
  href: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-6 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-l-4 border-transparent hover:border-blue-600"
    >
      {icon}
      <span className="font-medium">{children}</span>
    </Link>
  )
}
