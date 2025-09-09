export const THEMES = {
  green: {
    primary: '#25D366',
    primaryDark: '#128C7E',
    background: '#ECE5DD',
    messageBackground: '#FFFFFF',
    messageText: '#333333',
    timestamp: '#667781'
  },
  blue: {
    primary: '#2196F3',
    primaryDark: '#1976D2',
    background: '#E3F2FD',
    messageBackground: '#FFFFFF',
    messageText: '#333333',
    timestamp: '#667781'
  },
  purple: {
    primary: '#9C27B0',
    primaryDark: '#7B1FA2',
    background: '#F3E5F5',
    messageBackground: '#FFFFFF',
    messageText: '#333333',
    timestamp: '#667781'
  }
};

export const SCREEN_TYPES = [
  {
    type: 'message',
    label: 'Message',
    description: 'Envoyer un message texte'
  },
  {
    type: 'button',
    label: 'Boutons',
    description: 'Message avec boutons interactifs'
  },
  {
    type: 'list',
    label: 'Liste',
    description: 'Message avec liste d\'options'
  },
  {
    type: 'input',
    label: 'Saisie',
    description: 'Demander une saisie utilisateur'
  },
  {
    type: 'media',
    label: 'Média',
    description: 'Envoyer image, vidéo ou document'
  }
];

export const COMPONENT_TYPES = [
  { type: 'text', label: 'Texte', icon: '💬' },
  { type: 'button', label: 'Bouton', icon: '🔘' },
  { type: 'list', label: 'Liste', icon: '📋' },
  { type: 'input', label: 'Saisie', icon: '✏️' },
  { type: 'media', label: 'Média', icon: '📷' }
];
