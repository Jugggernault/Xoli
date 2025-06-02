"use client"

import { useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Building2, MapPin, Phone, Mail, Globe, Users, Calendar, Upload, Edit, Save, X } from "lucide-react"

export default function CompanyPage() {
  const [isEditing, setIsEditing] = useState(false)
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

  const handleSave = () => {
    setIsEditing(false)
    // Ici on sauvegarderait les données
    console.log("Données sauvegardées:", companyData)
  }

  const handleCancel = () => {
    setIsEditing(false)
    // Ici on restaurerait les données originales
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Données de l'Entreprise</h1>
            <p className="text-gray-600">Gérez les informations et le catalogue de votre entreprise</p>
          </div>
          <div className="flex items-center space-x-2">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={handleCancel} className="flex items-center space-x-2">
                  <X className="w-4 h-4" />
                  <span>Annuler</span>
                </Button>
                <Button onClick={handleSave} className="bg-[#2a5c8c] flex items-center space-x-2">
                  <Save className="w-4 h-4" />
                  <span>Sauvegarder</span>
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)} className="bg-[#2a5c8c] flex items-center space-x-2">
                <Edit className="w-4 h-4" />
                <span>Modifier</span>
              </Button>
            )}
          </div>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="general">Informations Générales</TabsTrigger>
            <TabsTrigger value="catalog">Catalogue de Services</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            {/* Company Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="w-5 h-5" />
                  <span>Aperçu de l'Entreprise</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  {/* Logo */}
                  <div className="flex flex-col items-center space-y-4">
                    <img
                      src={companyData.logo || "/placeholder.svg"}
                      alt="Logo entreprise"
                      className="w-20 h-20 rounded-lg object-cover border"
                    />
                    {isEditing && (
                      <Button variant="outline" size="sm" className="flex items-center space-x-2">
                        <Upload className="w-4 h-4" />
                        <span>Changer le logo</span>
                      </Button>
                    )}
                  </div>

                  {/* Basic Info */}
                  <div className="md:col-span-2 space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nom de l'entreprise</label>
                        {isEditing ? (
                          <Input
                            value={companyData.name}
                            onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                          />
                        ) : (
                          <p className="text-gray-900 font-semibold">{companyData.name}</p>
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
                          <Badge variant="secondary">{companyData.industry}</Badge>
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
                        <p className="text-gray-600">{companyData.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="w-5 h-5" />
                  <span>Informations de Contact</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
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
                          <a href={companyData.website} className="text-[#2a5c8c] hover:underline">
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
                          <span>{companyData.email}</span>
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
                          <span>{companyData.phone}</span>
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
                        <span className="text-gray-600">{companyData.address}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Company Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>Statistiques de l'Entreprise</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nombre d'employés</label>
                    {isEditing ? (
                      <Input
                        value={companyData.employees}
                        onChange={(e) => setCompanyData({ ...companyData, employees: e.target.value })}
                      />
                    ) : (
                      <p className="text-gray-900 font-semibold">{companyData.employees}</p>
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
                        <span>{companyData.founded}</span>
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
                      <p className="text-gray-900 font-semibold">{companyData.revenue}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="catalog" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Catalogue de Services</CardTitle>
                    <CardDescription>Gérez vos produits et services</CardDescription>
                  </div>
                  <Button className="bg-[#2a5c8c]">Ajouter un Service</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {catalog.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-gray-900">{item.name}</h3>
                            <Badge variant="outline">{item.category}</Badge>
                            <span className="text-[#2a5c8c] font-semibold">{item.price}</span>
                          </div>
                          <p className="text-gray-600">{item.description}</p>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Documents de l'Entreprise</CardTitle>
                    <CardDescription>Gérez vos documents officiels et certificats</CardDescription>
                  </div>
                  <Button className="bg-[#2a5c8c]">Télécharger un Document</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Aucun document téléchargé</p>
                  <p className="text-sm text-gray-400">Téléchargez vos documents officiels, certificats, etc.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
