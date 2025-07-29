import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Service from '@/models/Service'
import Tenant from '@/models/Tenant'
import { verifyToken } from '@/lib/jwt'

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

    // Récupérer le tenant par son ID numérique pour obtenir son _id MongoDB
    const tenant = await Tenant.findOne({ id: payload.tenantId })
    if (!tenant) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 404 })
    }

    // Récupérer les services de l'entreprise connectée
    const services = await Service.find({ tenant_id: tenant._id })
      .sort({ created_at: -1 })

    return NextResponse.json({ services })
  } catch (error) {
    console.error('Erreur API services:', error)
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

    const body = await request.json()
    const { name, description, category, price } = body

    // Validation des champs requis
    if (!name || !description || !category || !price) {
      return NextResponse.json({ error: 'Tous les champs sont requis' }, { status: 400 })
    }

    // Récupérer le tenant par son ID numérique pour obtenir son _id MongoDB
    const tenant = await Tenant.findOne({ id: payload.tenantId })
    if (!tenant) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 404 })
    }

    // Créer le nouveau service
    const service = new Service({
      tenant_id: tenant._id,
      name,
      description,
      category,
      price
    })

    await service.save()

    return NextResponse.json({ 
      message: 'Service créé avec succès',
      service
    }, { status: 201 })

  } catch (error) {
    console.error('Erreur création service:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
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

    const body = await request.json()
    const { id, name, description, category, price } = body

    if (!id) {
      return NextResponse.json({ error: 'ID du service requis' }, { status: 400 })
    }

    // Récupérer le tenant par son ID numérique pour obtenir son _id MongoDB
    const tenant = await Tenant.findOne({ id: payload.tenantId })
    if (!tenant) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 404 })
    }

    // Vérifier que le service appartient à l'entreprise connectée
    const service = await Service.findOne({ _id: id, tenant_id: tenant._id })
    if (!service) {
      return NextResponse.json({ error: 'Service non trouvé' }, { status: 404 })
    }

    // Mettre à jour le service
    const updatedService = await Service.findByIdAndUpdate(
      id,
      { name, description, category, price },
      { new: true }
    )

    return NextResponse.json({ 
      message: 'Service mis à jour avec succès',
      service: updatedService
    })

  } catch (error) {
    console.error('Erreur mise à jour service:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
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

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'ID du service requis' }, { status: 400 })
    }

    // Récupérer le tenant par son ID numérique pour obtenir son _id MongoDB
    const tenant = await Tenant.findOne({ id: payload.tenantId })
    if (!tenant) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 404 })
    }

    // Vérifier que le service appartient à l'entreprise connectée
    const service = await Service.findOne({ _id: id, tenant_id: tenant._id })
    if (!service) {
      return NextResponse.json({ error: 'Service non trouvé' }, { status: 404 })
    }

    // Supprimer le service
    await Service.findByIdAndDelete(id)

    return NextResponse.json({ 
      message: 'Service supprimé avec succès'
    })

  } catch (error) {
    console.error('Erreur suppression service:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
} 