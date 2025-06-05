# Documentation XOLI - CRM WhatsApp IA

## Table des matières

1. [Introduction](#introduction)
2. [Aperçu du projet](#aperçu-du-projet)
3. [Stack technique](#stack-technique)
4. [Structure du projet](#structure-du-projet)
5. [Pages et navigation](#pages-et-navigation)
6. [Composants](#composants)
7. [Style](#style)
8. [Animations](#animations)
9. [Installation et configuration](#installation-et-configuration)
10. [Directives de développement](#directives-de-développement)

## Introduction

XOLI est un CRM conversationnel intégré à WhatsApp, combinant une API Python (PyWa) et un chatbot IA (Gemini) pour automatiser les interactions clients 24/7. Cette solution est destinée aux PME locales au Bénin, particulièrement dans les secteurs du transport, de la livraison et de la restauration.

### Fonctionnalités clés

- **CRM intégré à WhatsApp** : Gestion centralisée des interactions clients via WhatsApp
- **Chatbot IA 24/7** : Réponses automatisées aux questions fréquentes et gestion des réservations
- **Fonctionnalités avancées WhatsApp** : Intégration avec la géolocalisation, les catalogues de produits et les fonctionnalités de paiement de WhatsApp

## Aperçu du projet

Ce projet vise à fournir une solution pour les PME béninoises qui répond à :

- **Communication client inefficace** : Les entreprises utilisent massivement WhatsApp Business mais manquent d'outils pour gérer efficacement les interactions clients
- **Ressources humaines limitées** : La gestion manuelle des messages est chronophage et sujette à des erreurs
- **Absence de CRM adapté** : Il n'existe pas de solution CRM locale intégrée à WhatsApp adaptée aux besoins spécifiques des PME béninoises

Le modèle économique suit une approche freemium avec :
- Plan gratuit avec des fonctionnalités de base
- Abonnements payants à partir de 50 000 FCFA/mois
- Services complémentaires comme la personnalisation du chatbot et la formation des équipes

## Stack technique

- **Framework Frontend** : Next.js
- **Langage** : TypeScript
- **Style** : Tailwind CSS
- **Animations** : GSAP et Animations TailwindCSS
- **Composants UI** : Composants personnalisés avec primitives Radix UI
- **Tests** : Playwright

## Structure du projet

```
/app              # Routes de l'application Next.js
/components       # Composants UI réutilisables
  /ui             # Composants UI de base construits avec Radix UI
/hooks            # Hooks React personnalisés
/lib              # Fonctions utilitaires
/public           # Ressources statiques
/styles           # Styles globaux
/tests            # Tests automatisés
```

## Pages et navigation

### Pages publiques

#### Accueil (`/app/page.tsx`)
La page d'accueil principale présentant la solution XOLI. Comprend la section héro, les points forts des fonctionnalités, les tarifs et les éléments d'appel à l'action.

#### À propos (`/app/about/page.tsx`)
Informations sur l'entreprise, la mission et l'équipe derrière XOLI.

#### Connexion (`/app/login/page.tsx`)
Page d'authentification pour les utilisateurs existants.

#### Inscription (`/app/signup/page.tsx`)
Page d'inscription pour les nouveaux utilisateurs.

#### Support (`/app/support/page.tsx`)
Page de support public avec coordonnées et FAQ.

### Tableau de bord (Zone utilisateur authentifié)

Toutes les pages du tableau de bord nécessitent une authentification et sont accessibles sous la route `/dashboard`.

#### Tableau de bord principal (`/app/dashboard/page.tsx`)
Vue d'ensemble du compte de l'utilisateur avec les métriques clés et des raccourcis vers les principales fonctionnalités.

#### Analytique (`/app/dashboard/analytics/page.tsx`)
Visualisations de données et insights sur les interactions clients et les performances commerciales.

#### Facturation (`/app/dashboard/billing/page.tsx`)
Gestion des abonnements, historique des paiements et mises à niveau des forfaits.

#### Diffusion (`/app/dashboard/broadcast/page.tsx`)
Outil pour envoyer des messages de masse à des segments de clients.

#### Flux de chatbot (`/app/dashboard/chatbot-flows/page.tsx`)
Interface pour créer, modifier et gérer les flux de conversation du chatbot IA.

#### Entreprise (`/app/dashboard/company/page.tsx`)
Profil et paramètres de l'entreprise.

#### Contacts (`/app/dashboard/contacts/page.tsx`)
Gestion de la base de données des contacts clients.

#### Emplacements (`/app/dashboard/locations/page.tsx`)
Gestion des emplacements commerciaux pour les entreprises ayant plusieurs succursales.

#### Modèles de messages (`/app/dashboard/message-templates/page.tsx`)
Création et gestion de modèles de messages réutilisables.

#### Actions utilisateur (`/app/dashboard/user-actions/page.tsx`)
Surveillance et analyse des interactions et comportements des utilisateurs.

### Zone d'administration

Pages restreintes pour les administrateurs système, accessibles sous la route `/admin`.

#### Tableau de bord administrateur (`/app/admin/page.tsx`)
Vue d'ensemble de la plateforme avec des contrôles administratifs.

#### Gestion des entreprises (`/app/admin/companies/page.tsx`)
Interface pour gérer tous les comptes d'entreprise sur la plateforme.

#### Gestion des utilisateurs (`/app/admin/users/page.tsx`)
Interface pour gérer tous les comptes utilisateurs.

#### Gestion de la facturation (`/app/admin/billing/page.tsx`)
Outils administratifs pour gérer la facturation et les abonnements.

#### Intégrations (`/app/admin/integrations/page.tsx`)
Configuration des intégrations de services tiers.

#### Paramètres (`/app/admin/settings/page.tsx`)
Options de configuration à l'échelle du système.

#### Gestion du support (`/app/admin/support/page.tsx`)
Outils pour traiter les demandes de support client.

## Composants

### Composants de mise en page

#### En-tête (`/components/header.tsx`)
En-tête de navigation avec menu réactif, liens d'authentification et marque.

#### Pied de page (`/components/footer.tsx`)
Pied de page du site avec liens, coordonnées et informations légales.

#### Mise en page du tableau de bord (`/components/dashboard-layout.tsx`)
Wrapper de mise en page pour les pages du tableau de bord, comprend la navigation latérale et l'en-tête.

#### Mise en page administrateur (`/components/admin-layout.tsx`)
Wrapper de mise en page pour les pages d'administration avec une navigation spécialisée.

### Composants de la page d'accueil

#### Section héro (`/components/hero-section.tsx`)
Section d'introduction principale de la page d'accueil avec des éléments animés et un appel à l'action principal. Caractéristiques :
- Texte animé utilisant GSAP
- Éléments décoratifs flottants
- Section de statistiques partiellement visible en bas, nécessitant de faire défiler pour voir le contenu complet
- Animations de comptage de nombres de 0 à la valeur finale au défilement

#### Section fonctionnalités (`/components/features-section.tsx`)
Met en évidence les fonctionnalités clés de la plateforme XOLI.

#### Section tarifs (`/components/pricing-section.tsx`)
Affiche les différents forfaits d'abonnement et leurs caractéristiques.

#### Section témoignages (`/components/testimonials-section.tsx`)
Témoignages clients et histoires de réussite.

#### Section contact (`/components/contact-section.tsx`)
Formulaire de contact et informations.

#### Section CTA 1 (`/components/cta-section-1.tsx`)
Première section d'appel à l'action avec un message axé sur la conversion.

#### Section CTA 2 (`/components/cta-section-2.tsx`)
Section d'appel à l'action secondaire présentant un design de carte qui met en valeur la solution CRM WhatsApp XOLI avec :
- Éléments animés
- Visualisation dynamique de code QR
- Informations sur la fonctionnalité du chatbot 24/7
- Tarifs à partir de 50 000 FCFA/mois

### Composants UI

Le répertoire `/components/ui/` contient un ensemble complet de composants UI de base construits à l'aide des primitives Radix UI :

- **Éléments de formulaire** : Button, Checkbox, Input, Select, etc.
- **Éléments de mise en page** : Card, Dialog, Sheet, Tabs, etc.
- **Affichage des données** : Table, Accordion, Avatar, etc.
- **Feedback** : Toast, Alert, Progress, etc.
- **Navigation** : Sidebar, Navigation Menu, etc.

## Style

### Configuration Tailwind

Le projet utilise Tailwind CSS avec une configuration personnalisée (`tailwind.config.ts`) :

- **Couleurs personnalisées** :
  - Primaire : `#2a5c8c` (bleu)
  - Secondaire : `#5a716a` (vert-gris)

- **Animations personnalisées** :
  - Animations flottantes (float1 à float8)
  - Animations de glissement
  - Animations d'accordéon

### Styles globaux

Les styles globaux sont définis dans `/styles/globals.css` et incluent des variables CSS pour le thème.

### Styles d'animation

Les animations personnalisées sont définies dans `/styles/animations.css`.

## Animations

### Animations GSAP

Le projet utilise GSAP pour des animations avancées, particulièrement dans la section Héro :

- Animations d'entrée de texte
- Animations de comptage pour les statistiques
- Animations déclenchées au défilement

### Animations Tailwind

Tailwind CSS est étendu avec des keyframes personnalisés pour divers effets d'animation :

- Éléments flottants avec différents schémas de mouvement
- Animations d'entrée d'éléments
- États interactifs au survol et au focus

## Installation et configuration

### Prérequis

- Node.js (v16.x ou ultérieur)
- Gestionnaire de paquets pnpm

### Étapes d'installation

1. Cloner le dépôt
2. Installer les dépendances :
   ```
   pnpm install
   ```
3. Exécuter le serveur de développement :
   ```
   pnpm dev
   ```
4. Construire pour la production :
   ```
   pnpm build
   ```

## Directives de développement

### Organisation du code

- **Structure des composants** : Chaque composant doit être dans son propre fichier
- **Conventions de nommage** : Utiliser des noms descriptifs en PascalCase pour les composants
- **TypeScript** : Utiliser un typage approprié pour tous les composants et fonctions

### Bonnes pratiques de style

- Utiliser les classes Tailwind pour le style
- Éviter les styles en ligne
- Utiliser les couleurs du thème définies dans la configuration Tailwind
- Créer des modèles de composants réutilisables

### Directives d'animation

- Utiliser GSAP pour les animations complexes
- Utiliser les animations Tailwind pour les effets plus simples
- S'assurer que les animations sont performantes sur les appareils mobiles
- Fournir des alternatives à mouvement réduit

### Accessibilité

- Suivre les normes WCAG 2.1 AA
- Assurer une navigation appropriée au clavier
- Utiliser les attributs ARIA appropriés
- Tester avec des lecteurs d'écran

## Modèle économique

XOLI suit un modèle économique freemium :

### Plan gratuit
- Intégration WhatsApp de base
- Modèles de messages limités
- Fonctionnalités de chatbot basiques

### Plans payants (à partir de 50 000 FCFA/mois)
- Intégration WhatsApp complète
- Chatbot IA avancé
- Analytique client
- Utilisateurs multiples
- Diffusion de messages
- Intégrations personnalisées

### Services additionnels
- Personnalisation du chatbot
- Formation des équipes
- Analyse de données
- Support d'implémentation

## Marché cible

- **Principal** : PME au Bénin (particulièrement Cotonou)
- **Industries** : Transport (Yango, Gozem), Services de livraison, Restaurants
- **Secondaire** : Expansion vers d'autres marchés d'Afrique de l'Ouest

---

© 2025 XOLI CRM WhatsApp IA. Tous droits réservés.
