import Link from 'next/link';
import Cookies from 'js-cookie';
import Router from 'next/router';

export default function Navbar({ user }) {
  async function logout() {
    Cookies.remove('token');
    await fetch('/api/auth/logout');
    Router.push('/login');
  }

  return (
    <nav className="sticky top-0 z-20 bg-white/70 backdrop-blur-md shadow-sm">
      <div className="container flex justify-between items-center py-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-r from-primary-500 to-accent animate-gradient-x" />
          <Link href="/enter-report" className="font-bold text-lg tracking-tight hover:text-primary-700 transition-colors">Catalyst Info Labs</Link>
        </div>
        <div className="flex items-center space-x-2">
          {user?.role !== 'admin' && <Link href="/enter-report" className="px-3 py-2 rounded-md hover:bg-primary-50 transition-colors">Enter Reports</Link>}
          {user?.role !== 'admin' && <Link href="/view-reports" className="px-3 py-2 rounded-md hover:bg-primary-50 transition-colors">View Reports</Link>}
          {user?.role === 'admin' && <Link href="/admin" className="px-3 py-2 rounded-md hover:bg-primary-50 transition-colors">Admin Dashboard</Link>}
          {user?.role === 'admin' && <span className="px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded">Admin</span>}
          {user ? (
            <button onClick={logout} className="btn btn-outline ml-2">Logout</button>
          ) : (
            <Link href="/login" className="btn btn-primary ml-2">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
