/**
 * Database model for the 'tenants' collection.
 * Represents a tenant (enterprise) in the system.
 */
export interface Tenant {
  // Basic tenant information
  /** Unique tenant identifier */
  id: number;
  /** Tenant business name */
  name: string;
  /** Tenant description */
  description?: string;
  /** Whether the tenant is active */
  is_active?: boolean;
  
  // WhatsApp integration
  /** WhatsApp phone number ID */
  phone_number_id?: string;
  /** WhatsApp Business Account ID */
  business_account_id?: string;
  /** WhatsApp API access token */
  whatsapp_token?: string;
  
  // Available services/flows
  /** List of active flow IDs for this tenant */
  active_flows?: string[];
  
  // Location information
  /** Business location latitude */
  latitude?: number;
  /** Business location longitude */
  longitude?: number;
  /** Business street address */
  address?: string;
  /** Business city */
  city?: string;
  /** Business country */
  country?: string;
  /** Business postal code */
  postal_code?: string;
  
  // Contact information for human escalation
  /** Primary contact full name */
  contact_name?: string;
  /** Primary contact first name */
  contact_first_name?: string;
  /** Contact phone number */
  contact_phone?: string;
  /** Contact email address */
  contact_email?: string;
  /** Business website URL */
  contact_website?: string;
  
  // Additional fields from signup form
  /** Business sector */
  sector?: string;
  /** WhatsApp display name */
  whatsapp_display_name?: string;
  /** Whether tenant has WhatsApp Business */
  has_whatsapp_business?: boolean;
  /** Password hash for authentication */
  password_hash?: string;
  
  // Timestamps
  /** Tenant creation timestamp */
  created_at?: Date;
  /** Last update timestamp */
  updated_at?: Date;
}

/**
 * Type for creating a new tenant (required fields only)
 */
export interface CreateTenant {
  id: number;
  name: string;
  description?: string;
  is_active?: boolean;
  phone_number_id?: string;
  business_account_id?: string;
  whatsapp_token?: string;
  active_flows?: string[];
  latitude?: number;
  longitude?: number;
  address?: string;
  city?: string;
  country?: string;
  postal_code?: string;
  contact_name?: string;
  contact_first_name?: string;
  contact_phone?: string;
  contact_email?: string;
  contact_website?: string;
  sector?: string;
  whatsapp_display_name?: string;
  has_whatsapp_business?: boolean;
  password_hash?: string;
}

/**
 * Type for updating a tenant (all fields optional except id)
 */
export interface UpdateTenant {
  id: number;
  name?: string;
  description?: string;
  is_active?: boolean;
  phone_number_id?: string;
  business_account_id?: string;
  whatsapp_token?: string;
  active_flows?: string[];
  latitude?: number;
  longitude?: number;
  address?: string;
  city?: string;
  country?: string;
  postal_code?: string;
  contact_name?: string;
  contact_first_name?: string;
  contact_phone?: string;
  contact_email?: string;
  contact_website?: string;
  sector?: string;
  whatsapp_display_name?: string;
  has_whatsapp_business?: boolean;
}

/**
 * Database model for the 'document_embeddings' collection.
 * Represents a document chunk with its embedding for RAG retrieval.
 */
export interface DocumentChunk {
  // Identification
  /** Tenant phone number ID for multi-tenant isolation */
  phone_number_id: string;
  /** Original document identifier */
  doc_id: string;
  /** Unique chunk identifier within the document */
  chunk_id: string;
  
  // Content
  /** Text content of the chunk */
  content: string;
  /** Vector embedding of the content */
  embedding: number[];
  
  // Metadata
  /** Additional metadata about the chunk */
  metadata?: Record<string, any>;
  
  // Timestamps
  /** Chunk creation timestamp */
  created_at?: Date;
}

/**
 * Type for creating a new document chunk
 */
export interface CreateDocumentChunk {
  phone_number_id: string;
  doc_id: string;
  chunk_id: string;
  content: string;
  embedding: number[];
  metadata?: Record<string, any>;
}

/**
 * Model for document retrieval results from vector search.
 */
export interface RetrievalResult {
  /** Retrieved chunk content */
  content: string;
  /** Similarity score from vector search */
  score: number;
  /** Chunk metadata */
  metadata?: Record<string, any>;
  /** Source document ID */
  doc_id: string;
  /** Source chunk ID */
  chunk_id: string;
} 