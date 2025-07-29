import { useState, useCallback } from 'react'

interface UploadResponse {
  success: boolean
  message: string
  doc_id?: string
  error?: string
}

export function useDocumentUpload() {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const uploadDocument = useCallback(async (
    file: File,
    phoneNumberId: string
  ): Promise<UploadResponse> => {
    setUploading(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(
        `https://xoli-backend.onrender.com/ingest/document/${phoneNumberId}`,
        {
          method: 'POST',
          body: formData,
          headers: {
            // Pas de Content-Type pour FormData, le navigateur le définit automatiquement
          }
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Erreur ${response.status}`)
      }

      const data = await response.json()
      
      setUploadProgress(100)
      setUploading(false)

      return {
        success: true,
        message: 'Document uploadé avec succès',
        doc_id: data.doc_id
      }

    } catch (error) {
      setUploading(false)
      setUploadProgress(0)
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Erreur lors de l\'upload',
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      }
    }
  }, [])

  const uploadMultipleDocuments = useCallback(async (
    files: File[],
    phoneNumberId: string
  ): Promise<UploadResponse[]> => {
    setUploading(true)
    setUploadProgress(0)

    const results: UploadResponse[] = []
    const totalFiles = files.length

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const progress = ((i + 1) / totalFiles) * 100
      setUploadProgress(progress)

      const result = await uploadDocument(file, phoneNumberId)
      results.push(result)

      // Pause entre les uploads pour éviter la surcharge
      if (i < files.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 500))
      }
    }

    setUploading(false)
    return results
  }, [uploadDocument])

  return {
    uploadDocument,
    uploadMultipleDocuments,
    uploading,
    uploadProgress
  }
} 