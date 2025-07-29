import { NextResponse } from 'next/server'
import { v2 as cloudinary } from 'cloudinary'
import dbConnect from '@/lib/mongodb'
import Tenant from '@/models/Tenant'
import { verifyToken } from '@/lib/jwt'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    await dbConnect()
    // Authentification JWT
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }
    const token = authHeader.replace('Bearer ', '')
    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: 'Token invalide ou expiré' }, { status: 401 })
    }
    // Récupérer le tenant Mongo
    const tenant = await Tenant.findOne({ id: payload.tenantId })
    if (!tenant) {
      return NextResponse.json({ error: 'Entreprise non trouvée' }, { status: 404 })
    }
    const tenantMongoId = tenant._id.toString()
    // Récupérer le fichier
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier envoyé' }, { status: 400 })
    }
    // Supprimer l'ancien logo Cloudinary si présent
    if (tenant.logo && tenant.logo.includes('cloudinary.com')) {
      try {
        const publicId = `xoli/tenants/logos/${tenantMongoId}`
        await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
      } catch (e) {
        // On ignore l'erreur de suppression
      }
    }
    // Lire le fichier en buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    // Uploader sur Cloudinary avec public_id = tenantMongoId
    const uploadResult = await new Promise<any>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: 'xoli/tenants/logos',
          public_id: tenantMongoId,
          overwrite: true,
          resource_type: 'image',
          format: 'png',
          transformation: [
            { width: 256, height: 256, crop: 'limit' },
            { quality: 'auto' }
          ]
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        }
      ).end(buffer)
    })
    // Mettre à jour le champ logo du tenant
    tenant.logo = uploadResult.secure_url
    await tenant.save()
    return NextResponse.json({ url: uploadResult.secure_url })
  } catch (error) {
    console.error('Erreur upload Cloudinary:', error)
    return NextResponse.json({ error: 'Erreur upload Cloudinary' }, { status: 500 })
  }
} 