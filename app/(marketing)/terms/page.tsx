import Link from "next/link"
import {
  Calendar,
  Share2,
  Linkedin,
  Twitter,
  ArrowUp,
  Scale,
  ShieldCheck,
  Info,
  AlertTriangle,
} from "lucide-react"
import { ClockIcon } from "@/components/ui/clock"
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
                <span>Mis à jour le 25 Mars, 2026</span>
              </div>
              <div className="flex items-center gap-2">
                <ClockIcon size={16} />
                <span>12 min de lecture</span>
              </div>
            </div>
          </div>

          {/* Article Content */}
          <div className="space-y-12 text-base leading-relaxed text-muted-foreground">

            {/* Acceptation */}
            <section id="acceptation" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">1. Acceptation des Conditions</h2>
              <p>
                En accédant au service <strong className="text-foreground">Xoli</strong> accessible à l'adresse <strong className="text-foreground">xoli.chat</strong> (le «&nbsp;Service&nbsp;») et en utilisant notre plateforme d'automatisation du support client via WhatsApp, vous acceptez d'être lié par les présentes Conditions Générales d'Utilisation (CGU). Si vous n'acceptez pas ces conditions dans leur intégralité, vous ne devez pas utiliser le Service.
              </p>
              <p>
                Les présentes CGU s'appliquent conjointement à notre <Link href="/privacy" className="text-primary underline underline-offset-2">Politique de Confidentialité</Link> et à notre <Link href="/cookies" className="text-primary underline underline-offset-2">Politique de cookies</Link>, qui font partie intégrante du contrat conclu avec Xoli.
              </p>
              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 flex gap-4 my-8">
                <Scale className="size-5 text-primary shrink-0 mt-1" />
                <div className="space-y-2">
                  <p className="font-semibold text-foreground text-sm uppercase tracking-wide">Cadre Légal</p>
                  <p className="text-base">
                    Xoli est un service SaaS destiné aux entreprises et professionnels. L'utilisation du Service implique une relation commerciale régie par le droit applicable dans la juridiction de la Société. En cas de litige, les parties tenteront de résoudre le différend à l'amiable avant tout recours judiciaire.
                  </p>
                </div>
              </div>
            </section>

            {/* Définitions */}
            <section id="definitions" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">2. Définitions</h2>
              <p>Les termes suivants ont la signification qui leur est attribuée ci-après :</p>
              <ul className="list-disc pl-6 space-y-3 marker:text-primary">
                <li><strong className="text-foreground">Client / Abonné</strong> : toute personne morale ou physique ayant souscrit un abonnement Xoli et configuré le Service pour son compte professionnel.</li>
                <li><strong className="text-foreground">Utilisateur final</strong> : tout tiers (client du Client) qui envoie un message à un numéro WhatsApp Business configuré via Xoli.</li>
                <li><strong className="text-foreground">Service</strong> : la plateforme SaaS Xoli accessible via xoli.chat, incluant le tableau de bord, l'agent IA, les flows conversationnels, la base de connaissances et les intégrations WhatsApp.</li>
                <li><strong className="text-foreground">API WhatsApp Business</strong> : interface de programmation fournie par Meta Platforms, Inc. permettant aux entreprises d'envoyer et de recevoir des messages WhatsApp de manière programmatique.</li>
                <li><strong className="text-foreground">Responsable de traitement</strong> : le Client est responsable du traitement des données de ses Utilisateurs finaux ; Xoli agit en qualité de simple sous-traitant.</li>
                <li><strong className="text-foreground">Données à caractère personnel</strong> : toute information permettant d'identifier directement ou indirectement une personne physique, telle que définie dans notre <Link href="/privacy" className="text-primary underline underline-offset-2">Politique de Confidentialité</Link>.</li>
                <li><strong className="text-foreground">WABA</strong> : compte WhatsApp Business Account du Client, dont les identifiants (numéro WABA, WABA ID, jeton d'accès) sont fournis par Meta Platforms, Inc.</li>
              </ul>
            </section>

            {/* Description du Service */}
            <section id="service" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">3. Description du Service</h2>
              <p>
                Xoli propose une solution SaaS multi-tenant permettant aux entreprises d'automatiser leur support client via l'<strong className="text-foreground">API WhatsApp Business de Meta Platforms, Inc.</strong> Le Service inclut :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>L'ingestion d'une base de connaissances (Knowledge Base) via des documents (PDF, DOCX, XLSX, TXT, Markdown, CSV, HTML, PowerPoint).</li>
                <li>Un moteur RAG (Retrieval-Augmented Generation) alimenté par Google Vertex AI pour la génération de réponses contextuelles.</li>
                <li>La création et la gestion de flux conversationnels (Flows).</li>
                <li>Un tableau de bord centralisé pour la gestion des conversations, des tickets, des agents et des membres de l'équipe.</li>
                <li>La gestion des modèles de messages HSM (Highly Structured Messages) soumis à Meta pour approbation.</li>
                <li>Des statistiques et analyses d'utilisation agrégées.</li>
              </ul>
              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 flex gap-4 my-6">
                <Info className="size-5 text-primary shrink-0 mt-1" />
                <p className="text-base">
                  Xoli est un prestataire technologique utilisant les API de Meta. Le Service est fourni «&nbsp;tel quel&nbsp;» sous réserve de la disponibilité de l'API WhatsApp Business. Xoli ne garantit pas une disponibilité de 100&nbsp;% et ne saurait être tenu responsable des interruptions décidées unilatéralement par Meta Platforms, Inc.
                </p>
              </div>
            </section>

            {/* Comptes et Tenancy */}
            <section id="accounts" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">4. Comptes et Multi-Tenancy</h2>
              <p>
                Chaque Client bénéficie de son propre environnement sécurisé et logiquement isolé (tenant). L'isolation des données entre les différents tenants est une composante fondamentale de notre architecture technique — les données d'un Client ne sont jamais accessibles aux autres Clients.
              </p>
              <p>Le Client est responsable :</p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>De la sécurité de ses identifiants de connexion et de la confidentialité des mots de passe.</li>
                <li>De toutes les activités effectuées sous son compte, qu'elles soient le fait du Client lui-même ou de membres de son équipe invités.</li>
                <li>De la gestion des droits d'accès des membres de son équipe (rôles attribués via le tableau de bord).</li>
                <li>De la sécurité de son jeton d'accès API WhatsApp (WABA Access Token) fourni dans la configuration du Service.</li>
              </ul>
              <p>
                Tout accès non autorisé ou compromission de compte doit être signalé immédiatement à <a href="mailto:support@xoli.chat" className="text-primary underline underline-offset-2">support@xoli.chat</a>.
              </p>
            </section>

            {/* Obligations du Client et Conformité WhatsApp */}
            <section id="obligations" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">5. Obligations du Client et Conformité WhatsApp / Meta</h2>
              <p>
                En utilisant le Service, le Client s'engage à respecter l'ensemble des politiques applicables, notamment :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>La <a href="https://www.whatsapp.com/legal/business-policy" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">Politique d'utilisation de WhatsApp Business</a> et les <a href="https://developers.facebook.com/terms/" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">Conditions de la Plateforme Meta</a>.</li>
                <li>La législation relative à la protection des données personnelles en vigueur dans sa juridiction, en sa qualité de responsable de traitement des données de ses Utilisateurs finaux.</li>
                <li>L'obligation d'informer préalablement ses Utilisateurs finaux de l'utilisation d'un assistant IA automatisé via WhatsApp, conformément aux politiques d'utilisation de Meta et aux lois applicables.</li>
                <li>L'interdiction d'envoyer des messages non sollicités (spam), des contenus illicites, trompeurs, haineux ou portant atteinte aux droits de tiers.</li>
                <li>Le respect des règles relatives aux modèles de messages (HSM) : seuls des modèles approuvés par Meta peuvent être utilisés pour initier des conversations.</li>
              </ul>
              <div className="p-5 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-800 flex gap-3 mt-4">
                <AlertTriangle className="size-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 dark:text-amber-300">
                  <strong>Important :</strong> Tout abus ou non-respect des politiques de Meta peut entraîner la suspension ou la résiliation du compte WABA du Client par Meta Platforms, Inc., indépendamment de toute action de Xoli. Xoli ne saurait être tenu responsable de telles décisions prises par Meta.
                </p>
              </div>

              <h3 className="text-lg font-semibold text-foreground mt-6">5.1 Obligations spécifiques en tant que responsable de traitement</h3>
              <p>
                Le Client, en tant que <strong className="text-foreground">responsable de traitement</strong>, assume seul la responsabilité de :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Informer ses Utilisateurs finaux du traitement de leurs données personnelles via le Service Xoli, notamment du recours à un agent IA.</li>
                <li>Disposer d'une base légale valide pour traiter les données personnelles de ses Utilisateurs finaux via WhatsApp.</li>
                <li>Répondre aux demandes d'exercice de droits (accès, rectification, effacement, etc.) de ses Utilisateurs finaux et, le cas échéant, transmettre ces demandes à Xoli pour exécution technique.</li>
                <li>S'assurer que les documents chargés dans la base de connaissances ne violent pas de droits de propriété intellectuelle ou de droits de tiers.</li>
                <li>Veiller à ce que le contenu de la base de connaissances et les instructions de l'agent IA soient exactes, licites et conformes aux lois applicables.</li>
              </ul>
            </section>

            {/* Propriété Intellectuelle */}
            <section id="intellectual" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">6. Propriété Intellectuelle</h2>
              <p>
                Le Client conserve l'intégralité de ses droits de propriété intellectuelle sur les documents (PDF, DOCX, XLSX, TXT, Markdown, CSV, HTML, PowerPoint) et données qu'il téléverse dans la base de connaissances, ainsi que sur les conversations échangées avec ses Utilisateurs finaux.
              </p>
              <p>
                Xoli détient la propriété exclusive de la plateforme, de son interface, de son code source, de ses algorithmes, de ses modèles de données et de tout contenu produit par Xoli. Aucune licence sur ces éléments n'est transférée au Client au-delà du droit d'utilisation limité accordé par les présentes CGU.
              </p>
              <p>
                Le Client concède à Xoli une licence non exclusive, limitée à la durée du contrat, pour traiter les documents et données du Client aux seules fins de fournir le Service (notamment pour l'indexation dans le moteur RAG de Google Vertex AI).
              </p>
            </section>

            {/* Données Personnelles et Confidentialité */}
            <section id="privacy" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">7. Données Personnelles et Confidentialité</h2>
              <p>
                Le traitement des données à caractère personnel dans le cadre du Service est régi par notre <Link href="/privacy" className="text-primary underline underline-offset-2">Politique de Confidentialité</Link>, qui détaille notamment :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Les catégories de données collectées (données de compte, conversations WhatsApp, documents KB, données techniques).</li>
                <li>Les finalités et bases légales du traitement.</li>
                <li>Les sous-traitants auxquels Xoli fait appel (Convex, Google Cloud, Meta, Vercel, Stripe, Resend).</li>
                <li>Les durées de conservation applicables à chaque catégorie de données.</li>
                <li>Les droits des personnes concernées (accès, rectification, effacement, portabilité, opposition) et les modalités d'exercice.</li>
                <li>Les mesures de sécurité techniques et organisationnelles mises en œuvre.</li>
              </ul>
              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 flex gap-4 my-6">
                <ShieldCheck className="size-5 text-primary shrink-0 mt-1" />
                <div className="space-y-2">
                  <p className="font-semibold text-foreground text-sm uppercase tracking-wide">Engagement fort sur la confidentialité</p>
                  <p className="text-base">
                    Xoli ne vend jamais les données du Client ni celles de ses Utilisateurs finaux à des tiers. Les données de conversation WhatsApp sont utilisées <em>exclusivement</em> pour fournir le Service et ne servent en aucun cas à des fins publicitaires ou de profilage commercial.
                  </p>
                </div>
              </div>
            </section>

            {/* Responsabilités et Limitations */}
            <section id="responsibilities" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">8. Responsabilités et Limitations de Garantie</h2>

              <h3 className="text-lg font-semibold text-foreground">8.1 Limitations des réponses de l'IA</h3>
              <p>
                Bien que Xoli utilise des modèles de langage de pointe et un moteur RAG alimenté par les documents du Client, <strong className="text-foreground">Xoli ne peut garantir l'exactitude absolue des réponses générées par l'agent IA</strong>. Il est de la responsabilité du Client de superviser les interactions, d'ajuster sa base de connaissances et de configurer l'agent de manière appropriée.
              </p>
              <p>
                Xoli n'est pas responsable des contenus introduits par les Clients dans la base de connaissances ni des messages envoyés par l'agent IA sur la base d'instructions erronées, incomplètes ou illicites configurées par le Client.
              </p>

              <h3 className="text-lg font-semibold text-foreground mt-6">8.2 Dépendance à l'API WhatsApp Business (Meta)</h3>
              <p>
                Le Service dépend de l'<strong className="text-foreground">API WhatsApp Business de Meta Platforms, Inc.</strong> Xoli décline toute responsabilité pour :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Les interruptions, ralentissements ou dysfonctionnements de l'API WhatsApp décidés unilatéralement par Meta.</li>
                <li>Toute modification des politiques, tarifs ou fonctionnalités de l'API WhatsApp Business par Meta.</li>
                <li>La suspension ou la résiliation du compte WABA du Client par Meta, notamment en cas de violation des politiques d'utilisation de Meta par le Client.</li>
                <li>Toute perte de données résultant d'une interruption non planifiée de l'API Meta.</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-6">8.3 Limitation de responsabilité</h3>
              <p>
                Dans toute la mesure permise par le droit applicable, la responsabilité cumulée de Xoli au titre des présentes CGU est limitée aux montants effectivement payés par le Client au cours des <strong className="text-foreground">12 mois précédant l'événement</strong> donnant lieu à la réclamation, sauf en cas de dol ou de faute lourde de la part de Xoli.
              </p>
              <p>
                Xoli ne saurait être tenu responsable des dommages indirects, immatériels, accessoires ou consécutifs (perte de revenus, perte de données, atteinte à la réputation) résultant de l'utilisation du Service ou de l'impossibilité d'y accéder.
              </p>
            </section>

            {/* Suspension et Résiliation */}
            <section id="termination" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">9. Suspension et Résiliation</h2>
              <p>
                Xoli se réserve le droit de suspendre ou de résilier l'accès d'un Client au Service sans préavis en cas de :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Violation des présentes CGU, des politiques de Meta ou des lois applicables.</li>
                <li>Non-paiement des sommes dues après mise en demeure restée sans effet.</li>
                <li>Utilisation du Service à des fins frauduleuses, illicites ou portant atteinte à des tiers.</li>
                <li>Risque immédiat pour la sécurité ou l'intégrité du Service ou des données d'autres Clients.</li>
              </ul>
              <p>
                En cas de résiliation, les données du Client sont conservées pendant une période de <strong className="text-foreground">30 jours</strong> à compter de la date de résiliation, puis définitivement supprimées conformément à notre <Link href="/privacy" className="text-primary underline underline-offset-2">Politique de Confidentialité</Link> (sauf obligation légale de conservation plus longue). Le Client peut demander une exportation de ses données pendant ce délai de grâce.
              </p>
              <p>
                Le Client peut résilier son abonnement à tout moment depuis son tableau de bord ou en contactant <a href="mailto:support@xoli.chat" className="text-primary underline underline-offset-2">support@xoli.chat</a>. Les sommes déjà versées ne sont pas remboursables sauf disposition contraire du plan d'abonnement souscrit.
              </p>
            </section>

            {/* Modification des Conditions */}
            <section id="modifications" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">10. Modifications des Conditions</h2>
              <p>
                Nous nous réservons le droit de modifier les présentes CGU pour refléter des évolutions légales, réglementaires ou liées au Service. En cas de modification substantielle, nous vous en informerons par e-mail <strong className="text-foreground">au moins 30 jours avant l'entrée en vigueur</strong> des nouvelles dispositions.
              </p>
              <p>
                La date de dernière mise à jour est indiquée en haut de cette page. Votre utilisation continue du Service après la date d'entrée en vigueur des modifications vaut acceptation des CGU révisées. Si vous n'acceptez pas les nouvelles conditions, vous devez cesser d'utiliser le Service avant leur entrée en vigueur.
              </p>
            </section>

            {/* Contact */}
            <section id="contact" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">11. Contact</h2>
              <p>
                Pour toute question relative aux présentes CGU, pour exercer vos droits ou pour signaler un incident, contactez-nous :
              </p>
              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 space-y-2 text-sm">
                <p><strong className="text-foreground">Équipe Xoli</strong></p>
                <p><strong className="text-foreground">E-mail :</strong> <a href="mailto:support@xoli.chat" className="text-primary underline underline-offset-2">support@xoli.chat</a></p>
                <p><strong className="text-foreground">Site web :</strong> <a href="https://xoli.chat" className="text-primary underline underline-offset-2">xoli.chat</a></p>
              </div>
              <p className="text-sm text-muted-foreground italic">
                Les présentes CGU sont rédigées en français. En cas de contradiction entre une version traduite et la version française, la version française prévaut.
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
              <nav className="space-y-2 text-sm border-l border-border ml-1">
                <a href="#acceptation" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">1. Acceptation</a>
                <a href="#definitions" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">2. Définitions</a>
                <a href="#service" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">3. Le Service</a>
                <a href="#accounts" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">4. Comptes</a>
                <a href="#obligations" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">5. Obligations & WhatsApp</a>
                <a href="#intellectual" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">6. Propriété</a>
                <a href="#privacy" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">7. Données & Confidentialité</a>
                <a href="#responsibilities" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">8. Responsabilités</a>
                <a href="#termination" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">9. Résiliation</a>
                <a href="#modifications" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">10. Modifications</a>
                <a href="#contact" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">11. Contact</a>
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
