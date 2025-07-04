"use client"

import { useState, useCallback } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  Connection,
  addEdge,
  useNodesState,
  useEdgesState,
  Panel,
} from "reactflow"
import "reactflow/dist/style.css"
import { Button } from "@/components/ui/button"
import { Card, Title, Text } from "@tremor/react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Plus,
  Save,
  Play,
  MessageSquare,
  GitBranch,
  Settings,
  Trash2,
  Copy,
  Download,
  Upload,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

const initialNodes: Node[] = [
  {
    id: "1",
    type: "input",
    data: { label: "Début" },
    position: { x: 250, y: 0 },
  },
  {
    id: "2",
    data: { label: "Message de Bienvenue" },
    position: { x: 250, y: 100 },
  },
  {
    id: "3",
    data: { label: "Menu Principal" },
    position: { x: 250, y: 200 },
  },
]

const initialEdges: Edge[] = [
  { id: "e1-2", source: "1", target: "2" },
  { id: "e2-3", source: "2", target: "3" },
]

const nodeTypes = {
  message: ({ data }: { data: any }) => (
    <div className="px-4 py-2 shadow-md rounded-md bg-white border-2 border-[#2a5c8c]">
      <div className="flex items-center">
        <MessageSquare className="h-4 w-4 mr-2 text-[#2a5c8c]" />
        <div className="font-bold">{data.label}</div>
      </div>
      <div className="text-sm text-gray-500 mt-1">{data.message}</div>
    </div>
  ),
  condition: ({ data }: { data: any }) => (
    <div className="px-4 py-2 shadow-md rounded-md bg-white border-2 border-purple-500">
      <div className="flex items-center">
        <GitBranch className="h-4 w-4 mr-2 text-purple-500" />
        <div className="font-bold">{data.label}</div>
      </div>
      <div className="text-sm text-gray-500 mt-1">{data.condition}</div>
    </div>
  ),
}

export default function ChatbotFlowsPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [isNewFlowDialogOpen, setIsNewFlowDialogOpen] = useState(false)
  const [newFlowName, setNewFlowName] = useState("")
  const [newFlowDescription, setNewFlowDescription] = useState("")
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds: Edge[]) => addEdge(params, eds)),
    [setEdges]
  )

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node)
  }, [])

  const addNewNode = (type: "message" | "condition") => {
    const newNode: Node = {
      id: `${type}-${nodes.length + 1}`,
      type,
      position: { x: 250, y: 250 },
      data: {
        label: type === "message" ? "Nouveau Message" : "Nouvelle Condition",
        message: type === "message" ? "Entrez votre message ici..." : "",
        condition: type === "condition" ? "Entrez votre condition ici..." : "",
      },
    }
    setNodes((nds: Node[]) => [...nds, newNode])
  }

  const updateNodeData = (nodeId: string, newData: any) => {
    setNodes((nds: Node[]) =>
      nds.map((node: Node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...newData } } : node
      )
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Flux de Chatbot</h1>
            <p className="text-gray-600">Créez et gérez vos flux de conversation automatisés</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Exporter</span>
            </Button>
            <Button variant="outline" className="flex items-center space-x-2">
              <Upload className="h-4 w-4" />
              <span>Importer</span>
            </Button>
            <Dialog open={isNewFlowDialogOpen} onOpenChange={setIsNewFlowDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#2a5c8c] flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Nouveau Flux</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Créer un Nouveau Flux</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom du Flux</Label>
                    <Input
                      id="name"
                      value={newFlowName}
                      onChange={(e) => setNewFlowName(e.target.value)}
                      placeholder="Entrez le nom du flux"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newFlowDescription}
                      onChange={(e) => setNewFlowDescription(e.target.value)}
                      placeholder="Décrivez le but de ce flux"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsNewFlowDialogOpen(false)}
                  >
                    Annuler
                  </Button>
                  <Button
                    className="bg-[#2a5c8c]"
                    onClick={() => {
                      // Handle new flow creation
                      setIsNewFlowDialogOpen(false)
                    }}
                  >
                    Créer
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Flow Editor */}
        <div className="relative flex h-[calc(100vh-12rem)]">
          {/* Sidebar */}
          <div
            className={`relative bg-white border-r transition-all duration-300 ${
              isSidebarCollapsed ? "w-12" : "w-80"
            }`}
          >
            <Button
              variant="ghost"
              size="icon"
              className="absolute -right-3 top-4 z-10 bg-white border rounded-full shadow-sm"
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>

            <div className={`h-full p-4 ${isSidebarCollapsed ? "hidden" : "block"}`}>
              <Tabs defaultValue="actions" className="h-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="actions">Actions</TabsTrigger>
                  <TabsTrigger value="properties">Propriétés</TabsTrigger>
                </TabsList>

                <TabsContent value="actions" className="mt-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <Title>Actions</Title>
                    <Button variant="outline" size="sm" className="flex items-center space-x-1">
                      <Save className="h-4 w-4" />
                      <span>Sauvegarder</span>
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => addNewNode("message")}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Ajouter un Message
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => addNewNode("condition")}
                    >
                      <GitBranch className="h-4 w-4 mr-2" />
                      Ajouter une Condition
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <Play className="h-4 w-4 mr-2" />
                      Tester le Flux
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="properties" className="mt-4">
                  {selectedNode ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Title>Propriétés</Title>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => {
                            setNodes((nds: Node[]) => nds.filter((n: Node) => n.id !== selectedNode.id))
                            setSelectedNode(null)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="space-y-2">
                        <Label>Type</Label>
                        <div className="flex items-center space-x-2">
                          {selectedNode.type === "message" ? (
                            <MessageSquare className="h-4 w-4 text-[#2a5c8c]" />
                          ) : (
                            <GitBranch className="h-4 w-4 text-purple-500" />
                          )}
                          <span className="capitalize">{selectedNode.type}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Label</Label>
                        <Input
                          value={selectedNode.data.label}
                          onChange={(e) =>
                            updateNodeData(selectedNode.id, { label: e.target.value })
                          }
                        />
                      </div>
                      {selectedNode.type === "message" ? (
                        <div className="space-y-2">
                          <Label>Message</Label>
                          <Textarea
                            value={selectedNode.data.message}
                            onChange={(e) =>
                              updateNodeData(selectedNode.id, { message: e.target.value })
                            }
                            rows={4}
                          />
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Label>Condition</Label>
                          <Textarea
                            value={selectedNode.data.condition}
                            onChange={(e) =>
                              updateNodeData(selectedNode.id, { condition: e.target.value })
                            }
                            rows={4}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      Sélectionnez un nœud pour voir ses propriétés
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Flow Canvas */}
          <div className="flex-1 relative">
            <div className="absolute top-4 right-4 z-10 flex space-x-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsFullscreen(!isFullscreen)}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className={`h-full ${isFullscreen ? "fixed inset-0 z-50 bg-white" : ""}`}>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeClick={onNodeClick}
                nodeTypes={nodeTypes}
                fitView
                className="bg-gray-50"
              >
                <Background />
                <Controls />
                <Panel position="top-left" className="bg-white p-2 rounded-lg shadow-sm">
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => addNewNode("message")}>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Message
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => addNewNode("condition")}>
                      <GitBranch className="h-4 w-4 mr-2" />
                      Condition
                    </Button>
                  </div>
                </Panel>
              </ReactFlow>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
} 