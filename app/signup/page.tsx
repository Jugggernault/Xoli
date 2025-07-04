"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { MessageCircle, ChevronRight, ChevronLeft, Upload, Check } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

const steps = [
  { id: 1, title: "Informations de l'Entreprise", description: "Parlez-nous de votre entreprise" },
  { id: 2, title: "Détails de l'Entreprise", description: "Téléchargez des documents et un catalogue" },
  { id: 3, title: "Configuration Terminée", description: "Votre compte est prêt !" },
]

type SignupStepsProps = {
  steps: { id: number; title: string; description: string }[];
  currentStep: number;
};

function SignupSteps({ steps, currentStep }: SignupStepsProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between" aria-label="Étapes d'inscription">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          return (
            <div key={step.id} className="flex items-center">
              <div
                className={[
                  "flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors",
                  isCompleted
                    ? "bg-[#2a5c8c] border-[#2a5c8c] text-white"
                    : isActive
                    ? "bg-white border-[#2a5c8c] text-[#2a5c8c]"
                    : "bg-gray-200 border-gray-200 text-gray-600"
                ].join(" ")}
                aria-current={isActive ? "step" : undefined}
                aria-label={step.title}
              >
                {isCompleted ? <Check className="w-5 h-5" /> : <span>{step.id}</span>}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={[
                    "max-w-[60px] w-full h-1 mx-4 transition-colors",
                    currentStep > step.id ? "bg-[#2a5c8c]" : "bg-gray-200"
                  ].join(" ")}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 text-center">
        <h2 className="text-xl font-semibold text-gray-900">{steps[currentStep - 1].title}</h2>
        <p className="text-gray-600">{steps[currentStep - 1].description}</p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    // Step 1
    companyName: "",
    sector: "",
    address: "",
    phone: "",
    email: "",
    password: "",
    // Step 2
    documents: null as File[] | null,
    serviceCatalog: "",
    integrations: [] as string[],
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1)
    } else {
      // Complete signup
      console.log("Signup complete:", formData)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData((prev) => ({
        ...prev,
        documents: Array.from(e.target.files!),
      }))
    }
  }

  const toggleIntegration = (integration: string) => {
    setFormData((prev) => ({
      ...prev,
      integrations: prev.integrations.includes(integration)
        ? prev.integrations.filter((i) => i !== integration)
        : [...prev.integrations, integration],
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
       <Header />
      <div className="container mt-10 mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Progress Steps */}
          <SignupSteps steps={steps} currentStep={currentStep} />

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <form onSubmit={handleSubmit}>
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-2">
                        Nom de l'entreprise *
                      </label>
                      <Input
                        id="companyName"
                        name="companyName"
                        type="text"
                        required
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Votre Entreprise Ltée."
                      />
                    </div>
                    <div>
                      <label htmlFor="sector" className="block text-sm font-medium text-gray-700 mb-2">
                        Secteur d'activité *
                      </label>
                      <select
                        id="sector"
                        name="sector"
                        required
                        value={formData.sector}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2a5c8c]"
                      >
                        <option value="">Sélectionner un secteur</option>
                        <option value="retail">Vente au détail</option>
                        <option value="healthcare">Soins de santé</option>
                        <option value="education">Éducation</option>
                        <option value="finance">Finance</option>
                        <option value="technology">Technologie</option>
                        <option value="other">Autre</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                      Adresse de l'entreprise *
                    </label>
                    <Textarea
                      id="address"
                      name="address"
                      required
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="123, rue des Affaires, Ville, Pays"
                      rows={3}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                        Numéro de téléphone *
                      </label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Adresse e-mail *
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="admin@votreentreprise.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                      Mot de passe *
                    </label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Créer un mot de passe fort"
                    />
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Télécharger les documents de l'entreprise
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 mb-2">
                        Téléchargez l'enregistrement de l'entreprise, les licences, etc.
                      </p>
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                        id="documents"
                        accept=".pdf,.doc,.docx,.jpg,.png"
                      />
                      <label htmlFor="documents">
                        <Button type="button" variant="outline" className="cursor-pointer">
                          Choisir des fichiers
                        </Button>
                      </label>
                      {formData.documents && (
                        <p className="text-sm text-gray-500 mt-2">
                          {formData.documents.length} fichier(s) sélectionné(s)
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="serviceCatalog" className="block text-sm font-medium text-gray-700 mb-2">
                      Catalogue de services
                    </label>
                    <Textarea
                      id="serviceCatalog"
                      name="serviceCatalog"
                      value={formData.serviceCatalog}
                      onChange={handleChange}
                      placeholder="Décrivez vos produits/services que le chatbot doit connaître..."
                      rows={4}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-4">Intégrations optionnelles</label>
                    <div className="grid md:grid-cols-2 gap-3">
                      {["Shopify", "WooCommerce", "Stripe", "PayPal", "Salesforce", "HubSpot"].map((integration) => (
                        <div
                          key={integration}
                          className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                            formData.integrations.includes(integration)
                              ? "border-[#2a5c8c] bg-[#2a5c8c]/5"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          onClick={() => toggleIntegration(integration)}
                        >
                          <div className="flex items-center space-x-2">
                            <div
                              className={`w-4 h-4 rounded border-2 ${
                                formData.integrations.includes(integration)
                                  ? "bg-[#2a5c8c] border-[#2a5c8c]"
                                  : "border-gray-300"
                              }`}
                            >
                              {formData.integrations.includes(integration) && <Check className="w-3 h-3 text-white" />}
                            </div>
                            <span className="text-sm font-medium">{integration}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="text-center space-y-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Bienvenue sur XOLI !</h3>
                    <p className="text-gray-600">
                      Votre compte a été créé avec succès. Vous pouvez maintenant commencer à automatiser vos
                      conversations WhatsApp.
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Et ensuite ?</h4>
                    <ul className="text-left space-y-2 text-gray-600">
                      <li className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span>Connectez votre compte WhatsApp Business</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span>Configurez votre premier flux de chatbot</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <Check className="w-4 h-4 text-green-600" />
                        <span>Importez vos contacts clients</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8">
                {currentStep > 1 && currentStep < 3 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCurrentStep(currentStep - 1)}
                    className="flex items-center space-x-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Précédent</span>
                  </Button>
                )}

                {currentStep < 3 ? (
                  <Button
                    type="submit"
                    className="bg-[#2a5c8c] hover:bg-[#2a5c8c]/90 text-white ml-auto flex items-center space-x-2"
                  >
                    <span>Continuer</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Link href="/dashboard" className="ml-auto">
                    <Button className="bg-[#2a5c8c] hover:bg-[#2a5c8c]/90 text-white">Aller au tableau de bord</Button>
                  </Link>
                )}
              </div>
            </form>
          </div>

          {currentStep === 1 && (
            <div className="text-center mt-6">
              <p className="text-gray-600">
                Vous avez déjà un compte ?{" "}
                <Link href="/login" className="text-[#2a5c8c] hover:underline font-medium">
                  Connectez-vous ici
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer/>
    </div>
  )
}
