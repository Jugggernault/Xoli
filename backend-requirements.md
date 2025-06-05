# Exigences d'API Backend pour XOLI

Ce document détaille les routes d'API nécessaires pour que le frontend XOLI fonctionne correctement. Il sert de spécification pour le développement du backend.

## Table des matières

1. [Architecture générale](#architecture-générale)
2. [Points de terminaison d'authentification](#points-de-terminaison-dauthentification)
3. [Points de terminaison entreprise](#points-de-terminaison-entreprise)
4. [Points de terminaison WhatsApp](#points-de-terminaison-whatsapp)
5. [Points de terminaison du chatbot](#points-de-terminaison-du-chatbot)
6. [Points de terminaison analytiques](#points-de-terminaison-analytiques)
7. [Points de terminaison administratifs](#points-de-terminaison-administratifs)
8. [Points de terminaison de facturation](#points-de-terminaison-de-facturation)

## Architecture générale

L'API XOLI suit une architecture RESTful avec les caractéristiques suivantes :

- **Base URL** : `https://api.xoli.tech/v1`
- **Format de communication** : JSON
- **Authentification** : JWT (JSON Web Tokens)
- **Gestion des erreurs** : Réponses standardisées avec codes d'état HTTP appropriés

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
    "logo": "string",
    "businessHours": {
      "monday": {"start": "08:00", "end": "17:00"},
      "tuesday": {"start": "08:00", "end": "17:00"}
      // etc. pour chaque jour
    }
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
    "price": "number",
    "imageUrl": "string",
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

### `/company/me/locations`
- **Méthode** : GET
- **Description** : Obtenir toutes les localisations de l'entreprise
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page

### `/company/me/locations`
- **Méthode** : POST
- **Description** : Ajouter une nouvelle localisation
- **Corps de la requête** :
  ```json
  {
    "name": "string",
    "address": "string",
    "city": "string",
    "country": "string",
    "phone": "string",
    "email": "string",
    "latitude": "number",
    "longitude": "number"
  }
  ```

### `/company/me/locations/{locationId}`
- **Méthode** : PUT
- **Description** : Mettre à jour une localisation existante
- **Paramètre de chemin** : `locationId`
- **Corps de la requête** : Données de localisation à mettre à jour

### `/company/me/locations/{locationId}`
- **Méthode** : DELETE
- **Description** : Supprimer une localisation
- **Paramètre de chemin** : `locationId`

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
  - `timeRange`: "7d" | "30d" | "90d" | "custom"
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

### `/chatbot/knowledge-base`
- **Méthode** : GET
- **Description** : Obtenir tous les documents de la base de connaissances
- **Paramètres de requête** :
  - `page` : numéro de page
  - `limit` : limite par page

### `/chatbot/knowledge-base`
- **Méthode** : POST
- **Description** : Ajouter un nouveau document à la base de connaissances
- **Corps de la requête** :
  ```json
  {
    "title": "string",
    "content": "string",
    "category": "string",
    "tags": ["string"]
  }
  ```

### `/chatbot/knowledge-base/upload`
- **Méthode** : POST
- **Description** : Télécharger et analyser un document pour la base de connaissances
- **Corps de la requête** : Formulaire multipart avec fichier

### `/chatbot/knowledge-base/{documentId}`
- **Méthode** : PUT
- **Description** : Mettre à jour un document dans la base de connaissances
- **Paramètre de chemin** : `documentId`
- **Corps de la requête** : Données du document à mettre à jour

### `/chatbot/knowledge-base/{documentId}`
- **Méthode** : DELETE
- **Description** : Supprimer un document de la base de connaissances
- **Paramètre de chemin** : `documentId`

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
  - `startDate` : date de début de la période
  - `endDate` : date de fin de la période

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

---

Ce document sert de référence pour le développement du backend et peut être étendu ou modifié selon l'évolution des besoins du projet. Les endpoints décrits ici constituent le minimum requis pour que l'interface frontend fonctionne correctement.
