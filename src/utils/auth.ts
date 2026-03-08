import type { User, AuthUser } from '../types/user'

const STORAGE_KEY = 'qr-prototype-users'
const CURRENT_USER_KEY = 'qr-prototype-current-user'

export const authUtils = {
  // Get all users from localStorage
  getUsers(): User[] {
    const users = localStorage.getItem(STORAGE_KEY)
    return users ? JSON.parse(users) : []
  },

  // Save a new user
  saveUser(user: Omit<User, 'id' | 'createdAt'>): boolean {
    const users = this.getUsers()
    
    // Check if email already exists
    if (users.some(u => u.email === user.email)) {
      return false
    }

    const newUser: User = {
      ...user,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    }

    users.push(newUser)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
    return true
  },

  // Authenticate user
  authenticateUser(email: string, password: string): AuthUser | null {
    const users = this.getUsers()
    const user = users.find(u => u.email === email && u.password === password)
    
    if (user) {
      const authUser: AuthUser = {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        createdAt: user.createdAt
      }
      this.setCurrentUser(authUser)
      return authUser
    }
    
    return null
  },

  // Set current user in localStorage
  setCurrentUser(user: AuthUser): void {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  },

  // Get current user
  getCurrentUser(): AuthUser | null {
    const user = localStorage.getItem(CURRENT_USER_KEY)
    return user ? JSON.parse(user) : null
  },

  // Logout user
  logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY)
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null
  }
}
