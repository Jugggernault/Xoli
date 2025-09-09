"use client"

import React, { useState, useRef, useCallback } from 'react'
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Plus,
  Save,
  Play,
  MessageSquare,
  List,
  MousePointer,
  Type,
  Image,
  Download,
  Upload,
  Home,
  Trash2,
  Copy
} from "lucide-react"
import { Screen, FlowSettings, FlowComponent } from './types'
import { THEMES, SCREEN_TYPES } from './constants'
import { FLOW_TEMPLATES } from './templates'

export default function ChatbotFlowsPage() {
  const [screens, setScreens] = useState<Screen[]>([])
  const [selectedScreenId, setSelectedScreenId] = useState<string | null>(null)
  const [flowSettings, setFlowSettings] = useState<FlowSettings>({
    name: 'Mon Flow WhatsApp',
    description: 'Description du flow',
    theme: 'green',
    language: 'fr'
  })
  const [showPreview, setShowPreview] = useState(false)
  const [newScreenDialog, setNewScreenDialog] = useState(false)
  const [newScreenType, setNewScreenType] = useState<'message' | 'list' | 'button' | 'input' | 'media'>('message')

  const canvasRef = useRef<HTMLDivElement>(null)
  const selectedScreen = screens.find(s => s.id === selectedScreenId)
  const currentTheme = THEMES[flowSettings.theme]

  const addScreen = useCallback(() => {
    const newScreen: Screen = {
      id: `screen-${Date.now()}`,
      type: newScreenType,
      title: `Nouvel Écran ${newScreenType}`,
      body: 'Contenu du message...',
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      components: [
        {
          id: `comp-${Date.now()}`,
          type: 'text',
          text: 'Bonjour ! Comment puis-je vous aider ?'
        }
      ],
      actions: []
    }
    setScreens(prev => [...prev, newScreen])
    setSelectedScreenId(newScreen.id)
    setNewScreenDialog(false)
  }, [newScreenType])

  const deleteScreen = useCallback((screenId: string) => {
    setScreens(prev => prev.filter(s => s.id !== screenId))
    if (selectedScreenId === screenId) {
      setSelectedScreenId(null)
    }
  }, [selectedScreenId])

  const updateScreen = useCallback((screenId: string, updates: Partial<Screen>) => {
    setScreens(prev => prev.map(s => s.id === screenId ? { ...s, ...updates } : s))
  }, [])

  const loadTemplate = useCallback((templateId: string) => {
    const template = FLOW_TEMPLATES.find(t => t.id === templateId)
    if (template) {
      setScreens(template.screens)
      setSelectedScreenId(null)
    }
  }, [])

  return (
    <DashboardLayout>
      <div className="h-screen flex flex-col">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500 p-4">
          <Home className="h-4 w-4" />
          <span>/</span>
          <span>Dashboard</span>
          <span>/</span>
          <span className="text-gray-900 font-medium">Flux de Chatbot</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 px-4 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Flux de Chatbot</h1>
            <p className="text-gray-600">Créez et gérez vos flux de conversation WhatsApp</p>
          </div>
          <div className="flex items-center space-x-2">
            <Select value="" onValueChange={loadTemplate}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Charger un template" />
              </SelectTrigger>
              <SelectContent>
                {FLOW_TEMPLATES.map(template => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Exporter</span>
            </Button>
            <Button variant="outline" className="flex items-center space-x-2">
              <Upload className="h-4 w-4" />
              <span>Importer</span>
            </Button>
            <Button 
              className="bg-[#25D366] hover:bg-[#128C7E] flex items-center space-x-2"
              onClick={() => setShowPreview(!showPreview)}
            >
              <Play className="h-4 w-4" />
              <span>Prévisualiser</span>
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-80 bg-gray-50 border-r flex flex-col">
            <div className="p-4 border-b">
              <Dialog open={newScreenDialog} onOpenChange={setNewScreenDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-[#2a5c8c] hover:bg-[#1e4a6b]">
                    <Plus className="h-4 w-4 mr-2" />
                    Nouvel Écran
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Créer un Nouvel Écran</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Type d'écran</Label>
                      <Select value={newScreenType} onValueChange={(value: any) => setNewScreenType(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SCREEN_TYPES.map(type => (
                            <SelectItem key={type.type} value={type.type}>
                              {type.label} - {type.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setNewScreenDialog(false)}>
                      Annuler
                    </Button>
                    <Button onClick={addScreen}>
                      Créer
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Screens List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              <h3 className="font-medium text-gray-900 mb-2">Écrans ({screens.length})</h3>
              {screens.map(screen => (
                <Card 
                  key={screen.id} 
                  className={`cursor-pointer transition-colors ${
                    selectedScreenId === screen.id ? 'border-[#2a5c8c] bg-blue-50' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedScreenId(screen.id)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {screen.type === 'message' && <MessageSquare className="h-4 w-4 text-blue-500" />}
                        {screen.type === 'button' && <MousePointer className="h-4 w-4 text-green-500" />}
                        {screen.type === 'list' && <List className="h-4 w-4 text-purple-500" />}
                        {screen.type === 'input' && <Type className="h-4 w-4 text-orange-500" />}
                        {screen.type === 'media' && <Image className="h-4 w-4 text-pink-500" />}
                        <div>
                          <div className="font-medium text-sm">{screen.title}</div>
                          <div className="text-xs text-gray-500 capitalize">{screen.type}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation()
                            // Duplicate logic here
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteScreen(screen.id)
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Settings */}
            <div className="p-4 border-t space-y-4">
              <h3 className="font-medium text-gray-900">Paramètres du Flow</h3>
              <div className="space-y-2">
                <Label>Nom du Flow</Label>
                <Input 
                  value={flowSettings.name}
                  onChange={(e) => setFlowSettings(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Thème</Label>
                <Select 
                  value={flowSettings.theme} 
                  onValueChange={(value) => setFlowSettings(prev => ({ ...prev, theme: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="green">Vert WhatsApp</SelectItem>
                    <SelectItem value="blue">Bleu</SelectItem>
                    <SelectItem value="purple">Violet</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1 flex">
            <div className="flex-1 relative overflow-hidden">
              <div 
                ref={canvasRef}
                className="w-full h-full bg-gray-100 relative overflow-auto"
                style={{ 
                  backgroundImage: 'radial-gradient(circle, #ccc 1px, transparent 1px)',
                  backgroundSize: '20px 20px'
                }}
              >
                {screens.map(screen => (
                  <div
                    key={screen.id}
                    className={`absolute bg-white rounded-lg shadow-lg border-2 p-4 min-w-48 cursor-pointer transition-all ${
                      selectedScreenId === screen.id ? 'border-[#2a5c8c] ring-2 ring-[#2a5c8c]/20' : 'border-gray-200 hover:border-gray-300'
                    }`}
                    style={{
                      left: screen.position.x,
                      top: screen.position.y,
                    }}
                    onClick={() => setSelectedScreenId(screen.id)}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      {screen.type === 'message' && <MessageSquare className="h-4 w-4 text-blue-500" />}
                      {screen.type === 'button' && <MousePointer className="h-4 w-4 text-green-500" />}
                      {screen.type === 'list' && <List className="h-4 w-4 text-purple-500" />}
                      {screen.type === 'input' && <Type className="h-4 w-4 text-orange-500" />}
                      {screen.type === 'media' && <Image className="h-4 w-4 text-pink-500" />}
                      <span className="font-medium text-sm">{screen.title}</span>
                    </div>
                    <div className="text-xs text-gray-600 mb-2">{screen.body}</div>
                    <div className="space-y-1">
                      {screen.components.map(component => (
                        <div key={component.id} className="text-xs p-2 bg-gray-50 rounded">
                          {component.type === 'text' && component.text}
                          {component.type === 'button' && `${component.buttons?.length || 0} boutons`}
                          {component.type === 'list' && `${component.listItems?.length || 0} éléments`}
                          {component.type === 'input' && `Saisie ${component.input?.type || 'text'}`}
                          {component.type === 'media' && `Média ${component.media?.type || 'image'}`}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Properties Panel */}
            {selectedScreen && (
              <div className="w-80 bg-white border-l p-4 overflow-y-auto">
                <h3 className="font-medium text-gray-900 mb-4">Propriétés de l'Écran</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Titre</Label>
                    <Input 
                      value={selectedScreen.title}
                      onChange={(e) => updateScreen(selectedScreen.id, { title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Contenu</Label>
                    <Textarea 
                      value={selectedScreen.body || ''}
                      onChange={(e) => updateScreen(selectedScreen.id, { body: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select 
                      value={selectedScreen.type}
                      onValueChange={(value: any) => updateScreen(selectedScreen.id, { type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SCREEN_TYPES.map(type => (
                          <SelectItem key={type.type} value={type.type}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="pt-4 border-t">
                    <h4 className="font-medium text-gray-900 mb-2">Composants</h4>
                    <div className="space-y-2">
                      {selectedScreen.components.map(component => (
                        <Card key={component.id}>
                          <CardContent className="p-3">
                            <div className="text-sm font-medium capitalize">{component.type}</div>
                            {component.type === 'text' && (
                              <Input 
                                value={component.text || ''}
                                onChange={(e) => {
                                  const updatedComponents = selectedScreen.components.map(c => 
                                    c.id === component.id ? { ...c, text: e.target.value } : c
                                  )
                                  updateScreen(selectedScreen.id, { components: updatedComponents })
                                }}
                                className="mt-2"
                                placeholder="Texte du message"
                              />
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* WhatsApp Preview */}
        {showPreview && (
          <div className="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl border-l z-50">
            <div className="h-full flex flex-col">
              <div className="p-4 border-b bg-[#25D366] text-white">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Aperçu WhatsApp</h3>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setShowPreview(false)}
                    className="text-white hover:bg-white/20"
                  >
                    ×
                  </Button>
                </div>
              </div>
              <div 
                className="flex-1 p-4 overflow-y-auto"
                style={{ backgroundColor: currentTheme.background }}
              >
                {screens.map(screen => (
                  <div key={screen.id} className="mb-4">
                    <div 
                      className="inline-block max-w-xs p-3 rounded-lg shadow"
                      style={{ 
                        backgroundColor: currentTheme.messageBackground,
                        color: currentTheme.messageText 
                      }}
                    >
                      <div className="font-medium text-sm mb-1">{screen.title}</div>
                      <div className="text-sm">{screen.body}</div>
                      {screen.components.map(component => (
                        <div key={component.id} className="mt-2">
                          {component.type === 'text' && (
                            <div className="text-sm">{component.text}</div>
                          )}
                          {component.type === 'button' && component.buttons && (
                            <div className="space-y-1 mt-2">
                              {component.buttons.map(button => (
                                <button 
                                  key={button.id}
                                  className="block w-full p-2 text-left border rounded hover:bg-gray-50 text-sm"
                                >
                                  {button.text}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                      <div 
                        className="text-xs text-right mt-2"
                        style={{ color: currentTheme.timestamp }}
                      >
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
