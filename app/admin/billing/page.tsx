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
} from "lucide-react"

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
  // States
  const [plans, setPlans] = useState<Plan[]>(mockPlans);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(mockPaymentMethods);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  
  const [activeTab, setActiveTab] = useState("plans");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isEditingPlan, setIsEditingPlan] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
  
  const [isEditingPaymentMethod, setIsEditingPaymentMethod] = useState(false);
  const [currentPaymentMethod, setCurrentPaymentMethod] = useState<PaymentMethod | null>(null);
  
  // Filter transactions based on search query
  const filteredTransactions = transactions.filter(transaction => 
    transaction.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    transaction.planName.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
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
    
    setCurrentPlan(newPlan);
    setIsEditingPlan(true);
  };
  
  const handleEditPlan = (plan: Plan) => {
    setCurrentPlan({...plan});
    setIsEditingPlan(true);
  };
  
  const handleSavePlan = () => {
    if (!currentPlan) return;
    
    const planExists = plans.some(p => p.id === currentPlan.id);
    
    if (planExists) {
      // Update existing plan
      setPlans(plans.map(p => p.id === currentPlan.id ? currentPlan : p));
    } else {
      // Add new plan
      setPlans([...plans, currentPlan]);
    }
    
    setIsEditingPlan(false);
    setCurrentPlan(null);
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
    if (!currentPlan) return;
    setCurrentPlan({
      ...currentPlan,
      features: [...currentPlan.features, ""]
    });
  };
  
  const handleUpdateFeature = (index: number, value: string) => {
    if (!currentPlan) return;
    const updatedFeatures = [...currentPlan.features];
    updatedFeatures[index] = value;
    setCurrentPlan({
      ...currentPlan,
      features: updatedFeatures
    });
  };
  
  const handleRemoveFeature = (index: number) => {
    if (!currentPlan) return;
    const updatedFeatures = currentPlan.features.filter((_, i) => i !== index);
    setCurrentPlan({
      ...currentPlan,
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
    
    setCurrentPaymentMethod(newPaymentMethod);
    setIsEditingPaymentMethod(true);
  };
  
  const handleEditPaymentMethod = (method: PaymentMethod) => {
    setCurrentPaymentMethod({...method});
    setIsEditingPaymentMethod(true);
  };
  
  const handleSavePaymentMethod = () => {
    if (!currentPaymentMethod) return;
    
    const methodExists = paymentMethods.some(m => m.id === currentPaymentMethod.id);
    
    if (methodExists) {
      // Update existing method
      setPaymentMethods(paymentMethods.map(m => 
        m.id === currentPaymentMethod.id ? currentPaymentMethod : m
      ));
    } else {
      // Add new method
      setPaymentMethods([...paymentMethods, currentPaymentMethod]);
    }
    
    setIsEditingPaymentMethod(false);
    setCurrentPaymentMethod(null);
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
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Plans & Facturation</h1>
            <p className="text-gray-600">Gérez les offres tarifaires et suivez les transactions</p>
          </div>
        </div>

        {/* Tabs for different sections */}
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="plans">Plans Tarifaires</TabsTrigger>
            <TabsTrigger value="payment-methods">Méthodes de Paiement</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
          </TabsList>

          {/* Plans Tab */}
          <TabsContent value="plans" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Plans disponibles</h2>
              <Button onClick={handleAddPlan} className="bg-primary">
                <Plus className="w-4 h-4 mr-2" />
                Ajouter un plan
              </Button>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <Card key={plan.id} className={`overflow-hidden ${!plan.isActive ? 'opacity-70' : ''} ${plan.isPopular ? 'border-primary border-2' : ''}`}>
                  {plan.isPopular && (
                    <div className="bg-primary text-white text-center text-sm py-1">
                      Plan Populaire
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{plan.name}</CardTitle>
                        <CardDescription className="mt-1">{plan.description}</CardDescription>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditPlan(plan)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTogglePlanStatus(plan.id)}>
                            {plan.isActive ? (
                              <>
                                <XCircle className="w-4 h-4 mr-2" />
                                Désactiver
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Activer
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => handleDeletePlan(plan.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="pb-6">
                    <div className="mb-4">
                      <div className="flex items-baseline">
                        <span className="text-3xl font-bold">
                          {formatCurrency(plan.price, plan.currency)}
                        </span>
                        <span className="text-gray-500 ml-1">
                          /mois
                        </span>
                      </div>
                      {plan.maxUsers && (
                        <p className="text-sm text-gray-500">Jusqu'à {plan.maxUsers} utilisateurs</p>
                      )}
                      {plan.maxMessages && (
                        <p className="text-sm text-gray-500">Jusqu'à {plan.maxMessages.toLocaleString()} messages/mois</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      {plan.features.map((feature, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-primary mt-1" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                    
                    {!plan.isActive && (
                      <div className="mt-4 bg-gray-50 p-2 rounded text-sm text-gray-500 flex items-center">
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Ce plan est actuellement désactivé
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Plan Edit Dialog */}
            <Dialog open={isEditingPlan} onOpenChange={(open) => {
              if (!open) {
                setIsEditingPlan(false);
                setCurrentPlan(null);
              }
            }}>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>{currentPlan?.id.includes('_new') ? 'Ajouter un plan' : 'Modifier le plan'}</DialogTitle>
                  <DialogDescription>
                    Configurez les détails du plan tarifaire.
                  </DialogDescription>
                </DialogHeader>
                
                {currentPlan && (
                  <div className="space-y-4 max-h-[70vh] overflow-y-auto py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="plan-name">Nom du plan</Label>
                        <Input 
                          id="plan-name" 
                          value={currentPlan.name}
                          onChange={(e) => setCurrentPlan({...currentPlan, name: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="plan-price">Prix</Label>
                        <Input 
                          id="plan-price" 
                          type="number"
                          value={currentPlan.price}
                          onChange={(e) => setCurrentPlan({...currentPlan, price: parseInt(e.target.value)})}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="plan-description">Description</Label>
                      <Textarea 
                        id="plan-description" 
                        value={currentPlan.description}
                        onChange={(e) => setCurrentPlan({...currentPlan, description: e.target.value})}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="plan-currency">Devise</Label>
                        <Input 
                          id="plan-currency" 
                          value={currentPlan.currency}
                          onChange={(e) => setCurrentPlan({...currentPlan, currency: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="plan-period">Période de facturation</Label>
                        <Select 
                          value={currentPlan.billingPeriod}
                          onValueChange={(value: "monthly" | "yearly") => setCurrentPlan({...currentPlan, billingPeriod: value})}
                        >
                          <SelectTrigger id="plan-period">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">Mensuel</SelectItem>
                            <SelectItem value="yearly">Annuel</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="plan-max-users">Nombre maximum d'utilisateurs</Label>
                        <Input 
                          id="plan-max-users" 
                          type="number"
                          value={currentPlan.maxUsers || ""}
                          onChange={(e) => setCurrentPlan({
                            ...currentPlan, 
                            maxUsers: e.target.value ? parseInt(e.target.value) : undefined
                          })}
                          placeholder="Illimité si vide"
                        />
                      </div>
                      <div>
                        <Label htmlFor="plan-max-messages">Messages maximum par mois</Label>
                        <Input 
                          id="plan-max-messages" 
                          type="number"
                          value={currentPlan.maxMessages || ""}
                          onChange={(e) => setCurrentPlan({
                            ...currentPlan, 
                            maxMessages: e.target.value ? parseInt(e.target.value) : undefined
                          })}
                          placeholder="Illimité si vide"
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="plan-active"
                        checked={currentPlan.isActive}
                        onCheckedChange={(checked) => setCurrentPlan({...currentPlan, isActive: checked})}
                      />
                      <Label htmlFor="plan-active">Plan actif</Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="plan-popular"
                        checked={currentPlan.isPopular}
                        onCheckedChange={(checked) => setCurrentPlan({...currentPlan, isPopular: checked})}
                      />
                      <Label htmlFor="plan-popular">Marquer comme populaire</Label>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <Label>Fonctionnalités</Label>
                        <Button type="button" variant="outline" size="sm" onClick={handleAddFeature}>
                          <Plus className="w-4 h-4 mr-1" />
                          Ajouter
                        </Button>
                      </div>
                      
                      {currentPlan.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2 mb-2">
                          <Input
                            value={feature}
                            onChange={(e) => handleUpdateFeature(index, e.target.value)}
                            className="flex-1"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveFeature(index)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      ))}
                      
                      {currentPlan.features.length === 0 && (
                        <p className="text-sm text-gray-500 italic">Aucune fonctionnalité ajoutée</p>
                      )}
                    </div>
                  </div>
                )}
                
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setIsEditingPlan(false);
                      setCurrentPlan(null);
                    }}
                  >
                    Annuler
                  </Button>
                  <Button 
                    className="bg-primary"
                    onClick={handleSavePlan}
                    disabled={!currentPlan?.name}
                  >
                    Enregistrer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Payment Methods Tab */}
          <TabsContent value="payment-methods" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Méthodes de paiement</h2>
              <Button onClick={handleAddPaymentMethod} className="bg-primary">
                <Plus className="w-4 h-4 mr-2" />
                Ajouter une méthode
              </Button>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paymentMethods.map((method) => (
                <Card key={method.id} className={!method.isActive ? 'opacity-70' : ''}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle>{method.name}</CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditPaymentMethod(method)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTogglePaymentMethodStatus(method.id)}>
                            {method.isActive ? (
                              <>
                                <XCircle className="w-4 h-4 mr-2" />
                                Désactiver
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Activer
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => handleDeletePaymentMethod(method.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {method.description && (
                      <p className="text-sm text-gray-600 mb-2">{method.description}</p>
                    )}
                    <div className="flex items-center">
                      <Badge variant="outline" className="bg-gray-50">
                        Frais: {method.processorFee}
                      </Badge>
                      {!method.isActive && (
                        <Badge variant="outline" className="bg-red-50 text-red-700 ml-2">
                          Désactivée
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Payment Method Edit Dialog */}
            <Dialog open={isEditingPaymentMethod} onOpenChange={(open) => {
              if (!open) {
                setIsEditingPaymentMethod(false);
                setCurrentPaymentMethod(null);
              }
            }}>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>
                    {currentPaymentMethod?.id.includes('_new') ? 'Ajouter une méthode de paiement' : 'Modifier la méthode de paiement'}
                  </DialogTitle>
                  <DialogDescription>
                    Configurez les détails de la méthode de paiement.
                  </DialogDescription>
                </DialogHeader>
                
                {currentPaymentMethod && (
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="method-name">Nom de la méthode</Label>
                      <Input 
                        id="method-name" 
                        value={currentPaymentMethod.name}
                        onChange={(e) => setCurrentPaymentMethod({...currentPaymentMethod, name: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="method-fee">Frais de traitement</Label>
                      <Input 
                        id="method-fee" 
                        value={currentPaymentMethod.processorFee}
                        onChange={(e) => setCurrentPaymentMethod({...currentPaymentMethod, processorFee: e.target.value})}
                        placeholder="Ex: 2.9% + 30 FCFA"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="method-description">Description (optionnelle)</Label>
                      <Textarea 
                        id="method-description" 
                        value={currentPaymentMethod.description || ""}
                        onChange={(e) => setCurrentPaymentMethod({...currentPaymentMethod, description: e.target.value})}
                        placeholder="Informations supplémentaires sur cette méthode de paiement"
                      />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="method-active"
                        checked={currentPaymentMethod.isActive}
                        onCheckedChange={(checked) => setCurrentPaymentMethod({...currentPaymentMethod, isActive: checked})}
                      />
                      <Label htmlFor="method-active">Méthode active</Label>
                    </div>
                  </div>
                )}
                
                <DialogFooter>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setIsEditingPaymentMethod(false);
                      setCurrentPaymentMethod(null);
                    }}
                  >
                    Annuler
                  </Button>
                  <Button 
                    className="bg-primary"
                    onClick={handleSavePaymentMethod}
                    disabled={!currentPaymentMethod?.name || !currentPaymentMethod?.processorFee}
                  >
                    Enregistrer
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle>Historique des transactions</CardTitle>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        placeholder="Rechercher..."
                        className="pl-8 w-[250px]"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Button variant="outline" className="flex items-center">
                      <Download className="w-4 h-4 mr-2" />
                      Exporter
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[120px]">ID</TableHead>
                      <TableHead>Entreprise</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Méthode</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.length > 0 ? (
                      filteredTransactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="font-medium">{transaction.id}</TableCell>
                          <TableCell>{transaction.companyName}</TableCell>
                          <TableCell>{transaction.planName}</TableCell>
                          <TableCell>{formatCurrency(transaction.amount, transaction.currency)}</TableCell>
                          <TableCell>{formatDate(transaction.date)}</TableCell>
                          <TableCell>{transaction.paymentMethod}</TableCell>
                          <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" asChild>
                              <a href={transaction.invoiceUrl} target="_blank" rel="noopener noreferrer">
                                <FileText className="w-4 h-4" />
                              </a>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-6 text-gray-500">
                          Aucune transaction trouvée
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  )
}
