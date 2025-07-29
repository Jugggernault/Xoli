import { NextResponse } from 'next/server'

// Simulation d'une base de données de contacts
let contacts = [
  {
    id: 1,
    name: 'Jean Dupont',
    phone: '+33123456789',
    email: 'jean.dupont@email.com',
    company: 'Entreprise ABC',
    status: 'active',
    lastMessage: '2024-01-15T10:30:00Z',
    tags: ['client', 'premium'],
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    name: 'Marie Martin',
    phone: '+33987654321',
    email: 'marie.martin@email.com',
    company: 'Startup XYZ',
    status: 'active',
    lastMessage: '2024-01-14T15:45:00Z',
    tags: ['prospect', 'nouveau'],
    createdAt: '2024-01-10T00:00:00Z'
  }
]

export async function GET() {
  try {
    return NextResponse.json({
      contacts,
      total: contacts.length,
      status: 'success'
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des contacts' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, phone, email, company, tags } = body

    // Validation
    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Nom et téléphone requis' },
        { status: 400 }
      )
    }

    // Vérifier si le contact existe déjà
    const existingContact = contacts.find(c => c.phone === phone)
    if (existingContact) {
      return NextResponse.json(
        { error: 'Un contact avec ce numéro existe déjà' },
        { status: 409 }
      )
    }

    // Créer le nouveau contact
    const newContact = {
      id: contacts.length + 1,
      name,
      phone,
      email: email || '',
      company: company || '',
      status: 'active',
      lastMessage: null,
      tags: tags || [],
      createdAt: new Date().toISOString()
    }

    contacts.push(newContact)

    return NextResponse.json({
      message: 'Contact créé avec succès',
      contact: newContact,
      status: 'success'
    }, { status: 201 })

  } catch (error) {
    console.error('Erreur création contact:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du contact' },
      { status: 500 }
    )
  }
} 