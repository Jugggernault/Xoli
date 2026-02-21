export const PRICING_PLANS = [
  {
    name: "Indépendant",
    price: 29,
    description: "Parfait pour découvrir Xoli et automatiser vos premiers messages.",
    buttonTarget: "/signup",
    features: [
        "Licence utilisateur unique",
        "Modèles standards",
        "Support 24/7"
    ]
  },
  {
    name: "Organisation",
    price: 99,
    description: "La solution complète pour les équipes qui veulent passer à la vitesse supérieure.",
    buttonTarget: "/signup?plan=pro",
    features: [
        "Tout du plan Indépendant",
        "Gestion des membres",
        "Support prioritaire",
    ]
  },
];

export const PRICING_FEATURES = [
  {
    category: "Fonctionnalités Clés",
    items: [
      {
        name: "Licence",
        tooltip: "Nombre d'utilisateurs inclus.",
        tiers: { "indépendant": "1", "organisation": "Illimité" },
      },
      {
        name: "Projets illimités",
        tooltip: "Créez autant de projets que nécessaire.",
        tiers: { "indépendant": true, "organisation": true },
      },
      {
        name: "Permissions personnalisées",
        tooltip: "Définissez des permissions granulaires pour les membres de l'équipe.",
        tiers: { "indépendant": false, "organisation": true },
      },
      {
        name: "Membres d'équipe",
        tooltip: "Invitez des membres de l'équipe à collaborer.",
        tiers: { "indépendant": false, "organisation": true },
      },
      {
        name: "Modèles standards",
        tooltip: "Accès à la bibliothèque de modèles standards.",
        tiers: { "indépendant": true, "organisation": true },
      },
    ],
  },
  {
    category: "Rapports",
    items: [
      {
        name: "Rapports basiques",
        tooltip: "Accédez aux métriques de performance standard.",
        tiers: { "indépendant": true, "organisation": true },
      },
      {
        name: "Rapports avancés",
        tooltip: "Analysez en profondeur les tendances.",
        tiers: { "indépendant": false, "organisation": true },
      },
      {
        name: "Export de données",
        tooltip: "Exportez vos données en CSV ou Excel.",
        tiers: { "indépendant": false, "organisation": true },
      },
    ],
  },
  {
    category: "Support",
    items: [
      {
        name: "Support 24/7",
        tooltip: "Assistance par chat et email.",
        tiers: { "indépendant": true, "organisation": true },
      },
      {
        name: "Support prioritaire",
        tooltip: "Temps de réponse garanti < 2h.",
        tiers: { "indépendant": false, "organisation": true },
      },
      {
        name: "Onboarding dédié",
        tooltip: "Aide à la configuration initiale.",
        tiers: { "indépendant": false, "organisation": true },
      },
    ],
  },
];
