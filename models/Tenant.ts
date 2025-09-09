import mongoose, { Schema, Document } from 'mongoose'

export interface ITenant extends Document {
  // Basic tenant information
  id: number
  name: string
  description?: string
  is_active?: boolean
  
  // WhatsApp integration
  phone_number_id?: string
  business_account_id?: string
  whatsapp_token?: string
  
  // Available services/flows
  active_flows?: string[]
  
  // Location information
  latitude?: number
  longitude?: number
  location_description?: string
  address?: string
  city?: string
  country?: string
  postal_code?: string
  
  // Contact information for human escalation
  contact_name?: string
  contact_first_name?: string
  contact_phone?: string
  contact_email?: string
  contact_website?: string
  
  // Additional fields from signup form
  sector?: string
  whatsapp_display_name?: string
  has_whatsapp_business?: boolean
  password_hash?: string
  logo?: string
  employees?: string
  founded?: string
  revenue?: string
  
  // Timestamps
  created_at?: Date
  updated_at?: Date
}

const TenantSchema: Schema = new Schema({
  // Basic tenant information
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  is_active: { type: Boolean, default: true },
  
  // WhatsApp integration
  phone_number_id: { type: String },
  business_account_id: { type: String },
  whatsapp_token: { type: String },
  
  // Available services/flows
  active_flows: [{ type: String }],
  
  // Location information
  latitude: { type: Number },
  longitude: { type: Number },
  location_description: { type: String },
  address: { type: String },
  city: { type: String },
  country: { type: String },
  postal_code: { type: String },
  
  // Contact information for human escalation
  contact_name: { type: String },
  contact_first_name: { type: String },
  contact_phone: { type: String, required: true },
  contact_email: { type: String, required: true },
  contact_website: { type: String },
  
  // Additional fields from signup form
  sector: { type: String },
  whatsapp_display_name: { type: String },
  has_whatsapp_business: { type: Boolean, default: false },
  password_hash: { type: String },
  logo: { type: String },
  employees: { type: String },
  founded: { type: String },
  revenue: { type: String },
  
  // Timestamps
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
})

// Index pour les recherches fréquentes
TenantSchema.index({ contact_email: 1 }, { unique: true })
TenantSchema.index({ contact_phone: 1 }, { unique: true })
TenantSchema.index({ phone_number_id: 1 })

// Middleware pour mettre à jour updated_at
TenantSchema.pre('save', function(next) {
  this.updated_at = new Date()
  next()
})

export default mongoose.models.Tenant || mongoose.model<ITenant>('Tenant', TenantSchema) 