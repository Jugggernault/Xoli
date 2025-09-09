import { Screen, Connection } from './types';

export interface FlowTemplate {
  id: string;
  name: string;
  description: string;
  screens: Screen[];
  connections: Connection[];
}

export const flowTemplates: FlowTemplate[] = [
  {
    id: 'contact-form',
    name: 'Formulaire de Contact',
    description: 'Un flux simple pour collecter le nom, l`email et un message.',
    screens: [
      {
        id: 'WELCOME',
        type: 'welcome',
        name: 'Accueil',
        content: {
          title: 'Contactez-nous',
          body: 'Nous sommes ravis de vous entendre. Remplissez le formulaire ci-dessous.',
          buttons: [{ id: 'start_form', title: 'Commencer', action: 'navigate', style: 'primary' }],
        },
        x: 100,
        y: 150,
      },
      {
        id: 'CONTACT_FORM',
        type: 'form',
        name: 'Formulaire',
        content: {
          title: 'Vos informations',
          body: 'Veuillez remplir les champs ci-dessous.',
          fields: [
            { id: 'name', type: 'text', label: 'Nom complet', required: true, placeholder: 'ex: Jean Dupont' },
            { id: 'email', type: 'email', label: 'Adresse e-mail', required: true, placeholder: 'ex: jean.dupont@email.com' },
            { id: 'message', type: 'textarea', label: 'Votre message', required: true, placeholder: 'Votre message ici...' },
          ],
          buttons: [{ id: 'submit_form', title: 'Envoyer', action: 'complete', style: 'primary' }],
        },
        x: 400,
        y: 150,
      },
      {
        id: 'THANK_YOU',
        type: 'info',
        name: 'Remerciement',
        content: {
          title: 'Merci !',
          body: 'Votre message a bien été envoyé. Nous vous répondrons bientôt.',
        },
        x: 700,
        y: 150,
      },
    ],
    connections: [
      {
        from: { screenId: 'WELCOME', handleId: 'start_form' },
        to: { screenId: 'CONTACT_FORM', handleId: 'target' },
      },
      {
        from: { screenId: 'CONTACT_FORM', handleId: 'submit_form' },
        to: { screenId: 'THANK_YOU', handleId: 'target' },
      },
    ],
  },
  {
    id: 'simple-poll',
    name: 'Sondage Simple',
    description: 'Posez une question à vos utilisateurs avec plusieurs options.',
    screens: [
        {
            id: 'POLL_START',
            type: 'welcome',
            name: 'Début Sondage',
            content: {
                title: 'Votre avis nous intéresse',
                body: 'Participez à notre sondage rapide !',
                buttons: [{ id: 'start_poll', title: 'Participer', action: 'navigate', style: 'primary' }]
            },
            x: 100, y: 200
        },
        {
            id: 'POLL_QUESTION',
            type: 'list',
            name: 'Question',
            content: {
                title: 'Quelle est votre couleur préférée ?',
                body: 'Faites votre choix ci-dessous.',
                items: [
                    { id: 'option_blue', title: 'Bleu', description: 'La couleur du ciel', emoji: '🔵' },
                    { id: 'option_red', title: 'Rouge', description: 'La couleur de la passion', emoji: '🔴' },
                    { id: 'option_green', title: 'Vert', description: 'La couleur de la nature', emoji: '🟢' }
                ]
            },
            x: 400, y: 200
        },
        {
            id: 'POLL_END',
            type: 'info',
            name: 'Fin Sondage',
            content: {
                title: 'Merci d`avoir voté !',
                body: 'Votre réponse a été enregistrée.'
            },
            x: 700, y: 200
        }
    ],
    connections: [
        {
            from: { screenId: 'POLL_START', handleId: 'start_poll' },
            to: { screenId: 'POLL_QUESTION', handleId: 'target' }
        },
        {
            from: { screenId: 'POLL_QUESTION', handleId: 'option_blue' },
            to: { screenId: 'POLL_END', handleId: 'target' }
        },
        {
            from: { screenId: 'POLL_QUESTION', handleId: 'option_red' },
            to: { screenId: 'POLL_END', handleId: 'target' }
        },
        {
            from: { screenId: 'POLL_QUESTION', handleId: 'option_green' },
            to: { screenId: 'POLL_END', handleId: 'target' }
        }
    ]
  }
];
