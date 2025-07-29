import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import dbConnect from '@/lib/mongodb'
import Tenant from '@/models/Tenant'
import { generateToken } from '@/lib/jwt'

export async function POST(request: Request) {
  try {
    // Connexion à MongoDB
    const connection = await dbConnect()
    console.log('📊 Signup API - Using database:', connection.connection.db?.databaseName || 'unknown')

    const body = await request.json()
    const {
      companyName,
      sector,
      address,
      country,
      phone,
      email,
      password,
      whatsappDisplayName,
      hasWhatsappBusiness,
      serviceCatalog
    } = body

    // Validation des champs requis
    if (!companyName || !phone || !email || !password) {
      return NextResponse.json(
        { error: 'Tous les champs requis doivent être remplis' },
        { status: 400 }
      )
    }

    // Vérifier si un tenant avec cet email existe déjà
    const existingTenantByEmail = await Tenant.findOne({ contact_email: email })
    if (existingTenantByEmail) {
      return NextResponse.json(
        { error: 'Un compte avec cet email existe déjà' },
        { status: 409 }
      )
    }

    // Vérifier si un tenant avec ce numéro de téléphone existe déjà
    const existingTenantByPhone = await Tenant.findOne({ contact_phone: phone })
    if (existingTenantByPhone) {
      return NextResponse.json(
        { error: 'Un compte avec ce numéro de téléphone existe déjà' },
        { status: 409 }
      )
    }

    // Générer un ID unique
    const lastTenant = await Tenant.findOne().sort({ id: -1 })
    const nextId = lastTenant ? lastTenant.id + 1 : 1

    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(password, 12)

    // Créer le nouveau tenant
    const newTenant = new Tenant({
      id: nextId,
      name: companyName,
      description: serviceCatalog || undefined,
      is_active: true,
      
      // Informations de contact
      contact_phone: phone,
      contact_email: email,
      contact_name: companyName,
      
      // Localisation
      address: address || undefined,
      country: country || undefined,
      
      // WhatsApp
      whatsapp_display_name: whatsappDisplayName || companyName,
      has_whatsapp_business: hasWhatsappBusiness || false,
      
      // Secteur d'activité
      sector: sector || undefined,
      
      // Authentification
      password_hash: passwordHash,
      
      // Timestamps
      created_at: new Date(),
      updated_at: new Date()
    })

    // Sauvegarder dans MongoDB
    await newTenant.save()

    // Générer le token JWT
    const token = generateToken({
      tenantId: newTenant.id,
      email: newTenant.contact_email,
      companyName: newTenant.name
    })

    // Retourner les données du tenant (sans le mot de passe)
    const tenantResponse = newTenant.toObject()
    delete tenantResponse.password_hash

    return NextResponse.json({
      message: 'Inscription réussie',
      tenant: tenantResponse,
      token: token,
      status: 'success'
    }, { status: 201 })

  } catch (error: any) {
    console.error('Erreur lors de l\'inscription:', error)
    
    // Gestion des erreurs MongoDB spécifiques
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'Un compte avec ces informations existe déjà' },
        { status: 409 }
      )
    }
    
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'inscription' },
      { status: 500 }
    )
  }
} 