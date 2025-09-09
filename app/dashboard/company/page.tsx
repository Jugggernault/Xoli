"use client"

import { useState, useEffect, useRef } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Building2, MapPin, Phone, Mail, Globe, Users, Calendar, Upload, Edit, Save, X, ChevronRight, Home } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LocationPicker } from "@/components/ui/location-picker"
import Link from "next/link"
import { toast } from 'sonner'
import { countryList } from '@/lib/country-list'
import { sectorList } from '@/lib/sector-list'

export default function CompanyPage() {
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState("general")
  const [companyData, setCompanyData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [uploadingLogo, setUploadingLogo] = useState(false)

  useEffect(() => {
    const fetchCompany = async () => {
      setLoading(true)
      setError("")
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
        const res = await fetch("/api/company", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Erreur lors du chargement des infos entreprise")
        setCompanyData(data)
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    fetchCompany()
  }, [])

  // Services de l'entreprise - maintenant dynamiques
  const [services, setServices] = useState<any[]>([])
  const [loadingServices, setLoadingServices] = useState(false)

  // État pour le service sélectionné (pour l'affichage)
  const [selectedService, setSelectedService] = useState<any>(null)

  // État pour le nouveau service
  const [newCatalogItem, setNewCatalogItem] = useState({
    name: "",
    category: "",
    price: "",
    description: "",
  })

  // États pour l'ajout/modification/suppression de services
  const [isEditingCatalog, setIsEditingCatalog] = useState(false)
  const [editingCatalogItem, setEditingCatalogItem] = useState<any>(null)

  // Documents de l'entreprise - maintenant dynamiques
  const [documents, setDocuments] = useState<any[]>([])
  const [loadingDocuments, setLoadingDocuments] = useState(false)

  // État pour le document sélectionné (pour l'affichage)
  const [selectedDocument, setSelectedDocument] = useState<any>(null)

  // État pour le nouveau document
  const [newDocument, setNewDocument] = useState({
    name: "",
    description: "",
    file: null as File | null
  })

  // États pour l'upload de documents
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false)
  const [uploadingDocument, setUploadingDocument] = useState(false)

  // États pour la confirmation de suppression
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [serviceToDelete, setServiceToDelete] = useState<any>(null)

  // Nouveau useEffect pour charger les services
  useEffect(() => {
    const fetchServices = async () => {
      setLoadingServices(true)
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
        const res = await fetch("/api/company/services", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Erreur lors du chargement des services")
        setServices(data.services || [])
      } catch (e: any) {
        console.error('Erreur chargement services:', e)
        toast.error('Erreur lors du chargement des services')
      } finally {
        setLoadingServices(false)
      }
    }

    // Charger les services seulement si on est sur l'onglet catalog
    if (activeTab === "catalog") {
      fetchServices()
    }
  }, [activeTab])

  // Nouveau useEffect pour charger les documents
  useEffect(() => {
    const fetchDocuments = async () => {
      setLoadingDocuments(true)
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
        const res = await fetch("/api/company/documents", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || "Erreur lors du chargement des documents")
        setDocuments(data.documents || [])
      } catch (e: any) {
        console.error('Erreur chargement documents:', e)
        toast.error('Erreur lors du chargement des documents')
      } finally {
        setLoadingDocuments(false)
      }
    }

    // Charger les documents seulement si on est sur l'onglet documents
    if (activeTab === "documents") {
      fetchDocuments()
    }
  }, [activeTab])

  // Fonction pour obtenir le nom de la page active
  const getActivePageName = () => {
    switch (activeTab) {
      case "general":
        return "Informations Générales"
      case "catalog":
        return "Catalogue de Services"
      case "documents":
        return "Documents"
      default:
        return "Données de l'Entreprise"
    }
  }

  // Gestion de la sélection d'un service pour visualisation
  const handleServiceSelect = (service: any) => {
    setSelectedService(service)
  }

  // Gestion de la sélection d'un document pour visualisation
  const handleDocumentSelect = (doc: any) => {
    setSelectedDocument(doc)
  }

  // Gestion du chargement d'un nouveau fichier
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setNewDocument({
        ...newDocument,
        file: file
      })
    }
  }

  // Gestion de l'ajout d'un nouveau document
  const handleAddDocument = () => {
    if (!newDocument.name || !newDocument.file) return

    // Dans une application réelle, nous ferions un upload du fichier ici
    // Pour cette démonstration, nous simulons simplement l'ajout
    const newDoc = {
      id: documents.length + 1,
      name: newDocument.name,
      description: newDocument.description,
      dateAdded: new Date().toISOString().split('T')[0],
      fileSize: `${Math.round((newDocument.file.size / 1024) * 10) / 10} KB`,
      fileType: newDocument.file.type,
      url: URL.createObjectURL(newDocument.file) // URL temporaire pour visualisation
    }

    setDocuments([...documents, newDoc])
    setNewDocument({ name: "", description: "", file: null })

    // Réinitialiser le champ file input
    const fileInput = document.getElementById('document-file') as HTMLInputElement
    if (fileInput) fileInput.value = ""
  }

  // Fonction pour gérer l'upload de document
  const handleUploadDocument = async () => {
    if (!newDocument.name || !newDocument.file) {
      toast.error('Veuillez remplir le nom et sélectionner un fichier')
      return
    }

    setUploadingDocument(true)
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
      const formData = new FormData()
      formData.append('file', newDocument.file)
      formData.append('name', newDocument.name)
      formData.append('description', newDocument.description)

      const res = await fetch('/api/company/documents', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur lors de l\'upload')

      toast.success('Document uploadé avec succès !')
      setShowAddDocumentModal(false)
      setNewDocument({ name: "", description: "", file: null })
      
      // Recharger la liste des documents
      if (activeTab === "documents") {
        const documentsRes = await fetch("/api/company/documents", {
          headers: { Authorization: `Bearer ${token}` }
        })
        const documentsData = await documentsRes.json()
        if (documentsRes.ok) {
          setDocuments(documentsData.documents || [])
        }
      }
    } catch (error: any) {
      console.error('Erreur upload:', error)
      toast.error(error.message || 'Erreur lors de l\'upload')
    } finally {
      setUploadingDocument(false)
    }
  }

  // Fonction pour gérer la sélection de fichier
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validation du type de fichier
      const allowedTypes = ['application/pdf', 'text/plain']
      if (!allowedTypes.includes(file.type)) {
        toast.error('Seuls les fichiers PDF et TXT sont acceptés')
        return
      }
      
      setNewDocument(prev => ({ ...prev, file }))
    }
  }

  const handleSave = async () => {
    setIsEditing(false)
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
      const res = await fetch('/api/company', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(companyData)
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Erreur lors de la sauvegarde')
      setCompanyData(result.tenant)
      toast.success('Informations de l\'entreprise sauvegardées !')
    } catch (e: any) {
      toast.error(e.message || 'Erreur lors de la sauvegarde')
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    // Ici on restaurerait les données originales
  }

  // Fonction pour créer un nouveau service
  const handleAddService = async () => {
    if (!newCatalogItem.name || !newCatalogItem.category || !newCatalogItem.price || !newCatalogItem.description) {
      toast.error('Veuillez remplir tous les champs')
      return
    }

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
      const res = await fetch('/api/company/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newCatalogItem.name,
          category: newCatalogItem.category,
          price: newCatalogItem.price,
          description: newCatalogItem.description
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur lors de la création')

      toast.success('Service créé avec succès !')
      setIsEditingCatalog(false)
      setNewCatalogItem({ name: "", category: "", price: "", description: "" })
      
      // Recharger la liste des services
      if (activeTab === "catalog") {
        const servicesRes = await fetch("/api/company/services", {
          headers: { Authorization: `Bearer ${token}` }
        })
        const servicesData = await servicesRes.json()
        if (servicesRes.ok) {
          setServices(servicesData.services || [])
        }
      }
    } catch (error: any) {
      console.error('Erreur création service:', error)
      toast.error(error.message || 'Erreur lors de la création')
    }
  }

  // Fonction pour modifier un service
  const handleSaveService = async () => {
    if (!editingCatalogItem || !editingCatalogItem.name || !editingCatalogItem.category || !editingCatalogItem.price || !editingCatalogItem.description) {
      toast.error('Veuillez remplir tous les champs')
      return
    }

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
      const res = await fetch('/api/company/services', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          id: editingCatalogItem._id,
          name: editingCatalogItem.name,
          category: editingCatalogItem.category,
          price: editingCatalogItem.price,
          description: editingCatalogItem.description
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur lors de la modification')

      toast.success('Service modifié avec succès !')
    setIsEditingCatalog(false)
    setEditingCatalogItem(null)
      
      // Recharger la liste des services
      if (activeTab === "catalog") {
        const servicesRes = await fetch("/api/company/services", {
          headers: { Authorization: `Bearer ${token}` }
        })
        const servicesData = await servicesRes.json()
        if (servicesRes.ok) {
          setServices(servicesData.services || [])
        }
      }
    } catch (error: any) {
      console.error('Erreur modification service:', error)
      toast.error(error.message || 'Erreur lors de la modification')
    }
  }

  // Fonction pour supprimer un service
  const handleDeleteService = async (serviceId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce service ?')) return

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
      const res = await fetch(`/api/company/services?id=${serviceId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur lors de la suppression')

      toast.success('Service supprimé avec succès !')
      
      // Recharger la liste des services
      if (activeTab === "catalog") {
        const servicesRes = await fetch("/api/company/services", {
          headers: { Authorization: `Bearer ${token}` }
        })
        const servicesData = await servicesRes.json()
        if (servicesRes.ok) {
          setServices(servicesData.services || [])
        }
      }
    } catch (error: any) {
      console.error('Erreur suppression service:', error)
      toast.error(error.message || 'Erreur lors de la suppression')
    }
  }

  // Fonction pour ouvrir le popup de confirmation
  const handleDeleteClick = (service: any) => {
    setServiceToDelete(service)
    setShowDeleteConfirm(true)
  }

  // Fonction pour confirmer la suppression
  const handleConfirmDelete = async () => {
    if (!serviceToDelete) return

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
      const res = await fetch(`/api/company/services?id=${serviceToDelete._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur lors de la suppression')

      toast.success('Service supprimé avec succès !')
      setShowDeleteConfirm(false)
      setServiceToDelete(null)
      
      // Recharger la liste des services
      if (activeTab === "catalog") {
        const servicesRes = await fetch("/api/company/services", {
          headers: { Authorization: `Bearer ${token}` }
        })
        const servicesData = await servicesRes.json()
        if (servicesRes.ok) {
          setServices(servicesData.services || [])
        }
      }
    } catch (error: any) {
      console.error('Erreur suppression service:', error)
      toast.error(error.message || 'Erreur lors de la suppression')
    }
  }

  // Handler pour le bouton "Changer le logo"
  const handleLogoButtonClick = () => {
    fileInputRef.current?.click()
  }

  // Handler pour l'input file
  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingLogo(true)
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('xoli_token') : null
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/upload-logo', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur upload logo')
      // Mettre à jour le logo dans le state (et PATCH /api/company si besoin)
      setCompanyData((prev: any) => ({ ...prev, logo: data.url }))
      // Optionnel : PATCH pour sauvegarder dans la fiche
      await fetch('/api/company', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ ...companyData, logo: data.url })
      })
    } catch (e) {
      alert('Erreur lors de l\'upload du logo')
    } finally {
      setUploadingLogo(false)
    }
  }

  // Loader et gestion d'erreur
  if (loading) {
    return <DashboardLayout><div className="flex items-center justify-center h-64">Chargement...</div></DashboardLayout>
  }
  if (error) {
    return <DashboardLayout><div className="flex items-center justify-center h-64 text-red-500">{error}</div></DashboardLayout>
  }

  // Les valeurs par défaut si jamais l'API ne retourne pas tout
  const defaultData = {
    name: "Entreprise",
    industry: "",
    description: "",
    logo: "/placeholder.svg?height=80&width=80",
    website: "",
    email: "",
    phone: "",
    address: "",
    employees: "",
    founded: "",
    revenue: "",
    catalog: [],
    documents: [],
    city: "",
    postal_code: "",
    country: ""
  }
  const data = { ...defaultData, ...companyData }

  console.log('companyData:', companyData)

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500">
          <Link href="/dashboard" className="flex items-center space-x-1 hover:text-[#2a5c8c] transition-colors">
            <Home className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link href="/dashboard/company" className="hover:text-[#2a5c8c] transition-colors">
            Entreprise
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-medium">{getActivePageName()}</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-4">
            {/* Logo de l'entreprise */}
            {data.logo && data.logo !== "/placeholder.svg" && (
              <img
                src={data.logo}
                alt="Logo entreprise"
                className="w-12 h-12 rounded-lg object-cover border shadow-sm"
              />
            )}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Données de l'Entreprise</h1>
              <p className="text-sm sm:text-base text-gray-600">Gérez les informations et le catalogue de votre entreprise</p>
            </div>
          </div>

        </div>

        <Tabs value={activeTab} onValueChange={(value) => {
          // Réinitialiser le mode édition quand on change d'onglet
          if (isEditing) {
            setIsEditing(false)
          }
          setActiveTab(value)
        }} className="space-y-6">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto">
            <TabsTrigger value="general" className="text-xs sm:text-sm py-2 px-3">Informations Générales</TabsTrigger>
            <TabsTrigger value="catalog" className="text-xs sm:text-sm py-2 px-3">Catalogue de Services</TabsTrigger>
            <TabsTrigger value="documents" className="text-xs sm:text-sm py-2 px-3">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            {/* Actions buttons for General Information tab */}
            <div className="flex justify-end gap-2 mb-4">
              {isEditing ? (
                <>
                  <Button variant="outline" size="sm" onClick={handleCancel} className="flex items-center space-x-2">
                    <X className="w-4 h-4" />
                    <span>Annuler</span>
                  </Button>
                  <Button onClick={handleSave} size="sm" className="bg-[#2a5c8c] flex items-center space-x-2">
                    <Save className="w-4 h-4" />
                    <span>Sauvegarder</span>
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)} size="sm" className="bg-[#2a5c8c] flex items-center space-x-2">
                  <Edit className="w-4 h-4" />
                  <span>Modifier</span>
                </Button>
              )}
            </div>
            
            {/* Company Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
                  <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Aperçu de l'Entreprise</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Logo */}
                  <div className="flex flex-col items-center space-y-4">
                    <img
                      src={data.logo || "/placeholder.svg"}
                      alt="Logo entreprise"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover border"
                    />
                    {isEditing && (
                      <Button variant="outline" size="sm" className="flex items-center space-x-2" onClick={handleLogoButtonClick} disabled={uploadingLogo}>
                        <Upload className="w-4 h-4" />
                        <span className="text-xs sm:text-sm">{uploadingLogo ? 'Upload...' : 'Changer le logo'}</span>
                      </Button>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      ref={fileInputRef}
                      onChange={handleLogoFileChange}
                      className="hidden"
                    />
                  </div>

                  {/* Basic Info */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l'entreprise</label>
                        {isEditing ? (
                          <Input
                            value={data.name}
                            onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                          />
                        ) : (
                          <p className="text-gray-900 font-semibold text-sm sm:text-base">{data.name}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Secteur d'activité</label>
                        {isEditing ? (
                          <Select value={data.industry} onValueChange={value => setCompanyData({ ...companyData, industry: value })}>
                            <SelectTrigger><SelectValue placeholder="Sélectionner un secteur" /></SelectTrigger>
                            <SelectContent>
                              {sectorList.map(option => (
                                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant="secondary" className="text-xs sm:text-sm">{sectorList.find(opt => opt.value === data.industry)?.label || data.industry}</Badge>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      {isEditing ? (
                        <Textarea
                          value={data.description}
                          onChange={(e) => setCompanyData({ ...companyData, description: e.target.value })}
                          rows={3}
                        />
                      ) : (
                        <p className="text-gray-600 text-sm sm:text-base">{data.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
                  <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Informations de Contact</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Site web</label>
                      {isEditing ? (
                        <Input
                          value={data.website}
                          onChange={(e) => setCompanyData({ ...companyData, website: e.target.value })}
                        />
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Globe className="w-4 h-4 text-gray-400" />
                          <a href={data.website} className="text-[#2a5c8c] hover:underline text-sm sm:text-base">
                            {data.website}
                          </a>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      {isEditing ? (
                        <Input
                          value={data.email}
                          onChange={(e) => setCompanyData({ ...companyData, email: e.target.value })}
                        />
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-sm sm:text-base">{data.email}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                      {isEditing ? (
                        <Input
                          value={data.phone}
                          onChange={(e) => setCompanyData({ ...companyData, phone: e.target.value })}
                        />
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span className="text-sm sm:text-base">{data.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Adresse & Localisation</label>
                    {isEditing ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <Input placeholder="Ville" value={data.city} onChange={e => setCompanyData({ ...companyData, city: e.target.value })} />
                          </div>
                          <div>
                            <Input placeholder="Code postal" value={data.postal_code} onChange={e => setCompanyData({ ...companyData, postal_code: e.target.value })} />
                          </div>
                          <div>
                            <Select value={companyData.country || ""} onValueChange={value => setCompanyData({ ...companyData, country: value })}>
                              <SelectTrigger><SelectValue placeholder="Sélectionner un pays" /></SelectTrigger>
                              <SelectContent>
                                {Object.entries(countryList).map(([code, name]) => (
                                  <SelectItem key={code} value={code}>{name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        {/* Section localisation GPS intégrée */}
                        <div className="border-t pt-4">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Localisation précise (optionnel)
                          </label>
                          <LocationPicker
                            value={data.latitude && data.longitude ? {
                              latitude: data.latitude,
                              longitude: data.longitude,
                              description: data.location_description || ''
                            } : null}
                            onChange={(location) => {
                              if (location) {
                                setCompanyData({
                                  ...companyData,
                                  latitude: location.latitude,
                                  longitude: location.longitude,
                                  location_description: location.description
                                })
                              } else {
                                setCompanyData({
                                  ...companyData,
                                  latitude: undefined,
                                  longitude: undefined,
                                  location_description: undefined
                                })
                              }
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-start space-x-2">
                          <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                          <span className="text-gray-600 text-sm sm:text-base">
                            {[data.city, countryList[data.country] || data.country].filter(Boolean).join(', ')}
                          </span>
                        </div>
                        
                        {data.latitude && data.longitude && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <div className="flex items-start space-x-2">
                              <MapPin className="w-4 h-4 text-green-600 mt-1" />
                              <div className="flex-1">
                                <div className="text-green-800 font-medium text-sm">Localisation précise disponible</div>
                                {data.location_description && (
                                  <div className="text-green-700 text-xs mt-1 italic">
                                    "{data.location_description}"
                                  </div>
                                )}
                                <div className="text-green-600 text-xs mt-1">
                                  {data.latitude.toFixed(6)}, {data.longitude.toFixed(6)}
                                </div>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const url = `https://www.google.com/maps?q=${data.latitude},${data.longitude}`
                                  window.open(url, '_blank')
                                }}
                                className="text-xs bg-white hover:bg-green-50"
                              >
                                Voir sur la carte
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>


                </div>
              </CardContent>
            </Card>

            {/* Company Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Statistiques de l'Entreprise</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nombre d'employés</label>
                    {isEditing ? (
                      <Input
                        value={data.employees}
                        onChange={(e) => setCompanyData({ ...companyData, employees: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-900 font-semibold text-sm sm:text-base">{data.employees}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Année de création</label>
                    {isEditing ? (
                      <Input
                        value={data.founded}
                        onChange={(e) => setCompanyData({ ...companyData, founded: e.target.value })}
                      />
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm sm:text-base">{data.founded}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Chiffre d'affaires</label>
                    {isEditing ? (
                      <Input
                        value={data.revenue}
                        onChange={(e) => setCompanyData({ ...companyData, revenue: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-900 font-semibold text-sm sm:text-base">{data.revenue}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="catalog" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle className="text-lg sm:text-xl">Catalogue de Services</CardTitle>
                    <CardDescription className="text-sm">Gérez vos produits et services</CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      className="bg-[#2a5c8c] text-sm" 
                      size="sm"
                      onClick={() => {
                        setNewCatalogItem({
                          name: "",
                          category: "",
                          price: "",
                          description: "",
                        })
                        setIsEditingCatalog(true)
                        setEditingCatalogItem(null)
                      }}
                    >
                      Ajouter un Service
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {loadingServices ? (
                    <div className="flex items-center justify-center h-32">Chargement des services...</div>
                  ) : services.length === 0 ? (
                    <p className="text-center text-gray-500">Aucun service trouvé pour cette entreprise.</p>
                  ) : (
                    services.map((service) => (
                      <div key={service._id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                              <h3 className="font-semibold text-gray-900 text-base sm:text-lg">{service.name}</h3>
                            <Badge variant="secondary" className="w-fit text-xs sm:text-sm">
                                {service.category}
                            </Badge>
                              <span className="text-[#2a5c8c] font-semibold text-sm sm:text-base">{service.price}</span>
                          </div>
                            <p className="text-gray-600 text-sm sm:text-base">{service.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                              onClick={() => {
                                setEditingCatalogItem(service)
                                setIsEditingCatalog(true)
                              }}
                            className="text-xs sm:text-sm"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteClick(service)}
                              className="text-xs sm:text-sm"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                        </div>
                      </div>
                    </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Dialog pour éditer/ajouter un élément du catalogue */}
            <Dialog open={isEditingCatalog} onOpenChange={setIsEditingCatalog}>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>
                    {editingCatalogItem ? "Modifier le Service" : "Ajouter un Service"}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nom du service</Label>
                    <Input
                      value={editingCatalogItem ? editingCatalogItem.name : newCatalogItem.name}
                      onChange={(e) => {
                        if (editingCatalogItem) {
                          setEditingCatalogItem({ ...editingCatalogItem, name: e.target.value })
                        } else {
                          setNewCatalogItem({ ...newCatalogItem, name: e.target.value })
                        }
                      }}
                      placeholder="Nom du service"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Catégorie</Label>
                      <Select
                        value={editingCatalogItem ? editingCatalogItem.category : newCatalogItem.category}
                        onValueChange={(value: string) => {
                          if (editingCatalogItem) {
                            setEditingCatalogItem({ ...editingCatalogItem, category: value })
                          } else {
                            setNewCatalogItem({ ...newCatalogItem, category: value })
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une catégorie" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Logiciel">Logiciel</SelectItem>
                          <SelectItem value="Service">Service</SelectItem>
                          <SelectItem value="Formation">Formation</SelectItem>
                          <SelectItem value="Consultation">Consultation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Prix</Label>
                      <Input
                        value={editingCatalogItem ? editingCatalogItem.price : newCatalogItem.price}
                        onChange={(e) => {
                          if (editingCatalogItem) {
                            setEditingCatalogItem({ ...editingCatalogItem, price: e.target.value })
                          } else {
                            setNewCatalogItem({ ...newCatalogItem, price: e.target.value })
                          }
                        }}
                        placeholder="299€/mois"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={editingCatalogItem ? editingCatalogItem.description : newCatalogItem.description}
                      onChange={(e) => {
                        if (editingCatalogItem) {
                          setEditingCatalogItem({ ...editingCatalogItem, description: e.target.value })
                        } else {
                          setNewCatalogItem({ ...newCatalogItem, description: e.target.value })
                        }
                      }}
                      placeholder="Description du service"
                      rows={3}
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditingCatalog(false)
                      setEditingCatalogItem(null)
                      setNewCatalogItem({ name: "", category: "", price: "", description: "" })
                    }}
                  >
                    Annuler
                  </Button>
                  <Button
                    className="bg-[#2a5c8c]"
                    onClick={editingCatalogItem ? handleSaveService : handleAddService}
                  >
                    {editingCatalogItem ? "Sauvegarder" : "Ajouter"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle className="text-lg sm:text-xl">Documents de l'Entreprise</CardTitle>
                    <CardDescription className="text-sm">Gérez vos documents officiels et certificats</CardDescription>
                  </div>
                  <Button 
                    className="bg-[#2a5c8c] text-sm" 
                    size="sm"
                    onClick={() => setShowAddDocumentModal(true)}
                  >
                    Ajouter un Document
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {selectedDocument ? (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">{selectedDocument.name || selectedDocument.doc_id}</h3>
                    <p className="text-gray-600 text-sm sm:text-base">
                      {selectedDocument.description || 'Aucune description'}
                    </p>
                    <p className="text-sm text-gray-400">
                      Ajouté le {new Date(selectedDocument.created_at).toLocaleDateString('fr-FR')}
                    </p>
                    <p className="text-sm text-gray-400">
                      Nombre de segments: {selectedDocument.chunk_count}
                    </p>
                    <p className="text-sm text-gray-400">
                      Document ID: {selectedDocument.doc_id}
                    </p>
                    <p className="text-sm text-gray-400">
                      Phone Number ID: {selectedDocument.phone_number_id}
                    </p>
                    <a 
                      href={selectedDocument.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-[#2a5c8c] hover:underline text-sm sm:text-base"
                    >
                      Voir le document
                    </a>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setSelectedDocument(null)}
                      className="mt-4"
                    >
                      Retour
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {loadingDocuments ? (
                      <div className="flex items-center justify-center h-32">Chargement des documents...</div>
                    ) : documents.length === 0 ? (
                      <p className="text-center text-gray-500">Aucun document trouvé pour cette entreprise.</p>
                    ) : (
                      documents.map((doc) => (
                        <div 
                          key={doc._id} 
                        className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer" 
                        onClick={() => handleDocumentSelect(doc)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{doc.name || doc.doc_id}</h4>
                              <p className="text-sm text-gray-600 mt-1">
                                {doc.description || 'Aucune description'}
                              </p>
                              <p className="text-sm text-gray-500 mt-1">
                                {doc.chunk_count} segment(s) • Ajouté le {new Date(doc.created_at).toLocaleDateString('fr-FR')}
                              </p>
                          </div>
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                      ))
                    )}
                  </div>
                )}
                {!selectedDocument && (
                  <div className="mt-6 space-y-4">
                    <h3 className="text-lg font-semibold">Ajouter un nouveau document</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nom du document</label>
                        <Input
                          value={newDocument.name}
                          onChange={(e) => setNewDocument({ ...newDocument, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <Textarea
                          value={newDocument.description}
                          onChange={(e) => setNewDocument({ ...newDocument, description: e.target.value })}
                          rows={3}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Fichier</label>
                        <Input
                          type="file"
                          id="document-file"
                          onChange={handleFileChange}
                        />
                      </div>
                      <Button 
                        className="bg-[#2a5c8c] text-sm" 
                        size="sm"
                        onClick={handleAddDocument}
                      >
                        Ajouter
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal pour l'ajout de document */}
      <Dialog open={showAddDocumentModal} onOpenChange={setShowAddDocumentModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nom du document *</Label>
              <Input
                value={newDocument.name}
                onChange={(e) => setNewDocument(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Contrat commercial"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={newDocument.description}
                onChange={(e) => setNewDocument(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Description du document..."
                rows={3}
              />
            </div>
            <div>
              <Label>Fichier * (PDF ou TXT)</Label>
              <Input
                type="file"
                accept=".pdf,.txt"
                onChange={handleFileSelect}
              />
              {newDocument.file && (
                <p className="text-sm text-gray-600 mt-1">
                  Fichier sélectionné: {newDocument.file.name}
                </p>
              )}
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowAddDocumentModal(false)
                setNewDocument({ name: "", description: "", file: null })
              }}
            >
              Annuler
            </Button>
            <Button
              className="bg-[#2a5c8c]"
              onClick={handleUploadDocument}
              disabled={uploadingDocument}
            >
              {uploadingDocument ? 'Upload en cours...' : 'Uploader'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmation de suppression */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              Êtes-vous sûr de vouloir supprimer le service "{serviceToDelete?.name}" ?
            </p>
            <p className="text-sm text-gray-500">
              Cette action est irréversible.
            </p>
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteConfirm(false)
                setServiceToDelete(null)
              }}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Supprimer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
