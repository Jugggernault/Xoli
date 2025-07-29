import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Tenant from '@/models/Tenant'

export async function GET(request: Request) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    
    const skip = (page - 1) * limit
    
    // Construire la requête de recherche
    const query: any = {}
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { contact_email: { $regex: search, $options: 'i' } },
        { contact_phone: { $regex: search, $options: 'i' } }
      ]
    }
    
    // Récupérer les tenants avec pagination
    const tenants = await Tenant.find(query)
      .select('-password_hash') // Exclure le mot de passe
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
    
    // Compter le total
    const total = await Tenant.countDocuments(query)
    
    return NextResponse.json({
      tenants,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      status: 'success'
    })
    
  } catch (error: any) {
    console.error('Erreur lors de la récupération des tenants:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect()
    
    const body = await request.json()
    
    // Validation des champs requis
    if (!body.name || !body.contact_phone || !body.contact_email) {
      return NextResponse.json(
        { error: 'Nom, téléphone et email sont requis' },
        { status: 400 }
      )
    }
    
    // Vérifier si un tenant avec cet email existe déjà
    const existingTenantByEmail = await Tenant.findOne({ contact_email: body.contact_email })
    if (existingTenantByEmail) {
      return NextResponse.json(
        { error: 'Un tenant avec cet email existe déjà' },
        { status: 409 }
      )
    }
    
    // Vérifier si un tenant avec ce numéro de téléphone existe déjà
    const existingTenantByPhone = await Tenant.findOne({ contact_phone: body.contact_phone })
    if (existingTenantByPhone) {
      return NextResponse.json(
        { error: 'Un tenant avec ce numéro de téléphone existe déjà' },
        { status: 409 }
      )
    }
    
    // Générer un ID unique
    const lastTenant = await Tenant.findOne().sort({ id: -1 })
    const nextId = lastTenant ? lastTenant.id + 1 : 1
    
    // Créer le nouveau tenant
    const newTenant = new Tenant({
      id: nextId,
      ...body,
      created_at: new Date(),
      updated_at: new Date()
    })
    
    await newTenant.save()
    
    // Retourner les données du tenant (sans le mot de passe)
    const tenantResponse = newTenant.toObject()
    delete tenantResponse.password_hash
    
    return NextResponse.json({
      message: 'Tenant créé avec succès',
      tenant: tenantResponse,
      status: 'success'
    }, { status: 201 })
    
  } catch (error: any) {
    console.error('Erreur lors de la création du tenant:', error)
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'Un tenant avec ces informations existe déjà' },
        { status: 409 }
      )
    }
    
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
} 