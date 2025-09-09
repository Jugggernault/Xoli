import { Screen, Connection, FlowTemplate } from '@/types/flows';

export const flowTemplates: FlowTemplate[] = [
  {
    name: 'Formulaire de Contact',
    description: 'Un flux simple pour collecter le nom, l\'email et un message.',
    screens: [
      {
        id: 'WELCOME',
        title: 'Accueil',
        layout: {
          type: 'SingleColumnLayout',
          children: [
            { type: 'Heading', text: 'Contactez-nous' },
            { type: 'Body', text: 'Nous sommes ravis de vous entendre. Remplissez le formulaire ci-dessous.' },
            { 
              type: 'Button', 
              title: 'Commencer', 
              'on-click-action': { name: 'navigate', next: { type: 'screen', name: 'CONTACT_FORM' } }
            }
          ]
        },
        position: { x: 100, y: 150 }
      },
      {
        id: 'CONTACT_FORM',
        title: 'Formulaire',
        layout: {
          type: 'SingleColumnLayout',
          children: [
            { type: 'Heading', text: 'Vos informations' },
            { type: 'Body', text: 'Veuillez remplir les champs ci-dessous.' },
            { 
              type: 'Form',
              name: 'contact_form',
              children: [
                { type: 'TextInput', name: 'name', label: 'Nom complet', required: true },
                { type: 'TextInput', name: 'email', label: 'Adresse e-mail', 'input-type': 'email', required: true },
                { type: 'TextArea', name: 'message', label: 'Votre message', required: true }
              ]
            },
            { 
              type: 'Button', 
              title: 'Envoyer', 
              'on-click-action': { name: 'navigate', next: { type: 'screen', name: 'THANK_YOU' } }
            }
          ]
        },
        position: { x: 400, y: 150 }
      },
      {
        id: 'THANK_YOU',
        title: 'Remerciement',
        layout: {
          type: 'SingleColumnLayout',
          children: [
            { type: 'Heading', text: 'Merci !' },
            { type: 'Body', text: 'Votre message a été envoyé avec succès. Nous vous répondrons bientôt.' }
          ]
        },
        terminal: true,
        success: true,
        position: { x: 700, y: 150 }
      }
    ],
    connections: [
      {
        id: 'welcome-to-form',
        from: { screenId: 'WELCOME', handleId: 'start_form' },
        to: { screenId: 'CONTACT_FORM' }
      },
      {
        id: 'form-to-thanks',
        from: { screenId: 'CONTACT_FORM', handleId: 'submit_form' },
        to: { screenId: 'THANK_YOU' }
      }
    ]
  },
  {
    name: 'Support Client',
    description: 'Un flux pour le support client avec options de catégories.',
    screens: [
      {
        id: 'SUPPORT_WELCOME',
        title: 'Support',
        layout: {
          type: 'SingleColumnLayout',
          children: [
            { type: 'Heading', text: 'Support Client' },
            { type: 'Body', text: 'Comment pouvons-nous vous aider aujourd\'hui ?' },
            {
              type: 'RadioButtonsGroup',
              name: 'support_category',
              label: 'Sélectionnez une catégorie',
              'data-source': [
                { id: 'technical', title: 'Problème technique' },
                { id: 'billing', title: 'Question de facturation' },
                { id: 'general', title: 'Question générale' }
              ]
            },
            { 
              type: 'Button', 
              title: 'Continuer', 
              'on-click-action': { name: 'navigate', next: { type: 'screen', name: 'SUPPORT_DETAILS' } }
            }
          ]
        },
        position: { x: 100, y: 150 }
      },
      {
        id: 'SUPPORT_DETAILS',
        title: 'Détails',
        layout: {
          type: 'SingleColumnLayout',
          children: [
            { type: 'Heading', text: 'Décrivez votre problème' },
            { type: 'TextArea', name: 'problem_description', label: 'Description du problème', required: true },
            { type: 'TextInput', name: 'contact_email', label: 'Email de contact', 'input-type': 'email', required: true },
            { 
              type: 'Button', 
              title: 'Envoyer', 
              'on-click-action': { name: 'navigate', next: { type: 'screen', name: 'SUPPORT_CONFIRMATION' } }
            }
          ]
        },
        position: { x: 400, y: 150 }
      },
      {
        id: 'SUPPORT_CONFIRMATION',
        title: 'Confirmation',
        layout: {
          type: 'SingleColumnLayout',
          children: [
            { type: 'Heading', text: 'Demande reçue' },
            { type: 'Body', text: 'Votre demande de support a été enregistrée. Notre équipe vous répondra dans les 24h.' }
          ]
        },
        terminal: true,
        success: true,
        position: { x: 700, y: 150 }
      }
    ],
    connections: [
      {
        id: 'support-to-details',
        from: { screenId: 'SUPPORT_WELCOME', handleId: 'continue' },
        to: { screenId: 'SUPPORT_DETAILS' }
      },
      {
        id: 'details-to-confirmation',
        from: { screenId: 'SUPPORT_DETAILS', handleId: 'submit' },
        to: { screenId: 'SUPPORT_CONFIRMATION' }
      }
    ]
  }
];
