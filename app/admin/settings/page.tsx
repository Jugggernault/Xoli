"use client"

import { useState } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Globe, Shield, Bell, Database, Key, AlertTriangle, Save, RefreshCw } from "lucide-react"

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    // General Settings
    platformName: "XOLI",
    platformDescription: "Plateforme d'automatisation WhatsApp pour entreprises",
    supportEmail: "support@xoli.com",
    maxUsersPerCompany: 50,
    defaultTrialDays: 14,

    // Security Settings
    enforceSSL: true,
    requireTwoFactor: false,
    sessionTimeout: 24,
    passwordMinLength: 8,

    // Notifications
    emailNotifications: true,
    systemAlerts: true,
    maintenanceMode: false,

    // API Settings
    rateLimitPerMinute: 1000,
    webhookTimeout: 30,
    apiVersioning: true,
  })

  const handleSave = () => {
    console.log("Saving settings:", settings)
    // Ici on sauvegarderait les paramètres
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Paramètres Globaux</h1>
            <p className="text-gray-600">Configurez les paramètres système de la plateforme XOLI</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Réinitialiser
            </Button>
            <Button onClick={handleSave} className="bg-[#2a5c8c]">
              <Save className="w-4 h-4 mr-2" />
              Sauvegarder
            </Button>
          </div>
        </div>

        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="general">Général</TabsTrigger>
            <TabsTrigger value="security">Sécurité</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="api">API</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="w-5 h-5" />
                  <span>Paramètres Généraux</span>
                </CardTitle>
                <CardDescription>Configuration de base de la plateforme</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom de la plateforme</label>
                    <Input
                      value={settings.platformName}
                      onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email de support</label>
                    <Input
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description de la plateforme</label>
                  <Textarea
                    value={settings.platformDescription}
                    onChange={(e) => setSettings({ ...settings, platformDescription: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Utilisateurs max par entreprise
                    </label>
                    <Input
                      type="number"
                      value={settings.maxUsersPerCompany}
                      onChange={(e) =>
                        setSettings({ ...settings, maxUsersPerCompany: Number.parseInt(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Durée d'essai par défaut (jours)
                    </label>
                    <Input
                      type="number"
                      value={settings.defaultTrialDays}
                      onChange={(e) => setSettings({ ...settings, defaultTrialDays: Number.parseInt(e.target.value) })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span>Paramètres de Sécurité</span>
                </CardTitle>
                <CardDescription>Configuration de la sécurité et de l'authentification</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Forcer HTTPS/SSL</h4>
                      <p className="text-sm text-gray-600">Rediriger automatiquement vers HTTPS</p>
                    </div>
                    <Switch
                      checked={settings.enforceSSL}
                      onCheckedChange={(checked) => setSettings({ ...settings, enforceSSL: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Authentification à deux facteurs</h4>
                      <p className="text-sm text-gray-600">Exiger 2FA pour tous les utilisateurs admin</p>
                    </div>
                    <Switch
                      checked={settings.requireTwoFactor}
                      onCheckedChange={(checked) => setSettings({ ...settings, requireTwoFactor: checked })}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Timeout de session (heures)</label>
                    <Input
                      type="number"
                      value={settings.sessionTimeout}
                      onChange={(e) => setSettings({ ...settings, sessionTimeout: Number.parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Longueur minimale du mot de passe
                    </label>
                    <Input
                      type="number"
                      value={settings.passwordMinLength}
                      onChange={(e) => setSettings({ ...settings, passwordMinLength: Number.parseInt(e.target.value) })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bell className="w-5 h-5" />
                  <span>Notifications Système</span>
                </CardTitle>
                <CardDescription>Configuration des alertes et notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Notifications par email</h4>
                      <p className="text-sm text-gray-600">Envoyer des alertes système par email</p>
                    </div>
                    <Switch
                      checked={settings.emailNotifications}
                      onCheckedChange={(checked) => setSettings({ ...settings, emailNotifications: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Alertes système</h4>
                      <p className="text-sm text-gray-600">Notifications pour les erreurs critiques</p>
                    </div>
                    <Switch
                      checked={settings.systemAlerts}
                      onCheckedChange={(checked) => setSettings({ ...settings, systemAlerts: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Mode maintenance</h4>
                      <p className="text-sm text-gray-600">Activer le mode maintenance pour la plateforme</p>
                    </div>
                    <Switch
                      checked={settings.maintenanceMode}
                      onCheckedChange={(checked) => setSettings({ ...settings, maintenanceMode: checked })}
                    />
                  </div>
                </div>

                {settings.maintenanceMode && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-600" />
                      <span className="font-medium text-yellow-800">Mode maintenance activé</span>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">
                      La plateforme est actuellement en mode maintenance. Les utilisateurs ne peuvent pas accéder aux
                      services.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="api" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Key className="w-5 h-5" />
                  <span>Configuration API</span>
                </CardTitle>
                <CardDescription>Paramètres des API et intégrations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Limite de requêtes par minute
                    </label>
                    <Input
                      type="number"
                      value={settings.rateLimitPerMinute}
                      onChange={(e) =>
                        setSettings({ ...settings, rateLimitPerMinute: Number.parseInt(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Timeout webhook (secondes)</label>
                    <Input
                      type="number"
                      value={settings.webhookTimeout}
                      onChange={(e) => setSettings({ ...settings, webhookTimeout: Number.parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Versioning API</h4>
                    <p className="text-sm text-gray-600">Activer le versioning automatique des API</p>
                  </div>
                  <Switch
                    checked={settings.apiVersioning}
                    onCheckedChange={(checked) => setSettings({ ...settings, apiVersioning: checked })}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Database className="w-5 h-5" />
                  <span>Maintenance Système</span>
                </CardTitle>
                <CardDescription>Outils de maintenance et de diagnostic</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-medium text-gray-900">Cache Système</h4>
                          <p className="text-sm text-gray-600">Vider le cache de l'application</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Vider le Cache
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-medium text-gray-900">Logs Système</h4>
                          <p className="text-sm text-gray-600">Télécharger les logs d'erreur</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Télécharger
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-medium text-gray-900">Base de Données</h4>
                          <p className="text-sm text-gray-600">Optimiser les performances DB</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Optimiser
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-medium text-gray-900">Sauvegarde</h4>
                          <p className="text-sm text-gray-600">Créer une sauvegarde complète</p>
                        </div>
                        <Button variant="outline" size="sm">
                          Sauvegarder
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <span className="font-medium text-red-800">Zone Dangereuse</span>
                  </div>
                  <p className="text-sm text-red-700 mb-4">
                    Ces actions sont irréversibles et peuvent affecter le fonctionnement de la plateforme.
                  </p>
                  <div className="space-y-2">
                    <Button variant="outline" className="text-red-600 border-red-300 hover:bg-red-50">
                      Réinitialiser tous les paramètres
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  )
}
