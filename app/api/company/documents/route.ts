import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import DocumentChunk from '@/models/DocumentChunk'
import { verifyToken } from '@/lib/jwt'
import Tenant from '@/models/Tenant'

export async function GET(request: Request) {
  try {
    await dbConnect()
    
    // Vérification de l'authentification
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }
    
    const token = authHeader.replace('Bearer ', '')
    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Token invalide ou expiré' }, { status: 401 })
    }

    // Récupérer les documents uniques de l'entreprise connectée
    const documents = await DocumentChunk.aggregate([
      { $match: { tenant_id: payload.tenantId } },
      { 
        $group: { 
          _id: { doc_id: '$doc_id', phone_number_id: '$phone_number_id' },
          doc_id: { $first: '$doc_id' },
          phone_number_id: { $first: '$phone_number_id' },
          name: { $first: '$name' },
          description: { $first: '$description' },
          chunk_count: { $sum: 1 },
          created_at: { $first: '$created_at' }
        }
      },
      { $sort: { created_at: -1 } }
    ])

    return NextResponse.json({ documents })
  } catch (error) {
    console.error('Erreur API documents:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect()
    
    // Vérification de l'authentification
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }
    
    const token = authHeader.replace('Bearer ', '')
    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Token invalide ou expiré' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const name = formData.get('name') as string
    const description = formData.get('description') as string

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 })
    }

    if (!name) {
      return NextResponse.json({ error: 'Nom du document requis' }, { status: 400 })
    }

    // Validation du type de fichier
    const allowedTypes = ['application/pdf', 'text/plain']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Type de fichier non supporté. Seuls PDF et TXT sont acceptés.' }, { status: 400 })
    }

    // Générer un doc_id unique
    const doc_id = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Utiliser le numéro de téléphone de l'entreprise comme phone_number_id
    const tenant = await Tenant.findOne({ id: payload.tenantId })
    if (!tenant) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 404 })
    }

    const phone_number_id = tenant.contact_phone.replace(/\D/g, '') // Enlever les caractères non-numériques

    // Upload vers l'API externe
    const externalFormData = new FormData()
    externalFormData.append('file', file)

    const externalResponse = await fetch(`https://xoli-backend.onrender.com/ingest/document/${phone_number_id}`, {
      method: 'POST',
      body: externalFormData
    })

    if (!externalResponse.ok) {
      const errorData = await externalResponse.text()
      console.error('Erreur API externe:', errorData)
      return NextResponse.json({ error: 'Erreur lors de l\'upload vers l\'API externe' }, { status: 500 })
    }

    // Créer un document chunk avec les métadonnées
    const documentChunk = new DocumentChunk({
      phone_number_id,
      doc_id,
      chunk_id: `chunk_${doc_id}_1`,
      tenant_id: payload.tenantId,
      name,
      description: description || '',
      content: `Document: ${name}`,
      embedding: [],
      metadata: {
        original_filename: file.name,
        file_size: file.size,
        file_type: file.type,
        uploaded_at: new Date()
      }
    })

    await documentChunk.save()

    return NextResponse.json({ 
      message: 'Document uploadé avec succès',
      document: {
        doc_id,
        name,
        description,
        phone_number_id
      }
    })

  } catch (error) {
    console.error('Erreur upload document:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
} 