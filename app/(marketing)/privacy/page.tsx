import Link from "next/link"
import { 
  ArrowLeft, 
  user, 
  Clock, 
  Calendar, 
  Share2, 
  Linkedin, 
  Twitter, 
  Facebook, 
  ArrowUp,
  Info
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PrivacyPage() {
  return (
    <div className="container py-12 md:py-24 max-w-7xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">Accueil</Link>
        <span>/</span>
        <span className="text-foreground">Confidentialité</span>
      </div>

      <div className="grid lg:grid-cols-[1fr_240px] gap-12 lg:gap-24 relative">
        {/* Main Content */}
        <div className="min-w-0">
          {/* Header */}
          <div className="mb-12 border-b pb-8">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-tight">
              Politique de Confidentialité
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="size-6 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs">
                  X
                </div>
                <span className="font-medium text-foreground">Équipe Xoli</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="size-4" />
                <span>Mis à jour le 14 Fév, 2026</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <span>5 min de lecture</span>
              </div>
            </div>
          </div>

          {/* Article Content */}
          <div className="space-y-12 text-lg leading-relaxed text-muted-foreground">
            
            {/* Intro */}
            <section id="introduction" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">Introduction</h2>
              <p>
                Chez Xoli, la confidentialité de vos données est une priorité absolue. Cette politique explique comment nous collectons, utilisons et protégeons vos informations personnelles lorsque vous utilisez notre service d'automatisation WhatsApp.
              </p>
              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 flex gap-4 my-8">
                <Info className="size-5 text-primary shrink-0 mt-1" />
                <div className="space-y-2">
                  <p className="font-semibold text-foreground text-sm uppercase tracking-wide">Transparence</p>
                  <p className="text-base">
                    Nous ne vendrons jamais vos données à des tiers. Vos conversations WhatsApp sont traitées de manière sécurisée et ne sont utilisées que pour fournir le service.
                  </p>
                </div>
              </div>
            </section>

            {/* Collection */}
            <section id="collection" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">Collecte des Données</h2>
              <p>
                Nous collectons les informations nécessaires pour faire fonctionner notre service d'IA et assurer la connexion avec l'API WhatsApp Business.
              </p>
              <blockquote className="border-l-4 border-primary pl-6 my-8 italic text-foreground text-xl font-medium">
                "Notre objectif est de minimiser la collecte de données tout en maximisant l'utilité de notre assistant pour votre entreprise."
              </blockquote>
              <p>
                Les types de données collectés incluent :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Informations de compte (Nom, Email, Entreprise)</li>
                <li>Numéro WhatsApp Business connecté</li>
                <li>Documents de la base de connaissances (PDF, DOCX)</li>
                <li>Logs de conversations (pour l'historique et l'amélioration)</li>
              </ul>
            </section>

            {/* Data Table */}
            <section id="data-usage" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">Utilisation des Données</h2>
              <p>
                Voici comment nous utilisons les différentes catégories de données :
              </p>
              
              <div className="my-8 overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted text-muted-foreground font-medium uppercase text-xs">
                    <tr>
                      <th className="px-6 py-4">Type de Donnée</th>
                      <th className="px-6 py-4">Finalité</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr className="bg-background">
                      <td className="px-6 py-4 font-medium text-foreground">Base de connaissances</td>
                      <td className="px-6 py-4">Utilisée uniquement pour le RAG (Retrieval Augmented Generation) pour répondre aux clients.</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-6 py-4 font-medium text-foreground">Numéro de téléphone</td>
                      <td className="px-6 py-4">Identification du compte et routage des messages WhatsApp.</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-6 py-4 font-medium text-foreground">Logs de chat</td>
                      <td className="px-6 py-4">Affichage dans le dashboard et analyse de performance.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Security */}
            <section id="security" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">Sécurité</h2>
              <p>
                Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées pour protéger vos données contre l'accès non autorisé, la perte ou l'altération.
              </p>
            </section>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="hidden lg:block space-y-12">
            {/* Table of Contents */}
            <div className="sticky top-24 space-y-8">
                <div>
                    <h3 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">Sur cette page</h3>
                    <nav className="space-y-3 text-sm border-l border-border ml-1">
                        <a href="#introduction" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Introduction</a>
                        <a href="#collection" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Collecte des Données</a>
                        <a href="#data-usage" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Utilisation</a>
                        <a href="#security" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Sécurité</a>
                    </nav>
                </div>

                {/* Share */}
                <div>
                    <h3 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">Partager</h3>
                    <div className="flex gap-2">
                        <Button variant="outline" size="icon" className="size-8 rounded-full">
                            <Twitter className="size-4" />
                        </Button>
                        <Button variant="outline" size="icon" className="size-8 rounded-full">
                            <Linkedin className="size-4" />
                        </Button>
                        <Button variant="outline" size="icon" className="size-8 rounded-full">
                            <Share2 className="size-4" />
                        </Button>
                    </div>
                </div>

                {/* Back to top */}
                <Button variant="ghost" className="w-full justify-between group pl-0 hover:bg-transparent hover:text-primary">
                    <span className="uppercase tracking-wider text-xs font-semibold">Retour en haut</span>
                    <ArrowUp className="size-4 group-hover:-translate-y-1 transition-transform" />
                </Button>
            </div>
        </aside>
      </div>
    </div>
  )
}
