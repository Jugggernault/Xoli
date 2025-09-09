import { FlowTemplate } from './types';

export const FLOW_TEMPLATES: FlowTemplate[] = [
  {
    id: 'welcome',
    name: 'Message de Bienvenue',
    description: 'Un flow simple de bienvenue avec menu principal',
    screens: [
      {
        id: 'start',
        type: 'message',
        title: 'Début',
        body: 'Bienvenue ! Comment puis-je vous aider aujourd\'hui ?',
        position: { x: 100, y: 100 },
        components: [
          {
            id: 'welcome-text',
            type: 'text',
            text: 'Bienvenue ! Comment puis-je vous aider aujourd\'hui ?'
          }
        ],
        actions: [
          {
            type: 'navigate',
            targetScreenId: 'menu'
          }
        ]
      },
      {
        id: 'menu',
        type: 'button',
        title: 'Menu Principal',
        body: 'Choisissez une option :',
        position: { x: 300, y: 100 },
        components: [
          {
            id: 'menu-buttons',
            type: 'button',
            buttons: [
              {
                id: 'btn-info',
                text: 'Informations',
                action: { type: 'navigate', targetScreenId: 'info' }
              },
              {
                id: 'btn-contact',
                text: 'Contact',
                action: { type: 'navigate', targetScreenId: 'contact' }
              }
            ]
          }
        ],
        actions: []
      }
    ],
    connections: [
      {
        id: 'conn-1',
        from: { screenId: 'start', handleId: 'output' },
        to: { screenId: 'menu', handleId: 'input' }
      }
    ]
  },
  {
    id: 'support',
    name: 'Support Client',
    description: 'Flow de support avec options de contact',
    screens: [
      {
        id: 'support-start',
        type: 'message',
        title: 'Support',
        body: 'Notre équipe support est là pour vous aider',
        position: { x: 100, y: 100 },
        components: [
          {
            id: 'support-text',
            type: 'text',
            text: 'Notre équipe support est là pour vous aider'
          }
        ],
        actions: [
          {
            type: 'navigate',
            targetScreenId: 'support-options'
          }
        ]
      }
    ],
    connections: []
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    description: 'Flow pour boutique en ligne avec catalogue',
    screens: [
      {
        id: 'shop-start',
        type: 'message',
        title: 'Boutique',
        body: 'Bienvenue dans notre boutique !',
        position: { x: 100, y: 100 },
        components: [
          {
            id: 'shop-text',
            type: 'text',
            text: 'Bienvenue dans notre boutique !'
          }
        ],
        actions: []
      }
    ],
    connections: []
  }
];
