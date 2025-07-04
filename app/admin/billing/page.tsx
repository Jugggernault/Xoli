"use client"

import { useState } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CreditCard,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  Search,
  Tag,
  FileText,
  Filter,
  Download,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  ExternalLink,
  AlertCircle,
  Save,
  X,
  ChevronRight,
  Home,
} from "lucide-react"
import Link from "next/link"

// Types
interface Plan {
  id: string
  name: string
  description: string
  price: number
  currency: string
  billingPeriod: "monthly" | "yearly"
  features: string[]
  isActive: boolean
  isPopular: boolean
  maxUsers?: number
  maxMessages?: number
}

interface PaymentMethod {
  id: string
  name: string
  isActive: boolean
  processorFee: string
  description?: string
}

interface Transaction {
  id: string
  companyId: string
  companyName: string
  amount: number
  currency: string
  date: string
  status: "completed" | "pending" | "failed" | "refunded"
  paymentMethod: string
  planId: string
  planName: string
  invoiceUrl: string
}

// Mock data for plans
const mockPlans: Plan[] = [
  {
    id: "plan_basic",
    name: "Basic",
    description: "Assistant WhatsApp disponible 24 h/24 avec réponses personnalisées",
    price: 50000,
    currency: "FCFA",
    billingPeriod: "monthly",
    features: [
      "Assistant WhatsApp disponible 24 h/24 avec réponses personnalisées",
      "Présentation de vos produits ou services directement dans la conversation",
      "Indication de la position géographique pour faciliter les livraisons",
      "Tableau de bord simple pour suivre le nombre de messages et vos dépenses"
    ],
    isActive: true,
    isPopular: false,
    maxUsers: 5,
    maxMessages: 5000
  },
  {
    id: "plan_plus",
    name: "Plus",
    description: "Pour des entreprises qui veulent plus d'interactivité et de contrôle",
    price: 150000,
    currency: "FCFA",
    billingPeriod: "monthly",
    features: [
      "Toutes les fonctionnalités du plan Basic",
      "Boutons et menus interactifs pour guider vos clients en un clic",
      "Organiseur de conversations adaptant le parcours client",
      "Alertes et rapports automatiques pour suivre l'activité"
    ],
    isActive: true,
    isPopular: true,
    maxUsers: 15,
    maxMessages: 15000
  },
  {
    id: "plan_enterprise",
    name: "Entreprise",
    description: "Personnalisation complète pour grandes organisations",
    price: 300000,
    currency: "FCFA",
    billingPeriod: "monthly",
    features: [
      "Toutes les fonctionnalités du plan Plus",
      "Intégration API complète avec vos systèmes existants",
      "Assistance dédiée 24/7 et gestionnaire de compte personnel",
      "Formation et onboarding pour toute votre équipe",
      "Messages et utilisateurs illimités"
    ],
    isActive: true,
    isPopular: false
  },
  {
    id: "plan_starter",
    name: "Starter",
    description: "Pour les petites entreprises qui démarrent",
    price: 25000,
    currency: "FCFA",
    billingPeriod: "monthly",
    features: [
      "Assistant WhatsApp basique",
      "Jusqu'à 1000 messages par mois",
      "1 utilisateur administrateur",
      "Support par email"
    ],
    isActive: false,
    isPopular: false,
    maxUsers: 1,
    maxMessages: 1000
  }
];

// Mock data for payment methods
const mockPaymentMethods: PaymentMethod[] = [
  {
    id: "pm_creditcard",
    name: "Carte de crédit",
    isActive: true,
    processorFee: "2.9% + 30 FCFA",
    description: "Visa, Mastercard, American Express"
  },
  {
    id: "pm_mobilemoney",
    name: "Mobile Money",
    isActive: true,
    processorFee: "1.5%",
    description: "Orange Money, MTN Mobile Money, Wave"
  },
  {
    id: "pm_banktransfer",
    name: "Virement bancaire",
    isActive: true,
    processorFee: "Gratuit",
    description: "Traitement en 1-3 jours ouvrés"
  },
  {
    id: "pm_paypal",
    name: "PayPal",
    isActive: false,
    processorFee: "3.9% + 30 FCFA",
    description: "Traitement immédiat"
  }
];

// Mock transaction data
const mockTransactions: Transaction[] = [
  {
    id: "txn_123456",
    companyId: "comp_1",
    companyName: "TechFlow Solutions",
    amount: 150000,
    currency: "FCFA",
    date: "2025-06-01T10:23:45",
    status: "completed",
    paymentMethod: "Carte de crédit",
    planId: "plan_plus",
    planName: "Plus",
    invoiceUrl: "/invoices/inv_123456.pdf"
  },
  {
    id: "txn_123457",
    companyId: "comp_2",
    companyName: "DecoHome SARL",
    amount: 50000,
    currency: "FCFA",
    date: "2025-06-01T09:15:22",
    status: "completed",
    paymentMethod: "Mobile Money",
    planId: "plan_basic",
    planName: "Basic",
    invoiceUrl: "/invoices/inv_123457.pdf"
  },
  {
    id: "txn_123458",
    companyId: "comp_3",
    companyName: "Global Logistics",
    amount: 300000,
    currency: "FCFA",
    date: "2025-05-31T16:45:12",
    status: "completed",
    paymentMethod: "Virement bancaire",
    planId: "plan_enterprise",
    planName: "Entreprise",
    invoiceUrl: "/invoices/inv_123458.pdf"
  },
  {
    id: "txn_123459",
    companyId: "comp_4",
    companyName: "Café Express",
    amount: 50000,
    currency: "FCFA",
    date: "2025-05-31T14:32:08",
    status: "pending",
    paymentMethod: "Virement bancaire",
    planId: "plan_basic",
    planName: "Basic",
    invoiceUrl: "/invoices/inv_123459.pdf"
  },
  {
    id: "txn_123460",
    companyId: "comp_5",
    companyName: "BeautyTech",
    amount: 150000,
    currency: "FCFA",
    date: "2025-05-30T11:20:34",
    status: "failed",
    paymentMethod: "Carte de crédit",
    planId: "plan_plus",
    planName: "Plus",
    invoiceUrl: "/invoices/inv_123460.pdf"
  },
  {
    id: "txn_123461",
    companyId: "comp_1",
    companyName: "TechFlow Solutions",
    amount: 150000,
    currency: "FCFA",
    date: "2025-05-01T10:45:12",
    status: "completed",
    paymentMethod: "Carte de crédit",
    planId: "plan_plus",
    planName: "Plus",
    invoiceUrl: "/invoices/inv_123461.pdf"
  },
  {
    id: "txn_123462",
    companyId: "comp_6",
    companyName: "InnoTech SAS",
    amount: 150000,
    currency: "FCFA",
    date: "2025-05-29T15:10:45",
    status: "refunded",
    paymentMethod: "Mobile Money",
    planId: "plan_plus",
    planName: "Plus",
    invoiceUrl: "/invoices/inv_123462.pdf"
  }
];

// Helper function to format currency
const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency === 'FCFA' ? 'XOF' : currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount).replace('XOF', 'FCFA');
};

// Helper function to format date
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric'
  }).format(date);
};

// Status related components
const getStatusBadge = (status: Transaction['status']) => {
  switch (status) {
    case 'completed':
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Réussie
        </Badge>
      );
    case 'pending':
      return (
        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
          <RefreshCw className="w-3 h-3 mr-1" />
          En attente
        </Badge>
      );
    case 'failed':
      return (
        <Badge className="bg-red-100 text-red-800 border-red-200">
          <XCircle className="w-3 h-3 mr-1" />
          Échouée
        </Badge>
      );
    case 'refunded':
      return (
        <Badge className="bg-blue-100 text-blue-800 border-blue-200">
          <RefreshCw className="w-3 h-3 mr-1" />
          Remboursée
        </Badge>
      );
  }
};

export default function BillingPage() {
  const [plans, setPlans] = useState<Plan[]>(mockPlans)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(mockPaymentMethods)
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<Transaction['status'] | "all">("all")
  const [isAddPlanDialogOpen, setIsAddPlanDialogOpen] = useState(false)
  const [isEditPlanDialogOpen, setIsEditPlanDialogOpen] = useState(false)
  const [isAddPaymentMethodDialogOpen, setIsAddPaymentMethodDialogOpen] = useState(false)
  const [isEditPaymentMethodDialogOpen, setIsEditPaymentMethodDialogOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null)
  const [editingPaymentMethod, setEditingPaymentMethod] = useState<PaymentMethod | null>(null)
  const [newPlan, setNewPlan] = useState<Partial<Plan>>({
    name: "",
    description: "",
    price: 0,
    currency: "FCFA",
    billingPeriod: "monthly",
    features: [],
    isActive: true,
    isPopular: false
  })
  const [newPaymentMethod, setNewPaymentMethod] = useState<Partial<PaymentMethod>>({
    name: "",
    processorFee: "",
    description: "",
    isActive: true
  })

  // Filter transactions
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = 
      transaction.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.planName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.id.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || transaction.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  // Plan functions
  const handleAddPlan = () => {
    const newPlan: Plan = {
      id: `plan_${Date.now()}`,
      name: "",
      description: "",
      price: 0,
      currency: "FCFA",
      billingPeriod: "monthly",
      features: [],
      isActive: false,
      isPopular: false
    };
    
    setEditingPlan(newPlan);
    setIsEditPlanDialogOpen(true);
  };
  
  const handleEditPlan = (plan: Plan) => {
    setEditingPlan({...plan});
    setIsEditPlanDialogOpen(true);
  };
  
  const handleSavePlan = () => {
    if (!editingPlan) return;
    
    const planExists = plans.some(p => p.id === editingPlan.id);
    
    if (planExists) {
      // Update existing plan
      setPlans(plans.map(p => p.id === editingPlan.id ? editingPlan : p));
    } else {
      // Add new plan
      setPlans([...plans, editingPlan]);
    }
    
    setIsEditPlanDialogOpen(false);
    setEditingPlan(null);
  };
  
  const handleTogglePlanStatus = (planId: string) => {
    setPlans(plans.map(plan => 
      plan.id === planId ? { ...plan, isActive: !plan.isActive } : plan
    ));
  };
  
  const handleDeletePlan = (planId: string) => {
    setPlans(plans.filter(plan => plan.id !== planId));
  };
  
  const handleAddFeature = () => {
    if (!editingPlan) return;
    setEditingPlan({
      ...editingPlan,
      features: [...editingPlan.features, ""]
    });
  };
  
  const handleUpdateFeature = (index: number, value: string) => {
    if (!editingPlan) return;
    const updatedFeatures = [...editingPlan.features];
    updatedFeatures[index] = value;
    setEditingPlan({
      ...editingPlan,
      features: updatedFeatures
    });
  };
  
  const handleRemoveFeature = (index: number) => {
    if (!editingPlan) return;
    const updatedFeatures = editingPlan.features.filter((_, i) => i !== index);
    setEditingPlan({
      ...editingPlan,
      features: updatedFeatures
    });
  };
  
  // Payment method functions
  const handleAddPaymentMethod = () => {
    const newPaymentMethod: PaymentMethod = {
      id: `pm_${Date.now()}`,
      name: "",
      isActive: false,
      processorFee: "",
      description: ""
    };
    
    setEditingPaymentMethod(newPaymentMethod);
    setIsEditPaymentMethodDialogOpen(true);
  };
  
  const handleEditPaymentMethod = (method: PaymentMethod) => {
    setEditingPaymentMethod({...method});
    setIsEditPaymentMethodDialogOpen(true);
  };
  
  const handleSavePaymentMethod = () => {
    if (!editingPaymentMethod) return;
    
    const methodExists = paymentMethods.some(m => m.id === editingPaymentMethod.id);
    
    if (methodExists) {
      // Update existing method
      setPaymentMethods(paymentMethods.map(m => 
        m.id === editingPaymentMethod.id ? editingPaymentMethod : m
      ));
    } else {
      // Add new method
      setPaymentMethods([...paymentMethods, editingPaymentMethod]);
    }
    
    setIsEditPaymentMethodDialogOpen(false);
    setEditingPaymentMethod(null);
  };
  
  const handleTogglePaymentMethodStatus = (methodId: string) => {
    setPaymentMethods(paymentMethods.map(method => 
      method.id === methodId ? { ...method, isActive: !method.isActive } : method
    ));
  };
  
  const handleDeletePaymentMethod = (methodId: string) => {
    setPaymentMethods(paymentMethods.filter(method => method.id !== methodId));
  };

  return (
    <AdminLayout>
      <div className="space-y-6 sm:space-y-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm text-gray-500">
          <Link href="/admin" className="flex items-center space-x-1 hover:text-[#2a5c8c] transition-colors">
            <Home className="h-4 w-4" />
            <span>Admin</span>
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-medium">Facturation</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestion de la Facturation</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez les plans, méthodes de paiement et transactions</p>
          </div>
        </div>

        <Tabs defaultValue="plans" className="space-y-6">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto">
            <TabsTrigger value="plans" className="text-xs sm:text-sm py-2 px-3">Plans Tarifaires</TabsTrigger>
            <TabsTrigger value="payment-methods" className="text-xs sm:text-sm py-2 px-3">Méthodes de Paiement</TabsTrigger>
            <TabsTrigger value="transactions" className="text-xs sm:text-sm py-2 px-3">Transactions</TabsTrigger>
          </TabsList>

          <TabsContent value="plans" className="space-y-6">
            {/* Plans Management */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Plans Tarifaires</h2>
                <p className="text-sm text-gray-600">Configurez les plans disponibles pour vos clients</p>
              </div>
              <Dialog open={isAddPlanDialogOpen} onOpenChange={setIsAddPlanDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-[#2a5c8c] flex items-center space-x-2" size="sm">
                    <Plus className="h-4 w-4" />
                    <span>Nouveau Plan</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="w-[95vw] max-w-[500px] sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Ajouter un Nouveau Plan</DialogTitle>
                    <DialogDescription>
                      Créez un nouveau plan tarifaire pour vos clients
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nom du Plan</Label>
                        <Input
                          placeholder="Ex: Basic, Plus, Enterprise"
                          value={newPlan.name}
                          onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Prix (FCFA)</Label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={newPlan.price}
                          onChange={(e) => setNewPlan({ ...newPlan, price: parseInt(e.target.value) || 0 })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        placeholder="Description du plan..."
                        value={newPlan.description}
                        onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                        rows={3}
                        className="min-h-[80px]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Période de facturation</Label>
                        <Select
                          value={newPlan.billingPeriod}
                          onValueChange={(value: string) => setNewPlan({ ...newPlan, billingPeriod: value as "monthly" | "yearly" })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">Mensuel</SelectItem>
                            <SelectItem value="yearly">Annuel</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Limite d'utilisateurs</Label>
                        <Input
                          type="number"
                          placeholder="Illimité"
                          value={newPlan.maxUsers}
                          onChange={(e) => setNewPlan({ ...newPlan, maxUsers: parseInt(e.target.value) || undefined })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Fonctionnalités</Label>
                      <div className="space-y-2">
                        {newPlan.features?.map((feature, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <Input
                              value={feature}
                              onChange={(e) => handleUpdateFeature(index, e.target.value)}
                              placeholder="Fonctionnalité..."
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveFeature(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleAddFeature}
                          className="w-full"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Ajouter une fonctionnalité
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={newPlan.isActive}
                        onCheckedChange={(checked: boolean) => setNewPlan({ ...newPlan, isActive: checked })}
                      />
                      <Label>Plan actif</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={newPlan.isPopular}
                        onCheckedChange={(checked: boolean) => setNewPlan({ ...newPlan, isPopular: checked })}
                      />
                      <Label>Plan populaire</Label>
                    </div>
                  </div>
                  <DialogFooter className="flex flex-col sm:flex-row gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setIsAddPlanDialogOpen(false)}
                      className="w-full sm:w-auto"
                    >
                      Annuler
                    </Button>
                    <Button
                      onClick={handleAddPlan}
                      className="bg-[#2a5c8c] w-full sm:w-auto"
                    >
                      Créer le Plan
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Plans Grid - Mobile View */}
            <div className="block lg:hidden space-y-4">
              {plans.map((plan) => (
                <Card key={plan.id} className="bg-white shadow-sm">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle className="text-lg">{plan.name}</CardTitle>
                          {plan.isPopular && (
                            <Badge className="bg-yellow-100 text-yellow-800">Populaire</Badge>
                          )}
                          <Badge className={plan.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {plan.isActive ? "Actif" : "Inactif"}
                          </Badge>
                        </div>
                        <CardDescription className="text-sm">{plan.description}</CardDescription>
                        <div className="mt-2">
                          <span className="text-2xl font-bold text-gray-900">
                            {formatCurrency(plan.price, plan.currency)}
                          </span>
                          <span className="text-sm text-gray-500">/{plan.billingPeriod === "monthly" ? "mois" : "an"}</span>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditPlan(plan)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTogglePlanStatus(plan.id)}>
                            {plan.isActive ? (
                              <>
                                <XCircle className="h-4 w-4 mr-2" />
                                Désactiver
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                Activer
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDeletePlan(plan.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Fonctionnalités:</h4>
                      <ul className="space-y-1">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Plans Grid - Desktop View */}
            <div className="hidden lg:grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <Card key={plan.id} className="bg-white shadow-sm">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle className="text-lg">{plan.name}</CardTitle>
                          {plan.isPopular && (
                            <Badge className="bg-yellow-100 text-yellow-800">Populaire</Badge>
                          )}
                          <Badge className={plan.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {plan.isActive ? "Actif" : "Inactif"}
                          </Badge>
                        </div>
                        <CardDescription className="text-sm">{plan.description}</CardDescription>
                        <div className="mt-2">
                          <span className="text-2xl font-bold text-gray-900">
                            {formatCurrency(plan.price, plan.currency)}
                          </span>
                          <span className="text-sm text-gray-500">/{plan.billingPeriod === "monthly" ? "mois" : "an"}</span>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditPlan(plan)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTogglePlanStatus(plan.id)}>
                            {plan.isActive ? (
                              <>
                                <XCircle className="h-4 w-4 mr-2" />
                                Désactiver
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                Activer
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDeletePlan(plan.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Fonctionnalités:</h4>
                      <ul className="space-y-1">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="text-sm text-gray-600 flex items-start">
                            <CheckCircle2 className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ... rest of the tabs content ... */}
        </Tabs>
      </div>
    </AdminLayout>
  )
}
