'use client'

import { useState } from 'react'

export default function Audience() {
  const cards = [
    {
      src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'%3E%3Crect fill='%23FF6B6B' width='500' height='500'/%3E%3Ccircle cx='250' cy='250' r='100' fill='%23FFE66D' opacity='0.8'/%3E%3Ctext x='250' y='270' text-anchor='middle' font-size='48' font-family='sans-serif' fill='%23000' font-weight='bold'%3E👩%3C/text%3E%3C/svg%3E",
      title: "Petite Commerçante",
      category: "E-commerce",
      description: "Gérez votre boutique en ligne et offrez un support 24/7 via WhatsApp pour fidéliser vos clients.",
    },
    {
      src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'%3E%3Crect fill='%234ECDC4' width='500' height='500'/%3E%3Ccircle cx='250' cy='250' r='100' fill='%23FFE66D' opacity='0.8'/%3E%3Ctext x='250' y='270' text-anchor='middle' font-size='48' font-family='sans-serif' fill='%23000' font-weight='bold'%3E🍕%3C/text%3E%3C/svg%3E",
      title: "Restaurant & Restauration",
      category: "Restauration",
      description: "Automatisez les commandes, les réservations et les demandes de clients directement sur WhatsApp.",
    },
    {
      src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'%3E%3Crect fill='%239B59B6' width='500' height='500'/%3E%3Ccircle cx='250' cy='250' r='100' fill='%23FFE66D' opacity='0.8'/%3E%3Ctext x='250' y='270' text-anchor='middle' font-size='48' font-family='sans-serif' fill='%23000' font-weight='bold'%3E🚚%3C/text%3E%3C/svg%3E",
      title: "Services de Livraison",
      category: "Logistique",
      description: "Suivez vos commandes en temps réel et répondez aux clients avec des mises à jour instantanées.",
    },
    {
      src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'%3E%3Crect fill='%231ABC9C' width='500' height='500'/%3E%3Ccircle cx='250' cy='250' r='100' fill='%23FFE66D' opacity='0.8'/%3E%3Ctext x='250' y='270' text-anchor='middle' font-size='48' font-family='sans-serif' fill='%23000' font-weight='bold'%3E🏢%3C/text%3E%3C/svg%3E",
      title: "PME & Startups",
      category: "Business",
      description: "Scalabilisez votre support sans augmenter vos coûts. Intégrez Xoli en quelques minutes.",
    },
    {
      src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'%3E%3Crect fill='%232C3E50' width='500' height='500'/%3E%3Ccircle cx='250' cy='250' r='100' fill='%23FFE66D' opacity='0.8'/%3E%3Ctext x='250' y='270' text-anchor='middle' font-size='48' font-family='sans-serif' fill='%23fff' font-weight='bold'%3E🏭%3C/text%3E%3C/svg%3E",
      title: "Grandes Entreprises",
      category: "Entreprise",
      description: "Déployez Xoli sur plusieurs équipes et canaux. API complète et support dédié inclus.",
    },
    {
      src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'%3E%3Crect fill='%23E74C3C' width='500' height='500'/%3E%3Ccircle cx='250' cy='250' r='100' fill='%23FFE66D' opacity='0.8'/%3E%3Ctext x='250' y='270' text-anchor='middle' font-size='48' font-family='sans-serif' fill='%23000' font-weight='bold'%3E🏥%3C/text%3E%3C/svg%3E",
      title: "Santé & Services",
      category: "Services",
      description: "Automatisez les rendez-vous, les rappels et le support patient sur WhatsApp de manière sécurisée.",
    },
  ]

  return (
    <section className="w-full py-20 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 items-start">
          
          {/* Left Content - Sticky */}
          <div className="w-full lg:w-1/3 lg:sticky lg:top-32">
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
              Xoli pour Tous
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Que vous soyez une petite boutique ou une grande entreprise, Xoli s'adapte à vos besoins avec des solutions sur mesure pour chaque secteur.
            </p>
          </div>

          {/* Right Content - Grid */}
          <div className="w-full lg:w-2/3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cards.map((card, index) => (
                <AudienceCard key={index} card={card} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AudienceCard({ card, index }: { card: any; index: number }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className="relative h-96 rounded-xl overflow-hidden group cursor-pointer w-full shadow-lg"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background image */}
      <img
        src={card.src}
        alt={card.title}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
      />

      {/* Dark overlay on hover */}
      <div
        className={`absolute inset-0 bg-black transition-opacity duration-300 ${
          isHovered ? 'opacity-60' : 'opacity-0'
        }`}
      />

      {/* Content always visible */}
      <div className="absolute inset-0 flex flex-col justify-end p-6">
        <h3 className="text-2xl font-bold text-white mb-1">{card.title}</h3>
        <p className="text-sm text-gray-300 mb-3">{card.category}</p>

        {/* Description appears on hover */}
        <div
          className={`transition-all duration-300 overflow-hidden ${
            isHovered ? 'opacity-100 max-h-24' : 'opacity-0 max-h-0'
          }`}
        >
          <p className="text-sm text-gray-100 leading-relaxed">
            {card.description}
          </p>
        </div>
      </div>
    </div>
  )
}
