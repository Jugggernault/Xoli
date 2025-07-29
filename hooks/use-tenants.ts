import { useState, useCallback } from 'react'
import { Tenant } from '@/types/tenant'

interface TenantsResponse {
  tenants: Tenant[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export function useTenants() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getTenants = useCallback(async (params?: {
    page?: number
    limit?: number
    search?: string
  }): Promise<TenantsResponse | null> => {
    setLoading(true)
    setError(null)

    try {
      const searchParams = new URLSearchParams()
      if (params?.page) searchParams.append('page', params.page.toString())
      if (params?.limit) searchParams.append('limit', params.limit.toString())
      if (params?.search) searchParams.append('search', params.search)

      const response = await fetch(`/api/tenants?${searchParams}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la récupération des tenants')
      }

      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue'
      setError(errorMessage)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const createTenant = useCallback(async (tenantData: {
    name: string
    contact_phone: string
    contact_email: string
    description?: string
    sector?: string
    address?: string
    country?: string
    whatsapp_display_name?: string
    has_whatsapp_business?: boolean
  }): Promise<Tenant | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/tenants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tenantData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la création du tenant')
      }

      return data.tenant
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue'
      setError(errorMessage)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const getTenantById = useCallback(async (id: number): Promise<Tenant | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/tenants/${id}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la récupération du tenant')
      }

      return data.tenant
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue'
      setError(errorMessage)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    getTenants,
    createTenant,
    getTenantById,
    loading,
    error
  }
} 