import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IService extends Document {
  // Identification
  tenant_id: Types.ObjectId // ID MongoDB de l'entreprise propriétaire
  
  // Service details
  name: string // Nom du service
  description: string // Description du service
  category: string // Catégorie du service
  price: string // Prix (string pour flexibilité: "299€/mois", "150€/heure", etc.)
  
  // Timestamps
  created_at?: Date
  updated_at?: Date
}

const ServiceSchema: Schema = new Schema({
  // Identification
  tenant_id: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true }, // ID MongoDB de l'entreprise propriétaire
  
  // Service details
  name: { type: String, required: true }, // Nom du service
  description: { type: String, required: true }, // Description du service
  category: { type: String, required: true }, // Catégorie du service
  price: { type: String, required: true }, // Prix (string pour flexibilité)
  
  // Timestamps
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

// Index pour les recherches par tenant
ServiceSchema.index({ tenant_id: 1 })
ServiceSchema.index({ tenant_id: 1, category: 1 })
ServiceSchema.index({ tenant_id: 1, name: 1 })

export default mongoose.models.Service || mongoose.model<IService>('Service', ServiceSchema) 