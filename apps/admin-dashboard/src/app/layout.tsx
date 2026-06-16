import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'ServeEase Admin Panel',
  description: 'Manage home service bookings, worker credentials, and support tickets.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex font-sans antialiased text-slate-900 bg-slate-50 min-h-screen">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-900 text-white flex flex-col flex-shrink-0 h-screen sticky top-0">
          <div className="h-16 flex items-center px-6 border-b border-slate-800">
            <span className="text-xl font-bold tracking-tight text-indigo-400">ServeEase Admin</span>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <Link href="/" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition text-slate-300 hover:text-white">
              <span className="mr-3">📊</span> Dashboard Overview
            </Link>
            <Link href="/bookings" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition text-slate-300 hover:text-white">
              <span className="mr-3">📅</span> Booking Management
            </Link>
            <Link href="/workers" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition text-slate-300 hover:text-white">
              <span className="mr-3">👷</span> Worker Registrations
            </Link>
            <Link href="/tickets" className="flex items-center px-4 py-3 text-sm font-medium rounded-lg hover:bg-slate-800 transition text-slate-300 hover:text-white">
              <span className="mr-3">💬</span> Support Desk
            </Link>
          </nav>

          <div className="p-4 border-t border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-semibold text-white">
              SA
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Super Admin</p>
              <p className="text-xs text-slate-400">admin@serveease.in</p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
          {/* Header */}
          <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10">
            <div className="text-lg font-semibold text-slate-800">Control Panel</div>
            <div className="flex items-center gap-4">
              <div className="px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full border border-green-200">
                🟢 Live Server
              </div>
              <button className="text-sm text-slate-500 hover:text-slate-900 font-medium transition">
                Logout
              </button>
            </div>
          </header>

          <main className="flex-1 p-8 overflow-y-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
