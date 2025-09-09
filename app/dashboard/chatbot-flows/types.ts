export interface Screen {
  id: string;
  type: 'message' | 'list' | 'button' | 'input' | 'media';
  title: string;
  body?: string;
  footer?: string;
  position: { x: number; y: number };
  components: FlowComponent[];
  actions: Action[];
}

export interface FlowComponent {
  id: string;
  type: 'text' | 'button' | 'list' | 'input' | 'media';
  text?: string;
  media?: {
    type: 'image' | 'video' | 'document';
    url: string;
    caption?: string;
  };
  buttons?: Button[];
  listItems?: ListItem[];
  input?: {
    type: 'text' | 'number' | 'email' | 'phone';
    placeholder?: string;
    required?: boolean;
  };
}

export interface Button {
  id: string;
  text: string;
  action?: Action;
}

export interface ListItem {
  id: string;
  title: string;
  description?: string;
  action?: Action;
}

export interface Action {
  type: 'navigate' | 'webhook' | 'end';
  targetScreenId?: string;
  webhookUrl?: string;
  payload?: any;
}

export interface Connection {
  id: string;
  from: { screenId: string; handleId: string };
  to: { screenId: string; handleId: string };
}

export interface FlowSettings {
  name: string;
  description: string;
  theme: string;
  language: string;
}

export interface FlowTemplate {
  id: string;
  name: string;
  description: string;
  screens: Screen[];
  connections: Connection[];
}
