import mongoose, { Schema, Document } from 'mongoose'

export interface IDocumentChunk extends Document {
  // Identification
  phone_number_id: string
  doc_id: string
  chunk_id: string
  tenant_id: number // ID de l'entreprise propriétaire
  
  // Document metadata
  name: string // Nom du document
  description: string // Description du document
  
  // Content
  content: string
  embedding: number[]
  
  // Metadata
  metadata?: Record<string, any>
  
  // Timestamps
  created_at?: Date
}

const DocumentChunkSchema: Schema = new Schema({
  // Identification
  phone_number_id: { type: String, required: true },
  doc_id: { type: String, required: true },
  chunk_id: { type: String, required: true },
  tenant_id: { type: Number, required: true }, // ID de l'entreprise propriétaire
  
  // Document metadata
  name: { type: String, required: true }, // Nom du document
  description: { type: String, default: '' }, // Description du document
  
  // Content
  content: { type: String, required: true },
  embedding: [{ type: Number, required: true }],
  
  // Metadata
  metadata: { type: Schema.Types.Mixed },
  
  // Timestamps
  created_at: { type: Date, default: Date.now }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: false }
})

// Index composé pour les recherches par tenant et document
DocumentChunkSchema.index({ tenant_id: 1, phone_number_id: 1 })
DocumentChunkSchema.index({ tenant_id: 1, doc_id: 1 })
DocumentChunkSchema.index({ tenant_id: 1, phone_number_id: 1, chunk_id: 1 }, { unique: true })

export default mongoose.models.DocumentChunk || mongoose.model<IDocumentChunk>('DocumentChunk', DocumentChunkSchema) 