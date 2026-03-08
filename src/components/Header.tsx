import { useNavigate } from 'react-router-dom'
import { authUtils } from '../utils/auth'
import type { AuthUser } from '../types/user'

interface HeaderProps {
  user?: AuthUser | null
  showLogout?: boolean
}

export default function Header({ user, showLogout = false }: HeaderProps) {
  const navigate = useNavigate()

  const handleLogout = () => {
    authUtils.logout()
    navigate('/login')
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 mb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
              {'QR Prototype'}
            </h2>
          </div>
          <div className="flex items-center space-x-4">
            {user && (
              <span className="hidden sm:block text-sm text-gray-700">
                Welcome, {user.firstName} {user.lastName}
              </span>
            )}
            {showLogout && user && (
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white hover:bg-red-700 px-3 sm:px-4 py-2 rounded-md text-sm font-medium"
              >
                <span className="sm:inline">Logout</span>
              </button>
            )}
            {!user && (
              <button
                onClick={() => navigate('/login')}
                className="bg-blue-600 text-white hover:bg-blue-700 px-3 sm:px-4 py-2 rounded-md text-sm font-medium"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
