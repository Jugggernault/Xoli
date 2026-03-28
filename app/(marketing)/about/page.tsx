"use client"

import { useState } from "react"
import { Shield, Target, Globe, ChevronDown, Zap } from "lucide-react"
import { MessageCircleIcon } from "@/components/ui/message-circle"
import { ZapIcon } from "@/components/ui/zap"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

function TeamCard({ name, role, bio, avatar }: { name: string; role: string; bio: string; avatar: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="group flex items-start gap-4 cursor-pointer p-4 rounded-2xl transition-colors duration-300 hover:bg-white dark:hover:bg-white/5"
      onClick={() => setOpen((o) => !o)}
    >
      {/* Left Column: Avatar + Name + Role */}
      <div className="flex flex-col gap-4 shrink-0 w-32">
        <Avatar className="size-20 bg-transparent rounded-none transition-all duration-300 group-hover:scale-[1.05]">
          <AvatarImage src={avatar} alt={name} className="object-contain" />
          <AvatarFallback className="text-lg font-semibold bg-transparent">{name[0]}</AvatarFallback>
        </Avatar>

        <div className="space-y-1">
          <p className="font-semibold text-sm text-foreground">{name}</p>
          <p className="text-sm text-muted-foreground">{role}</p>
        </div>
      </div>

      {/* Right Column: Bio — CSS hover on desktop, state-driven on touch */}
      <div
        className={[
          "overflow-hidden text-sm text-muted-foreground leading-relaxed transition-all duration-300",
          /* mobile/medium: toggled by click */
          open ? "max-w-50 opacity-100" : "max-w-0 opacity-0",
          /* desktop: override with hover, regardless of state */
          "md:max-w-0 md:opacity-0 md:group-hover:max-w-50 md:group-hover:opacity-100",
        ].join(" ")}
      >
        <div className="w-50 pt-2">
          {bio}
        </div>
      </div>
    </div>
  )
}

const values = [
  {
    icon: Target,
    title: "Centré sur les PME africaines",
    description:
      "Nous construisons pour Ayodele, Kouassi et Fatima — des entrepreneurs qui méritent des outils de niveau mondial adaptés à leurs réalités locales.",
  },
  {
    icon: Zap,
    title: "Rapidité d'exécution",
    description:
      "En moins de 15 minutes, votre support WhatsApp est actif. Nous croyons que la technologie doit s'adapter à vous, pas l'inverse.",
  },
  {
    icon: Shield,
    title: "Confiance & Sécurité",
    description:
      "Données chiffrées, isolation multi-tenant stricte et sécurité de haut niveau. La confiance de vos clients commence par la confiance dans notre infrastructure.",
  },
  {
    icon: Globe,
    title: "Pensé pour l'Afrique de l'Ouest",
    description:
      "Multilingue nativement, intégré aux réseaux locaux, optimisé pour les connexions mobiles. Xoli parle votre langue et celle de vos clients.",
  },
]

const team = [
  {
    name: "Dennis Bouvard",
    role: "Blackbird Ventures",
    bio: "Ex-product manager chez Wave. Obsédé par l'accès à la technologie pour les PME sub-sahariennes.",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=Dennis",
  },
  {
    name: "Renatus Gerard",
    role: "Center Studies",
    bio: "Ingénieure ML formée à l'EPFL. A construit des systèmes RAG pour le secteur bancaire avant Xoli.",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=Renatus",
  },
  {
    name: "Leslie Alexander",
    role: "TechNexus",
    bio: "Designer UX avec 7 ans d'expérience sur des produits SaaS B2B. Ancien de Notion et Intercom.",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=Leslie",
  },
  {
    name: "Matthew Stephens",
    role: "Etymol Cap",
    bio: "Ex-Business Developer chez Orange Digital Center. Construit des réseaux de distribution dans 8 pays d'Afrique de l'Ouest.",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=Matthew",
  },
  {
    name: "Josephine Newman",
    role: "Vandenberg",
    bio: "Investisseur early-stage spécialisé dans les infrastructures B2B et l'IA générative.",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=Josephine",
  },
]

const faqs = [
  {
    q: "Qu'est-ce que Xoli exactement ?",
    a: "Xoli est une plateforme SaaS qui connecte votre numéro WhatsApp Business à un agent IA. Cet agent répond automatiquement aux questions de vos clients 24 h/24, en s'appuyant sur votre base de connaissances (PDF, DOCX, FAQ…), et vous alerte dès qu'un cas nécessite une intervention humaine.",
  },
  {
    q: "Ai-je besoin de compétences techniques pour démarrer ?",
    a: "Non. L'onboarding est conçu pour les non-techniques. Vous scannez un QR code, uploadez vos documents et activez le bot en moins de 15 minutes. Aucune ligne de code n'est requise.",
  },
  {
    q: "Quels formats de documents puis-je importer ?",
    a: "PDF, DOCX, TXT, CSV, images (OCR automatique) et archives ZIP. Xoli extrait, segmente et indexe automatiquement le contenu pour que le bot puisse répondre avec précision.",
  },
  {
    q: "Que se passe-t-il quand le bot ne sait pas répondre ?",
    a: "Si le niveau de confiance du modèle est en dessous du seuil que vous définissez, le bot propose au client de contacter un agent ou ouvre un ticket dans votre tableau de bord. Vous êtes notifié immédiatement.",
  },
  {
    q: "Mes données clients sont-elles sécurisées ?",
    a: "Absolument. Chaque tenant dispose d'un espace de données totalement isolé. Tout est chiffré au repos (AES-256) et en transit (TLS 1.2+).",
  },
  {
    q: "Puis-je connecter plusieurs numéros WhatsApp ?",
    a: "Oui. Selon votre plan, vous pouvez connecter plusieurs numéros et les gérer depuis un seul dashboard. Idéal si vous avez plusieurs marques ou points de service.",
  },
  {
    q: "Xoli fonctionne-t-il dans d'autres langues que le français ?",
    a: "Le bot détecte automatiquement la langue du message entrant et répond dans la même langue. Français, anglais, wolof, fon — si votre base de connaissances contient du contenu dans cette langue, le bot peut l'utiliser.",
  },
  {
    q: "Comment fonctionne la tarification ?",
    a: "Xoli propose des plans mensuels basés sur le volume de conversations et le nombre d'agents. Un essai gratuit de 14 jours est disponible sans carte bancaire. Consultez notre page Tarifs pour les détails.",
  },
]

export default function AboutPage() {
  return (
    <div className="bg-background">
      {/* ── Hero ── */}
      <section className="py-24 md:py-32">
        <div className="container px-4 md:px-6 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-primary bg-primary/10 px-4 py-1.5 rounded-full mb-8">
            <MessageCircleIcon size={16} />
            Support client réinventé
          </div>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-medium tracking-tight mb-8 text-foreground leading-[1.05]">
            Nous rendons WhatsApp{" "}
            <span className="text-primary">aussi puissant</span> que votre meilleur agent.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Xoli est née d'une conviction simple : les PME d'Afrique de l'Ouest méritent
            un support client automatisé, intelligent, et accessible — sans dépendre d'équipes
            techniques ou de budgets colossaux.
          </p>
        </div>
      </section>

      {/* ── Story ── */}
      <section className="py-24 bg-card">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6 text-foreground">
                Pourquoi Xoli ?
              </h2>
              <div className="space-y-5 text-muted-foreground text-lg leading-relaxed">
                <p>
                  En 2024, 68 % des clients en Afrique de l'Ouest préfèrent contacter les entreprises
                  via WhatsApp. Pourtant, la plupart des PME répondent encore manuellement, à toute heure,
                  avec des équipes déjà surchargées.
                </p>
                <p>
                  Nos fondateurs ont vécu ce problème de l'intérieur — en tant que clients frustrés
                  et en tant que gérants d'équipes support débordées. Ils ont décidé de construire
                  la solution qu'ils auraient voulu avoir.
                </p>
                <p>
                  Xoli connecte votre savoir métier (vos documents, FAQ, catalogue) à un moteur IA
                  qui répond, filtre et escalade avec la précision d'un agent humain — à la vitesse
                  d'un serveur.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "100+", label: "PME pilotes ciblées" },
                { value: "−40%", label: "Tickets humains en moins" },
                { value: "< 2s", label: "Temps de réponse moyen" },
                { value: "24/7", label: "Disponibilité garantie" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-background rounded-[1.5rem] p-8 flex flex-col justify-between aspect-square hover:shadow-md transition-shadow duration-200"
                >
                  <span className="text-4xl font-bold tracking-tight text-foreground">{stat.value}</span>
                  <span className="text-sm text-muted-foreground font-medium leading-tight">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="py-24">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-foreground">
              Ce en quoi nous croyons
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Quatre principes qui guident chaque décision produit et chaque ligne de code.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((v) => (
              <div key={v.title} className="bg-card rounded-[2rem] p-8 md:p-10 flex gap-6 hover:shadow-md transition-shadow duration-200">
                <div className="shrink-0 size-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <v.icon className="size-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-3 text-foreground">{v.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{v.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      {/* <section className="py-24 bg-background overflow-hidden">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-foreground mb-16">
            Notre équipe
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {team.map((member) => (
              <TeamCard key={member.name} {...member} />
            ))}
          </div>
        </div>
      </section> */}

      {/* ── FAQ ── */}
      <section id="faq" className="py-24">
        <div className="container px-4 md:px-6 max-w-3xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-foreground">
              Questions fréquentes
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Tout ce que vous devez savoir avant de commencer.
            </p>
          </div>
          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <details key={i} className="group bg-card rounded-[1.5rem] overflow-hidden hover:shadow-sm transition-shadow duration-200">
                <summary className="flex items-center justify-between gap-4 px-8 py-6 cursor-pointer list-none select-none">
                  <span className="font-semibold text-foreground text-lg">{faq.q}</span>
                  <ChevronDown className="size-5 text-muted-foreground shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="px-8 pb-7 text-muted-foreground leading-relaxed">{faq.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
