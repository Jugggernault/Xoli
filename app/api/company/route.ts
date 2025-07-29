import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Tenant from '@/models/Tenant'
import { verifyToken } from '@/lib/jwt'

export async function GET(request: Request) {
  try {
    await dbConnect()
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }
    const token = authHeader.replace('Bearer ', '')
    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Token invalide ou expiré' }, { status: 401 })
    }
    const tenant = await Tenant.findOne({ id: payload.tenantId })
    if (!tenant) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 404 })
    }
    return NextResponse.json({
      name: tenant.name,
      industry: tenant.sector || '',
      description: tenant.description || '',
      logo: tenant.logo || '',
      website: tenant.contact_website || '',
      email: tenant.contact_email || '',
      phone: tenant.contact_phone || '',
      address: [tenant.address, tenant.city, tenant.postal_code, tenant.country].filter(Boolean).join(', '),
      country: tenant.country || '',
      city: tenant.city || '',
      postal_code: tenant.postal_code || '',
      employees: tenant.employees || '',
      founded: tenant.founded || '',
      revenue: tenant.revenue || '',
      catalog: [],
      documents: []
    })
  } catch (error) {
    console.error('Erreur API company:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    await dbConnect()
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
    const updateFields = {
      name: body.name,
      sector: body.industry,
      description: body.description,
      logo: body.logo,
      contact_website: body.website,
      contact_email: body.email,
      contact_phone: body.phone,
      address: body.address,
      city: body.city,
      postal_code: body.postal_code,
      country: body.country,
      employees: body.employees,
      founded: body.founded,
      revenue: body.revenue
    }
    const tenant = await Tenant.findOneAndUpdate(
      { id: payload.tenantId },
      { $set: updateFields },
      { new: true }
    )
    if (!tenant) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 404 })
    }
    return NextResponse.json({
      message: 'Informations mises à jour',
      tenant: {
        name: tenant.name,
        industry: tenant.sector || '',
        description: tenant.description || '',
        logo: tenant.logo || '',
        website: tenant.contact_website || '',
        email: tenant.contact_email || '',
        phone: tenant.contact_phone || '',
        address: [tenant.address, tenant.city, tenant.postal_code, tenant.country].filter(Boolean).join(', '),
        country: tenant.country || '',
        city: tenant.city || '',
        postal_code: tenant.postal_code || '',
        employees: tenant.employees || '',
        founded: tenant.founded || '',
        revenue: tenant.revenue || ''
      }
    })
  } catch (error) {
    console.error('Erreur PATCH company:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
} 