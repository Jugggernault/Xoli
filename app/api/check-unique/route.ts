import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Tenant from '@/models/Tenant'

export async function POST(request: Request) {
  try {
    await dbConnect()
    
    const body = await request.json()
    const { email, phone } = body

    const results = {
      email: { exists: false, message: '' },
      phone: { exists: false, message: '' }
    }

    // Vérifier l'email si fourni
    if (email) {
      const existingEmail = await Tenant.findOne({ contact_email: email })
      if (existingEmail) {
        results.email.exists = true
        results.email.message = 'Un compte avec cet email existe déjà'
      }
    }

    // Vérifier le téléphone si fourni
    if (phone) {
      const existingPhone = await Tenant.findOne({ contact_phone: phone })
      if (existingPhone) {
        results.phone.exists = true
        results.phone.message = 'Un compte avec ce numéro de téléphone existe déjà'
      }
    }

    return NextResponse.json({
      results,
      hasErrors: results.email.exists || results.phone.exists
    })

  } catch (error: any) {
    console.error('Erreur lors de la vérification:', error)
    return NextResponse.json(
      { error: 'Erreur serveur lors de la vérification' },
      { status: 500 }
    )
  }
} 