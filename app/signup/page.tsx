'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check, ChevronLeft, ChevronRight, Building2, User, Briefcase, Globe, Mail, Lock, UserCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function SignupPage() {
  const [step, setStep] = useState(1)
  const [accountType, setAccountType] = useState<'personal' | 'organization' | null>(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    orgName: '',
    orgWebsite: '',
    orgSize: '',
  })

  const totalSteps = 3

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1)
  }

  const prevStep = () => {
    if (step > 1) setStep(step - 1)
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 md:p-8 relative">
      {/* Header / Logo */}
      <div className="absolute top-4 left-4 md:top-8 md:left-8">
        <Link href="/" className="text-2xl font-bold text-primary">Xoli</Link>
      </div>

      <div className="w-full max-w-2xl">
        {/* Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            {/* Background Line */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-0.5 bg-border" style={{ zIndex: 0 }} />
            
            {/* Progress Line */}
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 bg-primary transition-all duration-500 ease-in-out"
              style={{ 
                width: `${((step - 1) / (totalSteps - 1)) * 100}%`,
                zIndex: 0
              }}
            />

            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-col items-center gap-2 bg-background px-2 relative z-10">
                <div 
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300
                    ${s < step 
                      ? 'bg-primary border-primary text-primary-foreground' 
                      : s === step 
                        ? 'bg-card border-primary text-foreground' 
                        : 'bg-card border-border text-muted-foreground'
                    }
                  `}
                >
                  {s < step ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <span className="text-sm font-medium">{s}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs font-medium text-muted-foreground px-1">
            <span>Type de compte</span>
            <span>Informations</span>
            <span>Détails</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-card rounded-2xl shadow-lg border border-border overflow-hidden min-h-[400px] flex flex-col">
          <div className="p-8 flex-1">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full flex flex-col"
                >
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold mb-2">Bienvenue sur Xoli</h2>
                    <p className="text-muted-foreground">Choisissez le type de compte que vous souhaitez créer.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 items-center">
                    <button
                      onClick={() => setAccountType('personal')}
                      className={`
                        p-6 rounded-xl border-2 text-left transition-all duration-200 hover:border-primary/60 flex flex-col gap-4 h-full bg-background
                        ${accountType === 'personal' ? 'border-primary bg-primary/10' : 'border-border'}
                      `}
                    >
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                        <User className="w-6 h-6 text-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Personnel</h3>
                        <p className="text-sm text-muted-foreground mt-1">Pour les freelances et les particuliers.</p>
                      </div>
                    </button>

                    <button
                      onClick={() => setAccountType('organization')}
                      className={`
                        p-6 rounded-xl border-2 text-left transition-all duration-200 hover:border-primary/60 flex flex-col gap-4 h-full bg-background
                        ${accountType === 'organization' ? 'border-primary bg-primary/10' : 'border-border'}
                      `}
                    >
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-foreground" />
                      </div>
                      <div>
                        <h3 className="font-semibold">Organisation</h3>
                        <p className="text-sm text-muted-foreground mt-1">Pour les entreprises et les équipes.</p>
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold mb-2">Vos informations</h2>
                    <p className="text-muted-foreground">Commençons par les bases.</p>
                  </div>

                  <div className="space-y-4 max-w-md mx-auto">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Prénom</label>
                        <div className="relative">
                          <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                          <input 
                            type="text" 
                            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-colors bg-background"
                            placeholder="Jean"
                            value={formData.firstName}
                            onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Nom</label>
                        <input 
                          type="text" 
                          className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-colors bg-background"
                          placeholder="Dupont"
                          value={formData.lastName}
                          onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input 
                          type="email" 
                          className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-colors bg-background"
                          placeholder="jean@exemple.com"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Mot de passe</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input 
                          type="password" 
                          className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-colors bg-background"
                          placeholder="••••••••"
                          value={formData.password}
                          onChange={(e) => setFormData({...formData, password: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold mb-2">
                      {accountType === 'organization' ? 'Détails de l\'organisation' : 'Dernière étape'}
                    </h2>
                    <p className="text-muted-foreground">
                      {accountType === 'organization' 
                        ? 'Dites-nous en plus sur votre entreprise.' 
                        : 'Vérifiez vos informations avant de commencer.'}
                    </p>
                  </div>

                  <div className="max-w-md mx-auto">
                    {accountType === 'organization' ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Nom de l'entreprise</label>
                          <div className="relative">
                            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <input 
                              type="text" 
                              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-colors bg-background"
                              placeholder="Acme Inc."
                              value={formData.orgName}
                              onChange={(e) => setFormData({...formData, orgName: e.target.value})}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Site Web (Optionnel)</label>
                          <div className="relative">
                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <input 
                              type="url" 
                              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-colors bg-background"
                              placeholder="https://acme.com"
                              value={formData.orgWebsite}
                              onChange={(e) => setFormData({...formData, orgWebsite: e.target.value})}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Taille de l'entreprise</label>
                          <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <select 
                              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-colors appearance-none bg-background"
                              value={formData.orgSize}
                              onChange={(e) => setFormData({...formData, orgSize: e.target.value})}
                            >
                              <option value="">Sélectionner une taille</option>
                              <option value="1-10">1-10 employés</option>
                              <option value="11-50">11-50 employés</option>
                              <option value="51-200">51-200 employés</option>
                              <option value="201+">201+ employés</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-muted rounded-xl p-6 border border-border">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center">
                            <User className="w-6 h-6 text-foreground" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{formData.firstName} {formData.lastName}</h3>
                            <p className="text-sm text-muted-foreground">{formData.email}</p>
                          </div>
                        </div>
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <p>Type de compte : <span className="font-medium text-foreground">Personnel</span></p>
                          <p>En cliquant sur "Créer mon compte", vous acceptez nos conditions d'utilisation et notre politique de confidentialité.</p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer / Navigation */}
          <div className="p-6 border-t border-border bg-muted/40 flex justify-between items-center">
            <Button
              variant="ghost"
              onClick={prevStep}
              disabled={step === 1}
              className={`${step === 1 ? 'invisible' : ''} hover:bg-muted`}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Précédent
            </Button>

            <Button
              onClick={nextStep}
              disabled={step === 1 && !accountType}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
            >
              {step === totalSteps ? 'Créer mon compte' : 'Suivant'}
              {step !== totalSteps && <ChevronRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
