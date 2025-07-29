'use client'

import { useState, useEffect, createContext, useContext } from 'react'

interface JWTPayload {
  tenantId: number
  email: string
  companyName: string
  iat?: number
  exp?: number
}

interface AuthContextType {
  user: JWTPayload | null
  loading: boolean
  login: (token: string) => void
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<JWTPayload | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('xoli_token')
      if (token) {
        try {
          const decoded = JSON.parse(atob(token.split('.')[1]))
          if (decoded.exp * 1000 > Date.now()) {
            setUser({
              tenantId: decoded.tenantId,
              email: decoded.email,
              companyName: decoded.companyName
            })
          } else {
            localStorage.removeItem('xoli_token')
          }
        } catch (error) {
          localStorage.removeItem('xoli_token')
        }
      }
    }
    setLoading(false)
  }, [])

  const login = (token: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('xoli_token', token)
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]))
        setUser({
          tenantId: decoded.tenantId,
          email: decoded.email,
          companyName: decoded.companyName
        })
      } catch (error) {
        console.error('Erreur lors du décodage du token:', error)
      }
    }
  }

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('xoli_token')
    }
    setUser(null)
  }

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
} 