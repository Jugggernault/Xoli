import { useState, useCallback } from 'react'

interface UniqueCheckResult {
  email: { exists: boolean; message: string }
  phone: { exists: boolean; message: string }
  hasErrors: boolean
}

export function useUniqueCheck() {
  const [checking, setChecking] = useState(false)
  const [errors, setErrors] = useState<UniqueCheckResult | null>({
    email: { exists: false, message: '' },
    phone: { exists: false, message: '' },
    hasErrors: false
  })

  const checkUnique = useCallback(async (email?: string, phone?: string): Promise<UniqueCheckResult | null> => {
    if (!email && !phone) return null

    setChecking(true)
    setErrors(null)

    try {
      const response = await fetch('/api/check-unique', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, phone }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la vérification')
      }

      setErrors(data)
      return data

    } catch (error) {
      console.error('Erreur de vérification:', error)
      return null
    } finally {
      setChecking(false)
    }
  }, [])

  const clearErrors = useCallback(() => {
    setErrors({
      email: { exists: false, message: '' },
      phone: { exists: false, message: '' },
      hasErrors: false
    })
  }, [])

  return {
    checkUnique,
    clearErrors,
    checking,
    errors
  }
} 