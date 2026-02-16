# Xoli — Product Requirements Document (PRD)

**Version**: 1.0

**Date**: 10 février 2026

**Auteur**: Équipe Produit

---

## 1. Résumé exécutif

Xoli est un SaaS multi-tenant qui permet aux PME (commençant par le Bénin, puis Afrique de l'Ouest) d'automatiser leur support client via un chatbot intégré à WhatsApp Business. Les clients uploadent des documents (PDF, DOCX, CSV, images, FAQ, etc.) contenant la knowledge base (KB), connectent un numéro WhatsApp Business et définissent des *flows* (formulaires conversationnels) qui déclenchent des services. Les interactions client sont gérées par un moteur RAG/NLP/LLM pour fournir des réponses pertinentes, avec possibilité d'escalade vers un agent humain et suivi via un dashboard centralisé.

### Proposition de valeur
- Réduction du coût support pour les PME.
- Disponibilité 24/7 via WhatsApp, canal familier localement.
- Rapidité de mise en service (upload de docs + connexion du numéro).
- Centralisation des tickets et des notifications dans un dashboard simple.

---

## 2. Objectifs produit (SMART)
- **S**pécifique: Lancer un MVP permettant à 100 PME béninoises d'automatiser leur support WhatsApp en 6 mois.
- **M**esurable: Réduire le volume de tickets humains de 40% pour clients pilotes.
- **A**mbitieux: Atteindre 99.5% d'uptime pour la passerelle WhatsApp
- **R**éalisable: Intégrations avec WhatsApp Business API et fournisseurs locaux pour l'envoi de messages.
- **T**emporel: MVP en 12 semaines, expansion régionale en 6–12 mois.

---

## 3. Cibles & Personas
1. **Propriétaire PME (Ayodele)** — veut automatiser FAQ et prises de rendez-vous.
2. **Responsable Support (Kouassi)** — veut une file de tickets claire, assignable.
3. **Client final (Amina)** — utilisateur qui envoie des questions via WhatsApp et veut réponse rapide.
4. **Administrateur IT / Développeur (Fatima)** — intègre le numéro WhatsApp, configure webhooks et politiques de sécurité.

---

## 4. Cas d'utilisation primaires (MVP)
1. Ingestion de KB par upload (PDF, DOCX, TXT, CSV, images) -> parsing, extraction, indexation.
2. Connexion d'un numéro WhatsApp Business (via API provider) et mappage au tenant.
3. Réponse automatisée aux questions clients dans WhatsApp en temps réel (RAG + fallback).
4. Création de *flows* (formulaires conversationnels) que le bot présente dans la conversation et qui déclenchent actions (création ticket, réservation, paiement via lien).
5. Dashboard multi-tenant: tickets, logs de conversations, performances, et notifications.
6. Escalade vers agent humain (handover) et notification en dashboard + via email/Slack.

---

## 5. Fonctionnalités détaillées

### 5.1 Ingestion & Knowledge Base
- Uploads: PDF, DOCX, TXT, CSV, images (OCR), ZIP.
- Pré-traitement: OCR, nettoyage, détection langue, segmentation en chunks, métadonnées (source, date, auteur).
- Indexation: embeddings + vecteur store (tenancy-scoped index).
- Versioning: historique des uploads, possibilité de rollback.
- UI: aperçu des documents, statut d'indexation, recherche test (QA playground).

### 5.2 NLU / Retrieval (Moteur de réponse)
- Pipeline RAG: récupération vecteurs -> prompt templating -> génération LLM.
- Contrainte de véracité: inclure citations (source doc/page) et niveau de confiance.
- Fallbacks: si confidence < seuil -> proposer option « contacter un agent » ou ouvrir ticket.
- Paramètres tenant-level: température, max tokens, TTL de cache de réponse.

### 5.3 Intégration WhatsApp
- Onboarding numéro: config API credentials, webhooks, numéro Business.
- Templates message (HSM) supportés pour notifications proactives.
- Gestion des sessions messages entrants/sortants.
- Respect des politiques: opt-in/opt-out, message templates, consent.

### 5.4 Flows Conversationnels (Formulaires in-chat)
- Builder visuel: drag & drop de champs (texte, email, téléphone, date, choix multiple).
- Logique conditionnelle: branches selon réponses.
- Actions: créer ticket, appeler webhook, envoyer email, créer rendez-vous, générer facture provisoire, renvoyer lien de paiement.
- Déclencheurs: mot clé, menu, bouton CTA dans chat.
- Notifications: push au dashboard + emails aux users assignés.

### 5.5 Dashboard & Ops
- Vue multi-tenant / tenant-specific.
- File de tickets: statut, priorité, assignation, SLA.
- Transcripts: export CSV, recherche par full-text.
- Analytics: volume messages, temps de réponse bot, taux d'escalade, satisfaction (CSAT via sondage).
- Admin: gestion utilisateurs, rôles (owner, manager, agent, viewer), logs d'accès.

### 5.6 Sécurité & Confidentialité
- Isolation multi-tenant: données, embeddings, configurations séparées.
- Chiffrement at-rest & in-transit (AES-256, TLS 1.2+).
- RBAC & MFA pour comptes sensibles.
- RGPD-like considerations: suppression de données, export de données.
- Stockage de secrets: vault (ex: HashiVault ou secret manager cloud).

---

## 6. Architecture technique (haut niveau)
1. **Frontend**: Next.js (tenant UI), builder de flows, dashboard.
2. **API**: REST/GraphQL façade multi-tenant.
3. **Ingestion service**: workers (parsing, OCR, embeddings), file storage (S3-compatible).
4. **Vector DB**: tenant-scoped namespaces (ex. Milvus, Pinecone, Weaviate).
5. **LLM service**: modèle fond (on-prem ou provider) avec cache et rate-limiting.
6. **WhatsApp gateway**: abstraction provider (Meta/Twilio/Vonage) via adaptateur.
7. **DB**: PostgreSQL (metadata, tenancy, configs) + Redis (cache, queue).
8. **Auth**: OAuth2/JWT, RBAC.

---

## 7. Non-fonctionnel
- **Scalabilité**: horizontale pour workers et API.
- **Latence**: réponses FAQ < 2s pour cache; < 4s pour RAG baseline.
- **Disponibilité**: SLA cible 99.5%.
- **Réplication géo**: possibilité de placer données en zone locale (Bénin / Afrique de l'Ouest) pour conformité et latence.
- **Throughput**: prise en charge initiale 1k messages/minute, plan d'évolution.

---

## 8. KPI & Acceptation
- Temps moyen de réponse bot.
- Taux d'escalade humain (% conversations requiring human).
- CSAT (post-interaction survey) cible: >= 85%.
- Adoption: 100 clients PME au bout de 6 mois (MVP target).
- Uptime: >=99.5%.

---

## 9. Roadmap (tranches)
- **Sprint 0 (2 sem)**: Architecture, choix fournisseurs WhatsApp, infra tenant.
- **MVP (12 sem)**: KB ingestion, WhatsApp inbound/outbound basic, simple RAG, dashboard minimal, flows basiques.
- **V1 (6–12 sem)**: Builder flows, HSM templates, escalation intégrée, analytics.
- **V2**: Multi-locale, paiement intégré, intégrations CRM (Zoho, HubSpot), connecteurs e-commerce.

---

## 10. Risques & Mitigations
- **Dépendance Meta/WhatsApp**: risque de changement d'API/politique. *Mitigation*: abstraction provider, multiple gateways.
- **Fausse information**: LLM hallucinations. *Mitigation*: RAG strict, citation de sources, seuils de confiance, option d'escalade.
- **Conformité locale**: exigences de résidence des données. *Mitigation*: plan de réplication locale et offres enterprise.
- **Adoption UX**: complexité pour PME. *Mitigation*: onboarding guidé, templates sectoriels (resto, e-commerce, services).

---

## 11. Critères d'acceptation (MVP)
- Un tenant peut upload un document PDF, voir le statut d'indexation et lancer des requêtes de test.
- Un tenant peut connecter un numéro WhatsApp Business et recevoir/traiter un message entrant.
- Le bot répond automatiquement aux 3 FAQ les plus fréquentes du tenant avec citations.
- Un *flow* simple (collecter nom/email/choix) peut être créé et déclenché depuis WhatsApp et créer un ticket visible sur le dashboard.
- Logs de conversation accessibles et exportables.

---

## 12. Open questions
1. Fournisseurs WhatsApp privilégiés (Meta direct vs Twilio vs Vonage) ?
2. Politique de tarification (par tenant, par message, par feature tier ?) — besoin de business input.
3. Besoin d'intégration paiement local (MTN Mobile Money, Flooz) ?
4. Niveau de personnalisation des réponses (tonalité marque par tenant) ?

---

## 13. Prochaines étapes immédiates
1. Valider choix fournisseur WhatsApp et contraintes tarifaires.
2. Prototyper pipeline ingestion -> embedding sur 1 tenant pilote.
3. Construire la première intégration inbound/outbound WhatsApp et tester flows simples.
4. Définir offre commerciale et pricing tiers (Free trial, Starter, Pro, Enterprise).

---

*Fin du document — pour commentaires et itération.*

