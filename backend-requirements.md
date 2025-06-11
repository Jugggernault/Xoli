# Exigences d'API Backend pour XOLI - MVP

Ce document détaille les routes d'API nécessaires pour que le frontend XOLI fonctionne correctement. Il sert de spécification pour le développement du backend MVP.

## Table des matières

1. [Architecture générale](#architecture-générale)
2. [Priorités de développement](#priorités-de-développement)
3. [Points de terminaison d'authentification](#points-de-terminaison-dauthentification)
4. [Points de terminaison entreprise](#points-de-terminaison-entreprise)
5. [Points de terminaison WhatsApp](#points-de-terminaison-whatsapp)
6. [Points de terminaison du chatbot](#points-de-terminaison-du-chatbot)
7. [Points de terminaison analytiques](#points-de-terminaison-analytiques)
8. [Points de terminaison administratifs](#points-de-terminaison-administratifs)
9. [Points de terminaison de facturation](#points-de-terminaison-de-facturation)
10. [Points de terminaison des actions utilisateur](#points-de-terminaison-des-actions-utilisateur)
11. [Points de terminaison des modèles de messages](#points-de-terminaison-des-modèles-de-messages)

## Architecture générale

L'API XOLI suit une architecture RESTful avec les caractéristiques suivantes :

- **Base URL** : `https://api.xoli.tech/v1`
- **Format de communication** : JSON
- **Authentification** : JWT (JSON Web Tokens)
- **Gestion des erreurs** : Réponses standardisées avec codes d'état HTTP appropriés

## Priorités de développement

### 🟢 **PRIORITÉ 1 - MVP Core (Semaines 1-2)**
- Authentification et gestion des entreprises
- Configuration WhatsApp de base
- Modèles de messages simples
- Actions utilisateur basiques
- Analytics de base

### 🟡 **PRIORITÉ 2 - Fonctionnalités avancées (Semaines 3-4)**
- Chatbot flows
- Broadcast messages
- Intégrations avancées
- Analytics détaillées

### 🔴 **PRIORITÉ 3 - Administration (Semaines 5-6)**
- Panel d'administration
- Gestion des tickets support
- Facturation avancée

## Points de terminaison d'authentification

> **Note importante** : XOLI utilise un modèle avec un seul compte par entreprise. L'authentification concerne donc l'entreprise entière et non des utilisateurs individuels.

### `/auth/register`
- **Méthode** : POST
- **Description** : Enregistrer une nouvelle entreprise
- **Corps de la requête** :
  ```json
  {
    "companyName": "string",
    "sector": "string",
    "address": "string", 
    "phone": "string",
    "email": "string",
    "password": "string"
  }
  ```
- **Réponse** : Token JWT et informations de l'entreprise

### `/auth/login`
- **Méthode** : POST
- **Description** : Authentifier une entreprise existante
- **Corps de la requête** :
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```
- **Réponse** : Token JWT et informations de l'entreprise

### `/auth/refresh`
- **Méthode** : POST
- **Description** : Rafraîchir le token JWT
- **Corps de la requête** :
  ```json
  {
    "refreshToken": "string"
  }
  ```
- **Réponse** : Nouveau token JWT

### `/auth/reset-password`
- **Méthode** : POST
- **Description** : Demander une réinitialisation de mot de passe
- **Corps de la requête** :
  ```json
  {
    "email": "string"
  }
  ```

### `/auth/reset-password-confirm`
- **Méthode** : POST
- **Description** : Confirmer une réinitialisation de mot de passe
- **Corps de la requête** :
  ```json
  {
    "token": "string",
    "newPassword": "string"
  }
  ```

## Points de terminaison entreprise

### `/company/me`
- **Méthode** : GET
- **Description** : Obtenir les détails de l'entreprise connectée

### `/company/me`
- **Méthode** : PUT
- **Description** : Mettre à jour les détails de l'entreprise
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "industry": "string",
    "description": "string",
    "website": "string",
    "email": "string",
    "phone": "string",
    "address": "string",
    "employees": "string",
    "founded": "string",
    "revenue": "string",
    "logo": "string"
  }
  ```

### `/company/me/catalog`
- **Méthode** : GET
- **Description** : Obtenir le catalogue de produits/services de l'entreprise

### `/company/me/catalog`
- **Méthode** : POST
- **Description** : Ajouter un nouveau produit/service au catalogue
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "description": "string",
    "price": "string",
    "category": "string"
  }
  ```

### `/company/me/catalog/{productId}`
- **Méthode** : PUT
- **Description** : Mettre à jour un produit/service existant
- **Paramètre de chemin** : `productId`
- **Corps de la requête** : Données du produit à mettre à jour

### `/company/me/catalog/{productId}`
- **Méthode** : DELETE
- **Description** : Supprimer un produit/service
- **Paramètre de chemin** : `productId`

### `/company/me/documents`
- **Méthode** : GET
- **Description** : Obtenir tous les documents de l'entreprise
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page

### `/company/me/documents/upload`
- **Méthode** : POST
- **Description** : Télécharger un nouveau document
- **Corps de la requête** : Formulaire multipart avec fichier

### `/company/me/documents/{documentId}`
- **Méthode** : DELETE
- **Description** : Supprimer un document
- **Paramètre de chemin** : `documentId`

## Points de terminaison WhatsApp

### `/whatsapp/setup`
- **Méthode** : POST
- **Description** : Configurer l'intégration WhatsApp Business
- **Corps de la requête** :
  ```json
  {
    "phoneNumberId": "string",
    "accessToken": "string",
    "webhookVerifyToken": "string"
  }
  ```

### `/whatsapp/status`
- **Méthode** : GET
- **Description** : Vérifier l'état de la connexion WhatsApp

### `/whatsapp/metrics`
- **Méthode** : GET
- **Description** : Obtenir les métriques principales de WhatsApp (conversations totales, contacts actifs, taux de réponse)
- **Paramètres de requête** :
  - `timeRange`: "24h" | "7d" | "30d" | "custom"
  - `startDate`: Date ISO (si timeRange est "custom")
  - `endDate`: Date ISO (si timeRange est "custom")

### `/whatsapp/contacts`
- **Méthode** : GET
- **Description** : Obtenir tous les contacts WhatsApp
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `search` : terme de recherche

### `/whatsapp/contacts/{contactId}`
- **Méthode** : GET
- **Description** : Obtenir les détails d'un contact WhatsApp spécifique
- **Paramètre de chemin** : `contactId`

### `/whatsapp/contacts/{contactId}`
- **Méthode** : PUT
- **Description** : Mettre à jour les informations d'un contact WhatsApp
- **Paramètre de chemin** : `contactId`
- **Corps de la requête** : Données du contact à mettre à jour

### `/whatsapp/messages`
- **Méthode** : GET
- **Description** : Obtenir l'historique des messages
- **Paramètres de requête** :
  - `contactId` : ID du contact
  - `page` : numéro de page
  - `limit` : limite par page
  - `startDate` : filtre de date de début
  - `endDate` : filtre de date de fin

### `/whatsapp/messages`
- **Méthode** : POST
- **Description** : Envoyer un nouveau message WhatsApp
- **Corps de la requête** :
  ```json
  {
    "contactId": "string",
    "type": "text|image|document|template",
    "content": "string",
    "mediaUrl": "string",
    "templateName": "string",
    "templateParams": ["string"]
  }
  ```

### `/whatsapp/templates`
- **Méthode** : GET
- **Description** : Obtenir tous les modèles de message approuvés
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page

### `/whatsapp/templates`
- **Méthode** : POST
- **Description** : Soumettre un nouveau modèle de message pour approbation
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "category": "string",
    "language": "string",
    "components": [
      {
        "type": "HEADER|BODY|FOOTER|BUTTONS",
        "text": "string",
        "format": "TEXT|IMAGE|DOCUMENT|VIDEO",
        "buttons": [
          {
            "type": "QUICK_REPLY|URL",
            "text": "string",
            "url": "string"
          }
        ]
      }
    ]
  }
  ```

### `/whatsapp/broadcasts`
- **Méthode** : GET
- **Description** : Obtenir toutes les campagnes de diffusion de messages
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `status` : filtre de statut

### `/whatsapp/broadcasts`
- **Méthode** : POST
- **Description** : Créer une nouvelle campagne de diffusion de messages
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "templateId": "string",
    "recipientFilter": {
      "tags": ["string"],
      "location": "string",
      "lastInteraction": "string",
      "customFilters": {}
    },
    "scheduledTime": "string",
    "templateParams": ["string"]
  }
  ```

### `/whatsapp/broadcasts/{broadcastId}`
- **Méthode** : GET
- **Description** : Obtenir les détails d'une campagne de diffusion
- **Paramètre de chemin** : `broadcastId`

### `/whatsapp/broadcasts/{broadcastId}/status`
- **Méthode** : GET
- **Description** : Obtenir les statistiques d'une campagne de diffusion
- **Paramètre de chemin** : `broadcastId`

### `/whatsapp/recent-activity`
- **Méthode** : GET
- **Description** : Obtenir les activités récentes (messages, statuts)
- **Paramètres de requête** :
  - `limit` : nombre d'activités à retourner
  - `types`: types d'activités (message, status_change, etc.)

## Points de terminaison du chatbot

### `/chatbot/flows`
- **Méthode** : GET
- **Description** : Obtenir tous les flux de conversation du chatbot
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page

### `/chatbot/flows`
- **Méthode** : POST
- **Description** : Créer un nouveau flux de conversation
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "description": "string",
    "isActive": "boolean",
    "trigger": {
      "type": "keyword|intent|menu",
      "value": "string"
    },
    "nodes": [
      {
        "id": "string",
        "type": "message|question|condition|action",
        "content": "string",
        "options": [],
        "next": "string"
      }
    ]
  }
  ```

### `/chatbot/flows/{flowId}`
- **Méthode** : GET
- **Description** : Obtenir les détails d'un flux de conversation
- **Paramètre de chemin** : `flowId`

### `/chatbot/flows/{flowId}`
- **Méthode** : PUT
- **Description** : Mettre à jour un flux de conversation
- **Paramètre de chemin** : `flowId`
- **Corps de la requête** : Données du flux à mettre à jour

### `/chatbot/flows/{flowId}`
- **Méthode** : DELETE
- **Description** : Supprimer un flux de conversation
- **Paramètre de chemin** : `flowId`

### `/chatbot/settings`
- **Méthode** : GET
- **Description** : Obtenir les paramètres généraux du chatbot

### `/chatbot/settings`
- **Méthode** : PUT
- **Description** : Mettre à jour les paramètres du chatbot
- **Corps de la requête** :
  ```json
  {
    "welcomeMessage": "string",
    "offlineMessage": "string",
    "fallbackMessage": "string",
    "businessHoursOnly": "boolean",
    "enableAI": "boolean",
    "aiModel": "string",
    "aiTemperature": "number",
    "aiKnowledgeBase": ["string"]
  }
  ```

### `/chatbot/test`
- **Méthode** : POST
- **Description** : Tester le chatbot avec une entrée utilisateur
- **Corps de la requête** :
  ```json
  {
    "message": "string",
    "conversationId": "string"
  }
  ```

## Points de terminaison analytiques

### `/analytics/overview`
- **Méthode** : GET
- **Description** : Obtenir une vue d'ensemble des statistiques
- **Paramètres de requête** :
  - `timeRange`: "24h" | "7d" | "30d" | "custom"
  - `startDate` : date de début de la période (si timeRange est "custom")
  - `endDate` : date de fin de la période (si timeRange est "custom")

### `/analytics/messages`
- **Méthode** : GET
- **Description** : Obtenir des statistiques détaillées sur les messages
- **Paramètres de requête** :
  - `startDate` : date de début de la période
  - `endDate` : date de fin de la période
  - `groupBy` : regrouper par day|week|month

### `/analytics/contacts`
- **Méthode** : GET
- **Description** : Obtenir des statistiques sur les contacts
- **Paramètres de requête** :
  - `startDate` : date de début de la période
  - `endDate` : date de fin de la période

### `/analytics/chatbot`
- **Méthode** : GET
- **Description** : Obtenir des statistiques sur les performances du chatbot
- **Paramètres de requête** :
  - `startDate` : date de début de la période
  - `endDate` : date de fin de la période

### `/analytics/broadcasts`
- **Méthode** : GET
- **Description** : Obtenir des statistiques sur les campagnes de diffusion
- **Paramètres de requête** :
  - `startDate` : date de début de la période
  - `endDate` : date de fin de la période

### `/analytics/export`
- **Méthode** : POST
- **Description** : Exporter des données analytiques
- **Corps de la requête** :
  ```json
  {
    "dataType": "messages|contacts|chatbot|broadcasts",
    "format": "csv|xlsx|json",
    "startDate": "string",
    "endDate": "string",
    "filters": {}
  }
  ```

## Points de terminaison des actions utilisateur

### `/user-actions`
- **Méthode** : GET
- **Description** : Obtenir toutes les actions définies par l'entreprise
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `category` : filtrer par catégorie
  - `status` : filtrer par statut

### `/user-actions`
- **Méthode** : POST
- **Description** : Créer une nouvelle action utilisateur
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "description": "string",
    "category": "reservation|livraison|support|vente",
    "priority": "Urgent|Normal|Bas",
    "requiresApproval": "boolean",
    "autoResponse": "boolean",
    "linkedTemplates": ["number"],
    "fields": [
      {
        "name": "string",
        "label": "string",
        "type": "text|textarea|date|time|select",
        "required": "boolean",
        "options": ["string"]
      }
    ]
  }
  ```

### `/user-actions/{actionId}`
- **Méthode** : GET
- **Description** : Obtenir les détails d'une action
- **Paramètre de chemin** : `actionId`

### `/user-actions/{actionId}`
- **Méthode** : PUT
- **Description** : Mettre à jour une action
- **Paramètre de chemin** : `actionId`
- **Corps de la requête** : Données de l'action à mettre à jour

### `/user-actions/{actionId}`
- **Méthode** : DELETE
- **Description** : Supprimer une action
- **Paramètre de chemin** : `actionId`

### `/user-actions/requests`
- **Méthode** : GET
- **Description** : Obtenir toutes les demandes d'actions soumises par les utilisateurs
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `status` : filtrer par statut
  - `priority` : filtrer par priorité

### `/user-actions/requests/{requestId}`
- **Méthode** : GET
- **Description** : Obtenir les détails d'une demande d'action
- **Paramètre de chemin** : `requestId`

### `/user-actions/requests/{requestId}/approve`
- **Méthode** : POST
- **Description** : Approuver une demande d'action
- **Paramètre de chemin** : `requestId`
- **Corps de la requête** :
  ```json
  {
    "responseMessage": "string",
    "templateId": "number"
  }
  ```

### `/user-actions/requests/{requestId}/reject`
- **Méthode** : POST
- **Description** : Rejeter une demande d'action
- **Paramètre de chemin** : `requestId`
- **Corps de la requête** :
  ```json
  {
    "responseMessage": "string",
    "templateId": "number",
    "reason": "string"
  }
  ```

## Points de terminaison des modèles de messages

### `/message-templates`
- **Méthode** : GET
- **Description** : Obtenir tous les modèles de messages de l'entreprise
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `category` : filtrer par catégorie
  - `search` : terme de recherche

### `/message-templates`
- **Méthode** : POST
- **Description** : Créer un nouveau modèle de message
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "category": "accueil|service|vente|support|approbation|rejet",
    "content": "string",
    "linkedActions": ["string"]
  }
  ```

### `/message-templates/{templateId}`
- **Méthode** : GET
- **Description** : Obtenir les détails d'un modèle de message
- **Paramètre de chemin** : `templateId`

### `/message-templates/{templateId}`
- **Méthode** : PUT
- **Description** : Mettre à jour un modèle de message
- **Paramètre de chemin** : `templateId`
- **Corps de la requête** : Données du modèle à mettre à jour

### `/message-templates/{templateId}`
- **Méthode** : DELETE
- **Description** : Supprimer un modèle de message
- **Paramètre de chemin** : `templateId`

### `/message-templates/{templateId}/duplicate`
- **Méthode** : POST
- **Description** : Dupliquer un modèle de message
- **Paramètre de chemin** : `templateId`

### `/message-templates/{templateId}/test`
- **Méthode** : POST
- **Description** : Tester un modèle de message
- **Paramètre de chemin** : `templateId`
- **Corps de la requête** :
  ```json
  {
    "contactId": "string",
    "parameters": {}
  }
  ```

## Points de terminaison administratifs

Ces points de terminaison sont accessibles uniquement pour les administrateurs système.

### `/admin/companies`
- **Méthode** : GET
- **Description** : Obtenir toutes les entreprises
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `search` : terme de recherche
  - `status` : filtrer par statut

### `/admin/companies/{companyId}`
- **Méthode** : GET
- **Description** : Obtenir les détails d'une entreprise
- **Paramètre de chemin** : `companyId`

### `/admin/companies/{companyId}`
- **Méthode** : PUT
- **Description** : Mettre à jour une entreprise
- **Paramètre de chemin** : `companyId`
- **Corps de la requête** : Données de l'entreprise à mettre à jour

### `/admin/companies/{companyId}/status`
- **Méthode** : PUT
- **Description** : Mettre à jour le statut d'une entreprise
- **Paramètre de chemin** : `companyId`
- **Corps de la requête** :
  ```json
  {
    "status": "active|suspended|deactivated",
    "reasonCode": "string",
    "notes": "string"
  }
  ```

### `/admin/settings`
- **Méthode** : GET
- **Description** : Obtenir les paramètres système

### `/admin/settings`
- **Méthode** : PUT
- **Description** : Mettre à jour les paramètres système
- **Corps de la requête** : Paramètres système à mettre à jour

### `/admin/whatsapp-templates`
- **Méthode** : GET
- **Description** : Obtenir tous les modèles WhatsApp soumis pour approbation
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `status` : filtrer par statut

### `/admin/whatsapp-templates/{templateId}/approve`
- **Méthode** : PUT
- **Description** : Approuver un modèle WhatsApp
- **Paramètre de chemin** : `templateId`

### `/admin/whatsapp-templates/{templateId}/reject`
- **Méthode** : PUT
- **Description** : Rejeter un modèle WhatsApp
- **Paramètre de chemin** : `templateId`
- **Corps de la requête** :
  ```json
  {
    "reason": "string"
  }
  ```

### `/admin/support-tickets`
- **Méthode** : GET
- **Description** : Obtenir tous les tickets de support
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `status` : filtrer par statut
  - `priority` : filtrer par priorité

### `/admin/support-tickets/{ticketId}`
- **Méthode** : GET
- **Description** : Obtenir les détails d'un ticket de support
- **Paramètre de chemin** : `ticketId`

### `/admin/support-tickets/{ticketId}`
- **Méthode** : PUT
- **Description** : Mettre à jour un ticket de support
- **Paramètre de chemin** : `ticketId`
- **Corps de la requête** : Données du ticket à mettre à jour

### `/admin/support-tickets/{ticketId}/reply`
- **Méthode** : POST
- **Description** : Répondre à un ticket de support
- **Paramètre de chemin** : `ticketId`
- **Corps de la requête** :
  ```json
  {
    "content": "string"
  }
  ```

### `/admin/users`
- **Méthode** : GET
- **Description** : Obtenir tous les utilisateurs administrateurs
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `search` : terme de recherche
  - `role` : filtrer par rôle

### `/admin/users`
- **Méthode** : POST
- **Description** : Créer un nouvel utilisateur administrateur
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "email": "string",
    "role": "Super Admin|Admin|Support Manager|Developer",
    "permissions": ["string"]
  }
  ```

### `/admin/users/{userId}`
- **Méthode** : PUT
- **Description** : Mettre à jour un utilisateur administrateur
- **Paramètre de chemin** : `userId`
- **Corps de la requête** : Données de l'utilisateur à mettre à jour

### `/admin/users/{userId}`
- **Méthode** : DELETE
- **Description** : Supprimer un utilisateur administrateur
- **Paramètre de chemin** : `userId`

## Points de terminaison de facturation

### `/billing/plans`
- **Méthode** : GET
- **Description** : Obtenir tous les plans disponibles

### `/billing/subscription`
- **Méthode** : GET
- **Description** : Obtenir les détails de l'abonnement actuel

### `/billing/subscription`
- **Méthode** : PUT
- **Description** : Changer de plan d'abonnement
- **Corps de la requête** :
  ```json
  {
    "planId": "string"
  }
  ```

### `/billing/payment-methods`
- **Méthode** : GET
- **Description** : Obtenir toutes les méthodes de paiement enregistrées

### `/billing/payment-methods`
- **Méthode** : POST
- **Description** : Ajouter une nouvelle méthode de paiement
- **Corps de la requête** :
  ```json
  {
    "type": "card|mobile_money|bank",
    "details": {
      // détails spécifiques au type de paiement
    }
  }
  ```

### `/billing/payment-methods/{paymentMethodId}`
- **Méthode** : DELETE
- **Description** : Supprimer une méthode de paiement
- **Paramètre de chemin** : `paymentMethodId`

### `/billing/invoices`
- **Méthode** : GET
- **Description** : Obtenir toutes les factures
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `startDate` : filtre de date de début
  - `endDate` : filtre de date de fin

### `/billing/invoices/{invoiceId}`
- **Méthode** : GET
- **Description** : Obtenir une facture spécifique
- **Paramètre de chemin** : `invoiceId`

### `/billing/invoices/{invoiceId}/pdf`
- **Méthode** : GET
- **Description** : Télécharger une facture au format PDF
- **Paramètre de chemin** : `invoiceId`

### `/billing/usage`
- **Méthode** : GET
- **Description** : Obtenir les statistiques d'utilisation actuelles
- **Réponse** :
  ```json
  {
    "messages": {
      "current": "number",
      "limit": "number"
    },
    "whatsappNumbers": {
      "current": "number",
      "limit": "number"
    },
    "teamMembers": {
      "current": "number",
      "limit": "number"
    }
  }
  ```

## Points de terminaison pour les plans tarifaires (Admin)

### `/admin/billing/plans`
- **Méthode** : GET
- **Description** : Obtenir tous les plans tarifaires
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page

### `/admin/billing/plans`
- **Méthode** : POST
- **Description** : Créer un nouveau plan tarifaire
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "description": "string",
    "price": "number",
    "currency": "string",
    "billingPeriod": "monthly|yearly",
    "features": ["string"],
    "isActive": "boolean",
    "isPopular": "boolean",
    "maxUsers": "number",
    "maxMessages": "number"
  }
  ```

### `/admin/billing/plans/{planId}`
- **Méthode** : PUT
- **Description** : Mettre à jour un plan tarifaire
- **Paramètre de chemin** : `planId`
- **Corps de la requête** : Données du plan à mettre à jour

### `/admin/billing/plans/{planId}`
- **Méthode** : DELETE
- **Description** : Supprimer un plan tarifaire
- **Paramètre de chemin** : `planId`

### `/admin/billing/payment-methods`
- **Méthode** : GET
- **Description** : Obtenir toutes les méthodes de paiement configurées

### `/admin/billing/payment-methods`
- **Méthode** : POST
- **Description** : Ajouter une nouvelle méthode de paiement
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "processorFee": "string",
    "description": "string",
    "isActive": "boolean"
  }
  ```

### `/admin/billing/payment-methods/{methodId}`
- **Méthode** : PUT
- **Description** : Mettre à jour une méthode de paiement
- **Paramètre de chemin** : `methodId`
- **Corps de la requête** : Données de la méthode à mettre à jour

### `/admin/billing/payment-methods/{methodId}`
- **Méthode** : DELETE
- **Description** : Supprimer une méthode de paiement
- **Paramètre de chemin** : `methodId`

### `/admin/billing/transactions`
- **Méthode** : GET
- **Description** : Obtenir toutes les transactions
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page
  - `search` : terme de recherche
  - `status` : filtrer par statut

---

## Notes importantes pour le développement

### 1. **Gestion des erreurs**
Toutes les réponses d'erreur doivent suivre ce format :
```json
{
  "error": {
    "code": "string",
    "message": "string",
    "details": {}
  }
}
```

### 2. **Pagination**
Toutes les listes doivent supporter la pagination avec ces paramètres :
- `page` : numéro de page (défaut: 1)
- `limit` : nombre d'éléments par page (défaut: 20, max: 100)

### 3. **Authentification**
Tous les endpoints (sauf `/auth/*`) nécessitent un header d'autorisation :
```
Authorization: Bearer <jwt_token>
```

### 4. **Validation**
- Valider tous les champs requis
- Valider les formats (email, téléphone, etc.)
- Retourner des erreurs de validation détaillées

### 5. **Sécurité**
- Implémenter la limitation de débit (rate limiting)
- Valider et nettoyer toutes les entrées utilisateur
- Utiliser HTTPS pour toutes les communications
- Implémenter la validation JWT côté serveur

### 6. **Performance**
- Implémenter la mise en cache pour les données fréquemment consultées
- Optimiser les requêtes de base de données
- Utiliser la pagination pour les grandes listes
- Implémenter la compression gzip

### 7. **Monitoring**
- Logger toutes les erreurs
- Surveiller les performances des endpoints
- Implémenter des métriques de santé
- Surveiller l'utilisation des ressources

---

**Dernière mise à jour** : Janvier 2025  
**Version** : 2.0 - MVP  
**Responsable** : Équipe Backend XOLI
