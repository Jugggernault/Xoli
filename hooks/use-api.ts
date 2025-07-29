import { useState, useCallback } from 'react'

interface ApiResponse<T> {
  data?: T
  error?: string
  loading: boolean
}

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
}

export function useApi<T = any>() {
  const [state, setState] = useState<ApiResponse<T>>({
    loading: false
  })

  const callApi = useCallback(async (
    endpoint: string, 
    options: ApiOptions = {}
  ) => {
    setState({ loading: true })

    try {
      const { method = 'GET', headers = {} } = options
      
      const response = await fetch(`/api${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur API')
      }

      setState({ data, loading: false })
      return data

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue'
      setState({ error: errorMessage, loading: false })
      throw error
    }
  }, [])

  return {
    ...state,
    callApi
  }
}

// Hook spécialisé pour l'authentification
export function useAuth() {
  const { callApi, ...state } = useApi()

  const login = useCallback(async (email: string, password: string) => {
    return callApi('/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })
  }, [callApi])

  return {
    ...state,
    login
  }
}

// Hook spécialisé pour les contacts
export function useContacts() {
  const { callApi, ...state } = useApi()

  const getContacts = useCallback(async () => {
    return callApi('/contacts')
  }, [callApi])

  const createContact = useCallback(async (contactData: {
    name: string
    phone: string
    email?: string
    company?: string
    tags?: string[]
  }) => {
    return callApi('/contacts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })
  }, [callApi])

  return {
    ...state,
    getContacts,
    createContact
  }
} 