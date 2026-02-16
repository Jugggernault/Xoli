import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const quotes = [
  {
    quote: "Xoli a radicalement transformé notre boutique. Nos clients obtiennent des réponses instantanées sur WhatsApp à toute heure, ce qui a doublé nos ventes le mois dernier !",
    author: "Ayodele B.",
    role: "Gérant, Boutique Éclat",
    companyLogo: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/logos/astro-wordmark.svg",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ayodele"
  },
  {
    quote: "L'upload de notre base de connaissances en PDF a été un jeu d'enfant. Le bot traite désormais 80% des FAQ, libérant mon équipe pour les cas complexes.",
    author: "Kouassi D.",
    role: "Responsable Support, LogiPass",
    companyLogo: "https://deifkwefumgah.cloudfront.net/shadcnblocks/block/logos/figma-wordmark.svg",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Kouassi"
  }
]

const metrics = [
  {
    value: "-45%",
    label: "Volume de tickets humains",
    description: "Réduction drastique de la charge de travail support",
    bgClass: "bg-[#e2eccd]", // Light green/yellowish topography
    bgImage: "https://www.transparenttextures.com/patterns/cubes.png"
  },
  {
    value: "24h/24",
    label: "Disponibilité Client",
    description: "Service client automatisé sans interruption",
    bgClass: "bg-[#d0eef2]", // Light blue topography
    bgImage: "https://www.transparenttextures.com/patterns/cubes.png"
  },
  {
    value: "< 2s",
    label: "Temps de réponse Bot",
    description: "Une instantanéité qui ravit vos utilisateurs",
    bgClass: "bg-[#efdfcc]", // Light peach/tan topography
    bgImage: "https://www.transparenttextures.com/patterns/cubes.png"
  }
]

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-24 bg-white dark:bg-background">
      <div className="container px-4 md:px-6">
        <div className="mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Ce que les gens pensent
          </h2>
          <p className="max-w-xl text-muted-foreground text-lg">
            Transformez votre go-to-market avec un routage plus intelligent, des intentions exploitables et une planification accélérée.
          </p>
        </div>

        {/* Quotes Row */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {quotes.map((q, i) => (
            <div key={i} className="bg-muted/40 rounded-[2rem] p-8 md:p-10 flex flex-col justify-between min-h-[280px]">
              <p className="text-xl md:text-2xl font-medium leading-relaxed text-foreground">
                "{q.quote}"
              </p>
              <div className="mt-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="size-10 border border-background">
                    <AvatarImage src={q.avatar} />
                    <AvatarFallback>{q.author[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-sm font-semibold">{q.author}</div>
                    <div className="text-xs text-muted-foreground">{q.role}</div>
                  </div>
                </div>
                <img src={q.companyLogo} alt="Company" className="h-6 w-auto opacity-70 dark:invert" />
              </div>
            </div>
          ))}
        </div>

        {/* Metrics Row */}
        <div className="grid md:grid-cols-3 gap-6">
          {metrics.map((m, i) => (
            <div 
              key={i} 
              className={`relative overflow-hidden rounded-[2rem] p-8 md:p-10 aspect-[4/3] flex flex-col justify-between ${m.bgClass}`}
              style={{ backgroundImage: `url(${m.bgImage})`, backgroundBlendMode: 'overlay' }}
            >
              <div>
                <div className="text-6xl font-bold tracking-tighter text-black/90 mb-2">{m.value}</div>
                <div className="text-sm font-medium text-black/60 uppercase tracking-wide">{m.label}</div>
              </div>
              <div className="text-lg font-bold text-black/90 leading-tight">
                {m.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

