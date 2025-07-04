"use client"

import { useState } from "react"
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
import Link from "next/link"

export default function CompanyPage() {
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState("general")
  const [companyData, setCompanyData] = useState({
    name: "TechFlow Solutions",
    industry: "Technologie",
    description: "Une entreprise innovante spécialisée dans les solutions logicielles pour les PME.",
    website: "https://techflow-solutions.com",
    email: "contact@techflow-solutions.com",
    phone: "+33 1 23 45 67 89",
    address: "123 Avenue des Champs-Élysées, 75008 Paris, France",
    employees: "50-100",
    founded: "2018",
    revenue: "5M-10M €",
    logo: "/placeholder.svg?height=80&width=80",
  })

  const [catalog, setCatalog] = useState([
    {
      id: 1,
      name: "Solution CRM Premium",
      category: "Logiciel",
      price: "299€/mois",
      description: "Solution complète de gestion de la relation client",
    },
    {
      id: 2,
      name: "Consultation Stratégique",
      category: "Service",
      price: "150€/heure",
      description: "Accompagnement personnalisé pour la transformation digitale",
    },
    {
      id: 3,
      name: "Formation Équipe",
      category: "Formation",
      price: "2500€",
      description: "Formation complète de votre équipe aux nouveaux outils",
    },
  ])

  const [isEditingCatalog, setIsEditingCatalog] = useState(false)
  const [editingCatalogItem, setEditingCatalogItem] = useState<any>(null)
  const [newCatalogItem, setNewCatalogItem] = useState({
    name: "",
    category: "",
    price: "",
    description: "",
  })

  // Documents de l'entreprise
  const [documents, setDocuments] = useState([
    {
      id: 1,
      name: "Extrait Kbis",
      description: "Extrait d'immatriculation de la société",
      dateAdded: "2024-02-15",
      fileSize: "1.2 MB",
      fileType: "application/pdf",
      url: "/documents/extrait-kbis.pdf"
    },
    {
      id: 2,
      name: "Certificat ISO 9001",
      description: "Certification de management de la qualité",
      dateAdded: "2024-03-10",
      fileSize: "850 KB",
      fileType: "application/pdf",
      url: "/documents/certification-iso.pdf"
    },
    {
      id: 3,
      name: "Plaquette commerciale",
      description: "Présentation des produits et services",
      dateAdded: "2024-04-05",
      fileSize: "3.5 MB",
      fileType: "application/pdf",
      url: "/documents/plaquette-commerciale.pdf"
    }
  ])

  // État pour le document sélectionné (pour l'affichage)
  const [selectedDocument, setSelectedDocument] = useState<any>(null)

  // État pour le nouveau document
  const [newDocument, setNewDocument] = useState({
    name: "",
    description: "",
    file: null as File | null
  })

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

  const handleSave = () => {
    setIsEditing(false)
    // Ici on sauvegarderait les données
    console.log("Données sauvegardées:", companyData)
  }

  const handleCancel = () => {
    setIsEditing(false)
    // Ici on restaurerait les données originales
  }

  const handleEditCatalogItem = (item: any) => {
    setEditingCatalogItem(item)
    setIsEditingCatalog(true)
  }

  const handleSaveCatalogItem = () => {
    if (editingCatalogItem) {
      setCatalog(catalog.map(item => 
        item.id === editingCatalogItem.id ? editingCatalogItem : item
      ))
    }
    setIsEditingCatalog(false)
    setEditingCatalogItem(null)
  }

  const handleAddCatalogItem = () => {
    if (newCatalogItem.name && newCatalogItem.category && newCatalogItem.price) {
      const newItem = {
        id: Date.now(),
        ...newCatalogItem
      }
      setCatalog([...catalog, newItem])
      setNewCatalogItem({
        name: "",
        category: "",
        price: "",
        description: "",
      })
    }
  }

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
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Données de l'Entreprise</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez les informations et le catalogue de votre entreprise</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto">
            <TabsTrigger value="general" className="text-xs sm:text-sm py-2 px-3">Informations Générales</TabsTrigger>
            <TabsTrigger value="catalog" className="text-xs sm:text-sm py-2 px-3">Catalogue de Services</TabsTrigger>
            <TabsTrigger value="documents" className="text-xs sm:text-sm py-2 px-3">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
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
                      src={companyData.logo || "/placeholder.svg"}
                      alt="Logo entreprise"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover border"
                    />
                    {isEditing && (
                      <Button variant="outline" size="sm" className="flex items-center space-x-2">
                        <Upload className="w-4 h-4" />
                        <span className="text-xs sm:text-sm">Changer le logo</span>
                      </Button>
                    )}
                  </div>

                  {/* Basic Info */}
                  <div className="lg:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l'entreprise</label>
                        {isEditing ? (
                          <Input
                            value={companyData.name}
                            onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                          />
                        ) : (
                          <p className="text-gray-900 font-semibold text-sm sm:text-base">{companyData.name}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Secteur d'activité</label>
                        {isEditing ? (
                          <Input
                            value={companyData.industry}
                            onChange={(e) => setCompanyData({ ...companyData, industry: e.target.value })}
                          />
                        ) : (
                          <Badge variant="secondary" className="text-xs sm:text-sm">{companyData.industry}</Badge>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      {isEditing ? (
                        <Textarea
                          value={companyData.description}
                          onChange={(e) => setCompanyData({ ...companyData, description: e.target.value })}
                          rows={3}
                        />
                      ) : (
                        <p className="text-gray-600 text-sm sm:text-base">{companyData.description}</p>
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
                          value={companyData.website}
                          onChange={(e) => setCompanyData({ ...companyData, website: e.target.value })}
                        />
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Globe className="w-4 h-4 text-gray-400" />
                          <a href={companyData.website} className="text-[#2a5c8c] hover:underline text-sm sm:text-base">
                            {companyData.website}
                          </a>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      {isEditing ? (
                        <Input
                          value={companyData.email}
                          onChange={(e) => setCompanyData({ ...companyData, email: e.target.value })}
                        />
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-sm sm:text-base">{companyData.email}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                      {isEditing ? (
                        <Input
                          value={companyData.phone}
                          onChange={(e) => setCompanyData({ ...companyData, phone: e.target.value })}
                        />
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span className="text-sm sm:text-base">{companyData.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                    {isEditing ? (
                      <Textarea
                        value={companyData.address}
                        onChange={(e) => setCompanyData({ ...companyData, address: e.target.value })}
                        rows={4}
                      />
                    ) : (
                      <div className="flex items-start space-x-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                        <span className="text-gray-600 text-sm sm:text-base">{companyData.address}</span>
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
                        value={companyData.employees}
                        onChange={(e) => setCompanyData({ ...companyData, employees: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-900 font-semibold text-sm sm:text-base">{companyData.employees}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Année de création</label>
                    {isEditing ? (
                      <Input
                        value={companyData.founded}
                        onChange={(e) => setCompanyData({ ...companyData, founded: e.target.value })}
                      />
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-sm sm:text-base">{companyData.founded}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Chiffre d'affaires</label>
                    {isEditing ? (
                      <Input
                        value={companyData.revenue}
                        onChange={(e) => setCompanyData({ ...companyData, revenue: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-900 font-semibold text-sm sm:text-base">{companyData.revenue}</p>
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
                  {catalog.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <h3 className="font-semibold text-gray-900 text-base sm:text-lg">{item.name}</h3>
                            <Badge variant="secondary" className="w-fit text-xs sm:text-sm">
                              {item.category}
                            </Badge>
                            <span className="text-[#2a5c8c] font-semibold text-sm sm:text-base">{item.price}</span>
                          </div>
                          <p className="text-gray-600 text-sm sm:text-base">{item.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEditCatalogItem(item)}
                            className="text-xs sm:text-sm"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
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
                    }}
                  >
                    Annuler
                  </Button>
                  <Button
                    className="bg-[#2a5c8c]"
                    onClick={editingCatalogItem ? handleSaveCatalogItem : handleAddCatalogItem}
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
                    onClick={() => setSelectedDocument(null)}
                  >
                    Ajouter un Document
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {selectedDocument ? (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">{selectedDocument.name}</h3>
                    <p className="text-gray-600 text-sm sm:text-base">{selectedDocument.description}</p>
                    <p className="text-sm text-gray-400">Ajouté le {selectedDocument.dateAdded}</p>
                    <p className="text-sm text-gray-400">Taille du fichier: {selectedDocument.fileSize}</p>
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
                    {documents.map((doc) => (
                      <div 
                        key={doc.id} 
                        className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer" 
                        onClick={() => handleDocumentSelect(doc)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 text-base sm:text-lg">{doc.name}</h3>
                            <p className="text-gray-600 text-sm sm:text-base">{doc.description}</p>
                            <p className="text-sm text-gray-400">Ajouté le {doc.dateAdded}</p>
                          </div>
                        </div>
                      </div>
                    ))}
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
    </DashboardLayout>
  )
}
