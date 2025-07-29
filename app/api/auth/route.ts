import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import dbConnect from '@/lib/mongodb'
import Tenant from '@/models/Tenant'
import { generateToken } from '@/lib/jwt'

export async function POST(request: Request) {
  try {
    await dbConnect()
    
    const { email, password } = await request.json()

    // Validation des données
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email et mot de passe requis' },
        { status: 400 }
      )
    }

    // Recherche du tenant par email
    const tenant = await Tenant.findOne({ contact_email: email })
    
    if (!tenant) {
      return NextResponse.json(
        { error: 'Aucun compte trouvé avec cet email' },
        { status: 401 }
      )
    }

    // Vérification du mot de passe
    const isValidPassword = await bcrypt.compare(password, tenant.password_hash || '')
    
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Mot de passe incorrect' },
        { status: 401 }
      )
    }

    // Vérifier si le tenant est actif
    if (!tenant.is_active) {
      return NextResponse.json(
        { error: 'Compte désactivé' },
        { status: 403 }
      )
    }

    // Générer le token JWT
    const token = generateToken({
      tenantId: tenant.id,
      email: tenant.contact_email,
      companyName: tenant.name
    })

    // Succès - retourner les données du tenant (sans le mot de passe)
    const tenantResponse = tenant.toObject()
    delete tenantResponse.password_hash
    
    return NextResponse.json({
      message: 'Connexion réussie',
      tenant: tenantResponse,
      token: token
    })

  } catch (error: any) {
    console.error('Erreur d\'authentification:', error)
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    )
  }
} 