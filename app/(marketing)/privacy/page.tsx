import Link from "next/link"
import {
  Calendar,
  Share2,
  Linkedin,
  Twitter,
  ArrowUp,
  Info,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react"
import { ClockIcon } from "@/components/ui/clock"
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

            {/* Intro */}
            <section id="introduction" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">1. Introduction</h2>
              <p>
                La présente Politique de Confidentialité décrit la manière dont <strong className="text-foreground">Xoli</strong> (ci-après «&nbsp;nous&nbsp;», «&nbsp;notre&nbsp;» ou «&nbsp;la Société&nbsp;») collecte, utilise, stocke et protège les informations personnelles des utilisateurs de la plateforme accessible à l'adresse <strong className="text-foreground">xoli.chat</strong> (le «&nbsp;Service&nbsp;»).
              </p>
              <p>
                Xoli est une plateforme SaaS (Software as a Service) qui permet aux entreprises d'automatiser leur service client via l'<strong className="text-foreground">API WhatsApp Business de Meta Platforms, Inc.</strong> En utilisant notre Service, vous reconnaissez avoir lu et compris la présente politique dans son intégralité.
              </p>
              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 flex gap-4 my-8">
                <Info className="size-5 text-primary shrink-0 mt-1" />
                <div className="space-y-2">
                  <p className="font-semibold text-foreground text-sm uppercase tracking-wide">Notre engagement</p>
                  <p className="text-base">
                    Nous ne vendons jamais vos données à des tiers. Les données de conversation WhatsApp traitées via notre Service sont utilisées <em>exclusivement</em> pour fournir les fonctionnalités du Service et ne servent en aucun cas à des fins publicitaires ou de profilage commercial.
                  </p>
                </div>
              </div>
            </section>

            {/* Definitions */}
            <section id="definitions" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">2. Définitions</h2>
              <ul className="list-disc pl-6 space-y-3 marker:text-primary">
                <li><strong className="text-foreground">Client / Abonné</strong> : toute personne morale ou physique ayant souscrit un abonnement Xoli et configuré le Service pour son compte professionnel.</li>
                <li><strong className="text-foreground">Utilisateur final</strong> : tout tiers (client du Client) qui envoie un message à un numéro WhatsApp Business configuré via Xoli.</li>
                <li><strong className="text-foreground">Données à caractère personnel</strong> : toute information permettant d'identifier directement ou indirectement une personne physique.</li>
                <li><strong className="text-foreground">Traitement</strong> : toute opération appliquée à des données personnelles (collecte, enregistrement, stockage, utilisation, transmission, suppression, etc.).</li>
                <li><strong className="text-foreground">Responsable de traitement</strong> : l'entité qui détermine les finalités et les moyens du traitement. Pour les données de ses propres utilisateurs, le Client est responsable de traitement ; Xoli est sous-traitant.</li>
                <li><strong className="text-foreground">Sous-traitant</strong> : l'entité qui traite des données pour le compte du responsable de traitement. Xoli agit en qualité de sous-traitant pour les données des Utilisateurs finaux du Client.</li>
                <li><strong className="text-foreground">API WhatsApp Business</strong> : interface de programmation fournie par Meta Platforms, Inc. permettant aux entreprises d'envoyer et de recevoir des messages WhatsApp de manière programmatique.</li>
              </ul>
            </section>

            {/* Data we collect */}
            <section id="collection" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">3. Données Collectées</h2>
              <p>Nous collectons les catégories de données suivantes :</p>

              <h3 className="text-lg font-semibold text-foreground mt-6">3.1 Données fournies directement par les Clients (Abonnés)</h3>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Informations d'identification et de compte : nom, adresse e-mail professionnelle, nom de l'entreprise, pays.</li>
                <li>Informations de connexion : identifiants, hash de mot de passe (jamais en clair), historique d'authentification.</li>
                <li>Informations de paiement et de facturation : traitées exclusivement par notre prestataire de paiement (Stripe) — Xoli ne stocke pas les numéros de carte bancaire.</li>
                <li>Configuration WhatsApp Business : numéro de téléphone WABA, identifiant WABA (WABA ID), jeton d'accès API, nom d'affichage, paramètres du compte.</li>
                <li>Base de connaissances : documents téléversés par le Client (PDF, DOCX, XLSX, TXT, Markdown, CSV, HTML, PowerPoint) contenant des informations métier.</li>
                <li>Configurations de l'agent IA : persona, ton, instructions personnalisées, réponses types.</li>
                <li>Membres de l'équipe invités : adresses e-mail et rôles attribués.</li>
              </ul>

              <h3 className="text-lg font-semibold text-foreground mt-6">3.2 Données des conversations WhatsApp (Utilisateurs finaux)</h3>
              <p>
                Via l'API WhatsApp Business de Meta, nous recevons et stockons les éléments suivants pour le compte du Client :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Numéro de téléphone de l'Utilisateur final (pour assurer le routage des messages).</li>
                <li>Contenu des messages entrants et sortants (texte) nécessaires au fonctionnement de l'agent IA et à l'affichage dans le tableau de bord.</li>
                <li>Statuts de livraison des messages (envoyé, reçu, lu).</li>
                <li>Horodatages des échanges.</li>
                <li>Identifiants de message Meta (WAMID) pour la gestion des threads.</li>
              </ul>
              <div className="p-5 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-800 flex gap-3 mt-4">
                <AlertTriangle className="size-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 dark:text-amber-300">
                  <strong>Important :</strong> Les données de conversation des Utilisateurs finaux appartiennent au Client. Xoli traite ces données en qualité de <em>sous-traitant</em>. Le Client demeure responsable du traitement et est tenu d'informer ses propres utilisateurs finaux de ce traitement.
                </p>
              </div>

              <h3 className="text-lg font-semibold text-foreground mt-6">3.3 Données collectées automatiquement</h3>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Adresse IP et informations sur l'appareil ou le navigateur utilisé pour accéder au tableau de bord.</li>
                <li>Données de navigation et d'utilisation du tableau de bord (pages visitées, actions effectuées, temps passé).</li>
                <li>Journaux d'erreurs et de débogage techniques.</li>
                <li>Cookies fonctionnels et analytiques (voir section 11).</li>
              </ul>
            </section>

            {/* WhatsApp / Meta */}
            <section id="whatsapp" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">4. Utilisation de l'API WhatsApp Business (Meta)</h2>
              <p>
                Xoli utilise l'<strong className="text-foreground">API WhatsApp Business</strong> fournie par Meta Platforms, Inc. pour permettre aux Clients d'envoyer et de recevoir des messages WhatsApp de manière programmatique. À ce titre, Xoli est un prestataire technologique utilisant les API de Meta.
              </p>

              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 flex gap-4">
                <ShieldCheck className="size-5 text-primary shrink-0 mt-1" />
                <div className="space-y-3">
                  <p className="font-semibold text-foreground text-sm uppercase tracking-wide">Engagements spécifiques liés à WhatsApp / Meta</p>
                  <ul className="list-disc pl-4 space-y-2 text-sm">
                    <li>Les données des messages WhatsApp (contenu et métadonnées) sont utilisées <strong className="text-foreground">exclusivement</strong> pour fournir le Service au Client et ne sont <strong className="text-foreground">jamais</strong> utilisées à des fins de publicité ciblée, de profilage commercial ou de revente.</li>
                    <li>Xoli respecte les <em>Conditions de service de la Plateforme Meta</em>, les <em>Politiques d'utilisation de WhatsApp Business</em> et les <em>Règles commerciales de WhatsApp Business</em>.</li>
                    <li>Les jetons d'accès API fournis par les Clients sont stockés de manière chiffrée et ne sont accessibles qu'aux services techniques strictement nécessaires.</li>
                    <li>Xoli ne partage pas les données WhatsApp avec des tiers non autorisés par Meta ou non mentionnés dans la présente politique.</li>
                    <li>Toute violation de données impliquant des données WhatsApp sera signalée à Meta et aux autorités compétentes conformément aux délais légaux en vigueur.</li>
                    <li>Les modèles de messages (HSM templates) soumis via Xoli sont transmis directement à Meta pour approbation sans modification du contenu.</li>
                  </ul>
                </div>
              </div>

              <p className="text-sm">
                En utilisant Xoli, le Client reconnaît qu'il est soumis à la <a href="https://www.whatsapp.com/legal/business-policy" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">Politique d'utilisation de WhatsApp Business</a> et aux <a href="https://developers.facebook.com/terms/" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">Conditions de la Plateforme Meta</a>. Meta Platforms, Inc. peut également traiter certaines données conformément à sa propre <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">Politique de Confidentialité</a>.
              </p>
            </section>

            {/* How we use data */}
            <section id="utilisation" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">5. Utilisation des Données</h2>
              <p>Nous utilisons les données collectées aux fins suivantes :</p>

              <div className="my-6 overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted text-muted-foreground font-medium uppercase text-xs">
                    <tr>
                      <th className="px-5 py-3">Finalité</th>
                      <th className="px-5 py-3">Données concernées</th>
                      <th className="px-5 py-3">Base légale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs">
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Fourniture du Service (agent IA, dashboard, flows)</td>
                      <td className="px-5 py-3">Toutes les données de compte et de configuration</td>
                      <td className="px-5 py-3">Exécution du contrat</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Traitement des conversations WhatsApp</td>
                      <td className="px-5 py-3">Contenu des messages, numéros de téléphone, WAMID</td>
                      <td className="px-5 py-3">Exécution du contrat + instructions du responsable de traitement</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Facturation et gestion des abonnements</td>
                      <td className="px-5 py-3">E-mail, informations de paiement (Stripe)</td>
                      <td className="px-5 py-3">Exécution du contrat</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Support client et communication opérationnelle</td>
                      <td className="px-5 py-3">E-mail, historique des interactions avec le support</td>
                      <td className="px-5 py-3">Intérêt légitime</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Amélioration du Service et analyses agrégées</td>
                      <td className="px-5 py-3">Données d'utilisation anonymisées ou pseudonymisées</td>
                      <td className="px-5 py-3">Intérêt légitime</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Sécurité, prévention de la fraude et intégrité</td>
                      <td className="px-5 py-3">Journaux de connexion, adresses IP</td>
                      <td className="px-5 py-3">Intérêt légitime</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Conformité légale et réglementaire</td>
                      <td className="px-5 py-3">Toutes les données nécessaires</td>
                      <td className="px-5 py-3">Obligation légale</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Communications marketing (avec consentement)</td>
                      <td className="px-5 py-3">E-mail, préférences de communication</td>
                      <td className="px-5 py-3">Consentement — désabonnement possible à tout moment</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p>
                Nous n'utilisons jamais les données de vos Utilisateurs finaux WhatsApp à des fins qui dépassent celles expressément listées ci-dessus ni à des fins publicitaires.
              </p>
            </section>

            {/* Third parties */}
            <section id="tiers" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">6. Partage des Données avec des Tiers</h2>
              <p>
                Nous ne vendons, ne louons et ne cédons pas vos données personnelles. Nous partageons des données uniquement avec les catégories de tiers suivantes, dans le cadre strict de la fourniture du Service :
              </p>

              <div className="my-6 overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted text-muted-foreground font-medium uppercase text-xs">
                    <tr>
                      <th className="px-5 py-3">Prestataire / Sous-traitant</th>
                      <th className="px-5 py-3">Rôle</th>
                      <th className="px-5 py-3">Données partagées</th>
                      <th className="px-5 py-3">Localisation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs">
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Meta Platforms, Inc.</td>
                      <td className="px-5 py-3">Fournisseur API WhatsApp Business</td>
                      <td className="px-5 py-3">Messages, numéros WABA, modèles HSM</td>
                      <td className="px-5 py-3">États-Unis (SCCs)</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Convex, Inc.</td>
                      <td className="px-5 py-3">Base de données et backend serverless</td>
                      <td className="px-5 py-3">Toutes les données applicatives</td>
                      <td className="px-5 py-3">UE (eu-west-1)</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Google Cloud (Vertex AI)</td>
                      <td className="px-5 py-3">Moteur RAG pour la base de connaissances</td>
                      <td className="px-5 py-3">Documents de la KB, requêtes de recherche</td>
                      <td className="px-5 py-3">UE / États-Unis (SCCs)</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Google LLC (OAuth)</td>
                      <td className="px-5 py-3">Connexion sociale (optionnelle)</td>
                      <td className="px-5 py-3">Identité de connexion (si option Google utilisée)</td>
                      <td className="px-5 py-3">UE / États-Unis (SCCs)</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Vercel, Inc.</td>
                      <td className="px-5 py-3">Hébergement de l'application Next.js</td>
                      <td className="px-5 py-3">Requêtes HTTP, adresses IP côté CDN</td>
                      <td className="px-5 py-3">UE (edge network)</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Stripe, Inc.</td>
                      <td className="px-5 py-3">Traitement des paiements</td>
                      <td className="px-5 py-3">Données de facturation, e-mail</td>
                      <td className="px-5 py-3">États-Unis / UE (SCCs)</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Resend, Inc.</td>
                      <td className="px-5 py-3">Envoi d'e-mails transactionnels</td>
                      <td className="px-5 py-3">Adresse e-mail, contenu de l'e-mail</td>
                      <td className="px-5 py-3">États-Unis (SCCs)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p>
                Chacun de ces prestataires est lié par un contrat de sous-traitance (DPA — Data Processing Agreement) garantissant un niveau élevé de protection des données. En cas de demande légale d'une autorité compétente, nous ne divulguerons les données que dans la stricte mesure requise par la loi et informerons les parties concernées dans la limite du droit applicable.
              </p>
            </section>

            {/* International transfers */}
            <section id="transferts" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">7. Transferts Internationaux de Données</h2>
              <p>
                Certains de nos sous-traitants peuvent être situés à l'étranger. Leurs activités sont encadrées par des contrats stricts (clauses contractuelles types ou DPA) afin de garantir la sécurité et la confidentialité des données traitées.
              </p>
            </section>

            {/* Retention */}
            <section id="retention" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">8. Conservation des Données</h2>
              <div className="my-6 overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted text-muted-foreground font-medium uppercase text-xs">
                    <tr>
                      <th className="px-5 py-3">Catégorie de données</th>
                      <th className="px-5 py-3">Durée de conservation</th>
                      <th className="px-5 py-3">Justification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs">
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Données de compte (Client actif)</td>
                      <td className="px-5 py-3">Durée de l'abonnement + 30 jours</td>
                      <td className="px-5 py-3">Fourniture du Service</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Données de compte (après résiliation)</td>
                      <td className="px-5 py-3">12 mois après résiliation, puis suppression définitive</td>
                      <td className="px-5 py-3">Obligation légale / litiges potentiels</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Conversations WhatsApp</td>
                      <td className="px-5 py-3">6 mois glissants (configurable par le Client)</td>
                      <td className="px-5 py-3">Fonctionnalité de l'historique du tableau de bord</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Documents de la base de connaissances</td>
                      <td className="px-5 py-3">Jusqu'à suppression par le Client ou résiliation</td>
                      <td className="px-5 py-3">Fourniture du Service RAG</td>
                    </tr>
                    <tr className="bg-background">
                      <td className="px-5 py-3 font-medium text-foreground">Journaux de sécurité et d'accès</td>
                      <td className="px-5 py-3">90 jours</td>
                      <td className="px-5 py-3">Détection de fraude et sécurité</td>
                    </tr>
                    <tr className="bg-background/50">
                      <td className="px-5 py-3 font-medium text-foreground">Données de facturation</td>
                      <td className="px-5 py-3">10 ans</td>
                      <td className="px-5 py-3">Obligation fiscale et comptable</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                Passé le délai de conservation applicable, les données sont supprimées de manière sécurisée ou irréversiblement anonymisées. Il est possible de demander la suppression anticipée de vos données (voir section 9).
              </p>
            </section>

            {/* User Rights */}
            <section id="droits" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">9. Vos Droits</h2>
              <p>
                Conformément à la réglementation sur la protection des données applicable, vous disposez des droits suivants concernant vos données personnelles :
              </p>
              <ul className="list-disc pl-6 space-y-3 marker:text-primary">
                <li><strong className="text-foreground">Droit d'accès</strong> : Obtenir une copie de toutes les données que nous détenons sur vous.</li>
                <li><strong className="text-foreground">Droit de rectification</strong> : Corriger des données inexactes ou incomplètes.</li>
                <li><strong className="text-foreground">Droit à l'effacement</strong> : Demander la suppression de vos données («&nbsp;droit à l'oubli&nbsp;»), sauf obligation légale de conservation.</li>
                <li><strong className="text-foreground">Droit à la limitation du traitement</strong> : Demander la suspension temporaire du traitement de vos données.</li>
                <li><strong className="text-foreground">Droit à la portabilité</strong> : Recevoir vos données dans un format structuré, couramment utilisé et lisible par machine.</li>
                <li><strong className="text-foreground">Droit d'opposition</strong> : S'opposer aux traitements fondés sur l'intérêt légitime, notamment à des fins de marketing direct.</li>
                <li><strong className="text-foreground">Droit de retirer le consentement</strong> : Retirer à tout moment votre consentement pour les traitements qui y sont fondés.</li>
                <li><strong className="text-foreground">Droit de réclamation</strong> : Introduire une réclamation auprès de l'autorité de contrôle compétente dans votre juridiction.</li>
              </ul>
              <p>
                Pour exercer l'un de ces droits, envoyez votre demande à <a href="mailto:support@xoli.chat" className="text-primary underline underline-offset-2">support@xoli.chat</a>. Nous répondrons dans un délai de <strong className="text-foreground">30 jours calendaires</strong> à compter de la réception d'une demande complète et de la vérification de votre identité.
              </p>
              <p className="text-sm">
                <strong className="text-foreground">Note pour les Utilisateurs finaux des Clients :</strong> Si vous êtes un client final d'une entreprise utilisant Xoli et souhaitez exercer vos droits concernant les messages échangés via WhatsApp, adressez-vous en priorité à cette entreprise (responsable de traitement). Xoli traitera les demandes de suppression transmises par les Clients dans les meilleurs délais.
              </p>
            </section>

            {/* Cookies */}
            <section id="cookies" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">10. Cookies et Traceurs</h2>
              <p>
                Nous utilisons des cookies et technologies similaires sur le site web marketing (xoli.chat) et le tableau de bord :
              </p>
              <ul className="list-disc pl-6 space-y-3 marker:text-primary">
                <li><strong className="text-foreground">Cookies strictement nécessaires</strong> : Maintien de la session, authentification, protection CSRF. Aucun consentement requis.</li>
                <li><strong className="text-foreground">Cookies fonctionnels</strong> : Mémorisation des préférences (thème, langue). Aucun consentement requis.</li>
                <li><strong className="text-foreground">Cookies analytiques</strong> : Mesure de l'audience de manière agrégée et anonymisée. Soumis à votre consentement.</li>
              </ul>
              <p>
                Vous pouvez gérer vos préférences de cookies via la bannière de consentement présente lors de votre première visite ou dans les paramètres de votre navigateur. Le refus des cookies analytiques n'affecte pas l'accès au Service.
              </p>
            </section>

            {/* Security */}
            <section id="securite" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">11. Sécurité des Données</h2>
              <p>
                Nous mettons en œuvre des mesures techniques et organisationnelles adaptées pour protéger vos données contre tout accès non autorisé, divulgation, altération ou destruction :
              </p>
              <ul className="list-disc pl-6 space-y-2 marker:text-primary">
                <li>Chiffrement des données en transit via TLS 1.2+ (HTTPS).</li>
                <li>Chiffrement des données sensibles au repos (jetons d'accès API, données de facturation).</li>
                <li>Architecture multi-tenant strictement isolée : les données de chaque Client sont logiquement séparées et inaccessibles aux autres Clients.</li>
                <li>Contrôle d'accès basé sur les rôles (RBAC) au sein du tableau de bord.</li>
                <li>Authentification des comptes via des mécanismes sécurisés (hachage bcrypt, sessions JWT).</li>
                <li>Audits de sécurité et tests de pénétration réguliers.</li>
                <li>Politique de gestion des incidents : notification aux personnes concernées et aux autorités compétentes dans les 72 heures suivant la découverte d'une violation de données.</li>
              </ul>
              <p className="text-sm mt-4">
                Aucun système n'est inviolable à 100 %. En cas de suspicion d'accès frauduleux à votre compte, contactez immédiatement <a href="mailto:support@xoli.chat" className="text-primary underline underline-offset-2">support@xoli.chat</a>.
              </p>
            </section>

            {/* Children */}
            <section id="mineurs" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">12. Protection des Mineurs</h2>
              <p>
                Le Service Xoli est destiné exclusivement aux entreprises et professionnels. Nous ne collectons pas sciemment de données personnelles de personnes de moins de 16 ans. Si vous pensez qu'un mineur nous a transmis des données, veuillez nous contacter à <a href="mailto:support@xoli.chat" className="text-primary underline underline-offset-2">support@xoli.chat</a> afin que nous puissions les supprimer dans les meilleurs délais.
              </p>
            </section>

            {/* Responsibility & Liability */}
            <section id="responsabilites" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">13. Responsabilités et Limitations</h2>
              <p>
                <strong className="text-foreground">Le Client, en tant que responsable de traitement</strong>, est seul responsable de la conformité du traitement des données de ses Utilisateurs finaux (notamment de l'information préalable de ces derniers sur l'utilisation d'un assistant IA via WhatsApp, conformément aux Politiques d'utilisation de WhatsApp Business de Meta).
              </p>
              <p>
                Xoli n'est pas responsable des contenus introduits par les Clients dans la base de connaissances ni des messages envoyés par l'agent IA sur la base d'instructions erronées ou illicites configurées par le Client.
              </p>
              <p>
                Xoli décline toute responsabilité pour les interruptions, dysfonctionnements ou modifications de l'API WhatsApp Business décidés unilatéralement par Meta Platforms, Inc., ainsi que pour toute suspension de compte WABA décidée par Meta.
              </p>
              <p>
                La responsabilité cumulée de Xoli au titre de la présente politique est limitée aux montants payés par le Client au cours des 12 mois précédant l'événement donnant lieu à la réclamation, sauf en cas de dol ou de faute lourde.
              </p>
            </section>

            {/* Changes */}
            <section id="modifications" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">14. Modifications de la Politique</h2>
              <p>
                Nous pouvons mettre à jour la présente Politique de Confidentialité pour refléter des évolutions légales, réglementaires ou liées au Service. En cas de modification substantielle, nous vous en informerons par e-mail <strong className="text-foreground">au moins 30 jours avant l'entrée en vigueur</strong> des nouvelles dispositions. La date de dernière mise à jour est indiquée en haut de cette page. Votre utilisation continue du Service après la date d'entrée en vigueur des modifications vaut acceptation de la politique révisée.
              </p>
            </section>

            {/* Contact */}
            <section id="contact" className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground scroll-mt-24">15. Contact et Délégué à la Protection des Données</h2>
              <p>
                Pour toute question relative à la présente politique, pour exercer vos droits ou pour signaler un incident de sécurité, contactez-nous :
              </p>
              <div className="p-6 bg-muted/30 rounded-xl border border-border/50 space-y-2 text-sm">
                <p><strong className="text-foreground">Responsable de la protection des données</strong><br />Équipe Xoli</p>
                <p><strong className="text-foreground">E-mail :</strong> <a href="mailto:support@xoli.chat" className="text-primary underline underline-offset-2">support@xoli.chat</a></p>
                <p><strong className="text-foreground">Signalement de violation :</strong> <a href="mailto:support@xoli.chat" className="text-primary underline underline-offset-2">support@xoli.chat</a></p>
                <p><strong className="text-foreground">Site web :</strong> <a href="https://xoli.chat" className="text-primary underline underline-offset-2">xoli.chat</a></p>
              </div>
              <p className="text-sm text-muted-foreground italic">
                La présente Politique de Confidentialité est régie par le droit applicable dans la juridiction de la Société. En cas de litige, les parties tenteront de résoudre le différend à l'amiable avant tout recours judiciaire.
              </p>
            </section>

          </div>
        </div>

        {/* Sidebar */}
        <aside className="hidden lg:block space-y-12">
          <div className="sticky top-24 space-y-8">
            <div>
              <h3 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">Sur cette page</h3>
              <nav className="space-y-2 text-sm border-l border-border ml-1">
                <a href="#introduction" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">1. Introduction</a>
                <a href="#definitions" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">2. Définitions</a>
                <a href="#collection" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">3. Données Collectées</a>
                <a href="#whatsapp" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">4. API WhatsApp / Meta</a>
                <a href="#utilisation" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">5. Utilisation des Données</a>
                <a href="#tiers" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">6. Partage avec des Tiers</a>
                <a href="#transferts" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">7. Transferts Internationaux</a>
                <a href="#retention" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">8. Conservation</a>
                <a href="#droits" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">9. Vos Droits</a>
                <a href="#cookies" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">10. Cookies</a>
                <a href="#securite" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">11. Sécurité</a>
                <a href="#mineurs" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">12. Mineurs</a>
                <a href="#responsabilites" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">13. Responsabilités</a>
                <a href="#modifications" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">14. Modifications</a>
                <a href="#contact" className="block pl-4 text-muted-foreground hover:text-foreground border-l border-transparent hover:border-foreground -ml-px transition-colors">15. Contact</a>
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
