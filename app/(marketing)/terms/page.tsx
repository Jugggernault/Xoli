import Link from "next/link"
import {
  ArrowLeft,
  User,
  Clock,
  Calendar,
  Share2,
  Linkedin,
  Twitter,
  Facebook,
  ArrowUp,
  Scale,
  ShieldCheck
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function TermsPage() {
  return (
    <div className="container py-12 md:py-24 max-w-7xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <Link href="/" className="hover:text-foreground transition-colors">Accueil</Link>
        <span>/</span>
        <span className="text-foreground">Conditions d'utilisation</span>
      </div>

      <div className="grid lg:grid-cols-[1fr_240px] gap-12 lg:gap-24 relative">
        {/* Main Content */}
        <div className="min-w-0">
          {/* Header */}
          <div className="mb-12 border-b pb-8">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-tight">
              Conditions Générales d'Utilisation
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
                <span>Mis à jour le 18 Fév, 2026</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-4" />
                <span>8 min de lecture</span>
              </div>
            </div>
          </div>

          {/* Article Content */}
          <div className="space-y-12 text-lg leading-relaxed text-muted-foreground">

            {/* Acceptation */}
            <section id="acceptation" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">1. Acceptation des Conditions</h2>
              <p>
                En accédant au service Xoli et en utilisant notre plateforme d'automatisation WhatsApp, vous acceptez d'être lié par les présentes conditions d'utilisation. Si vous n'acceptez pas ces conditions, vous ne devez pas utiliser notre service.
              </p>
              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 flex gap-4 my-8">
                <Scale className="size-5 text-primary shrink-0 mt-1" />
                <div className="space-y-2">
                  <p className="font-semibold text-foreground text-sm uppercase tracking-wide">Cadre Légal</p>
                  <p className="text-base">
                    Xoli est un service opéré pour les PME. L'utilisation du service implique une relation commerciale régie par le droit applicable en Afrique de l'Ouest, notamment au Bénin.
                  </p>
                </div>
              </div>
            </section>

            {/* Description du Service */}
            <section id="service" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">2. Description du Service</h2>
              <p>
                Xoli propose une solution de SaaS multi-tenant permettant aux entreprises d'automatiser leur support client via WhatsApp. Le service inclut :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>L'ingestion de base de connaissances (Knowledge Base) via documents.</li>
                <li>L'utilisation de l'intelligence artificielle (RAG/NLP) pour générer des réponses.</li>
                <li>La création de flux conversationnels (Flows).</li>
                <li>Un tableau de bord centralisé pour la gestion des tickets et des agents.</li>
              </ul>
            </section>

            {/* Comptes et Tenancy */}
            <section id="accounts" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">3. Comptes et Tenancy</h2>
              <p>
                Chaque entreprise bénéficie de son propre environnement sécurisé (tenant). Vous êtes responsable de la sécurité de votre compte et de toutes les activités effectuées sous vos identifiants.
              </p>
              <blockquote className="border-l-4 border-primary pl-6 my-8 italic text-foreground text-xl font-medium">
                "L'isolation des données entre les différents tenants est une composante fondamentale de notre architecture technique."
              </blockquote>
            </section>

            {/* Propriété Intellectuelle */}
            <section id="intellectual" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">4. Propriété Intellectuelle</h2>
              <p>
                Vous conservez tous vos droits de propriété sur les documents (PDF, DOCX, CSV) que vous uploadez dans votre base de connaissances. Xoli détient la propriété exclusive de la plateforme, de son interface et de ses algorithmes propriétaires.
              </p>
            </section>

            {/* Responsabilités */}
            <section id="responsibilities" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">5. Responsabilités et Limitations</h2>
              <p>
                Bien que nous utilisions des modèles de langage de pointe, Xoli ne peut garantir l'exactitude absolue des réponses générées par l'IA. Il est de votre responsabilité de superviser les interactions et d'ajuster votre base de connaissances.
              </p>
              <div className="p-6 bg-primary/5 rounded-xl border border-primary/10 flex gap-4 my-8">
                <ShieldCheck className="size-5 text-primary shrink-0 mt-1" />
                <div className="space-y-2">
                  <p className="font-semibold text-foreground text-sm uppercase tracking-wide">Usage WhatsApp</p>
                  <p className="text-base">
                    L'utilisation de Xoli doit respecter les politiques commerciales et techniques de WhatsApp Business API. Tout abus peut entraîner la suspension du numéro par Meta.
                  </p>
                </div>
              </div>
            </section>

            {/* Modification et Résiliation */}
            <section id="termination" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">6. Modification et Résiliation</h2>
              <p>
                Nous nous réservons le droit de modifier les présentes conditions à tout moment. Nous vous informerons de tout changement majeur. Votre utilisation continue du service constitue votre acceptation des nouvelles conditions.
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
                <a href="#acceptation" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Acceptation</a>
                <a href="#service" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Le Service</a>
                <a href="#accounts" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Comptes</a>
                <a href="#intellectual" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Propriété</a>
                <a href="#responsibilities" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Responsabilités</a>
                <a href="#termination" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">Résiliation</a>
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
