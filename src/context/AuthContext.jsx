import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEYS = {
  role: 'mall_auth_role',
  email: 'mall_auth_email',
}

const VALID_ROLES = ['shopper', 'tenant', 'admin']

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [role, setRole] = useState(null)
  const [email, setEmail] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedRole = localStorage.getItem(STORAGE_KEYS.role)
    const storedEmail = localStorage.getItem(STORAGE_KEYS.email)

    if (storedRole && VALID_ROLES.includes(storedRole)) {
      setRole(storedRole)
    }

    if (storedEmail) {
      setEmail(storedEmail)
    }

    setIsLoading(false)
  }, [])

  function login(userRole, userEmail) {
    if (!VALID_ROLES.includes(userRole)) {
      throw new Error(`Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`)
    }

    localStorage.setItem(STORAGE_KEYS.role, userRole)
    localStorage.setItem(STORAGE_KEYS.email, userEmail)
    setRole(userRole)
    setEmail(userEmail)
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEYS.role)
    localStorage.removeItem(STORAGE_KEYS.email)
    setRole(null)
    setEmail(null)
  }

  const value = {
    role,
    email,
    isAuthenticated: Boolean(role && email),
    isLoading,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
