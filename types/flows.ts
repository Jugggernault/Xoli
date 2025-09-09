// Foundational Types
export type ThemeKey = 'green' | 'blue' | 'purple' | 'red' | 'orange';

export interface Theme {
  primary: string;
  secondary: string;
  text: string;
}

export interface FlowSettings {
  name: string;
  description: string;
  theme: ThemeKey;
  language: string;
}

// WhatsApp Flow Component Types
// Based on official documentation: https://developers.facebook.com/docs/whatsapp/flows/reference/components/

interface BaseComponent {
  type: string;
  name?: string; // Most components have a name for referencing in data
  visible?: boolean;
}

// Text Components
export interface TextHeading extends BaseComponent { type: 'Heading'; text: string; }
export interface TextSubheading extends BaseComponent { type: 'Subheading'; text: string; }
export interface TextBody extends BaseComponent { type: 'Body'; text: string; markdown?: boolean; }
export interface TextCaption extends BaseComponent { type: 'Caption'; text: string; markdown?: boolean; }
export interface RichText extends BaseComponent { type: 'RichText'; text: string; }
export interface EmbeddedLink extends BaseComponent { type: 'EmbeddedLink'; text: string; url: string; }

// Input Components
export type TextInputType = 'text' | 'email' | 'phone' | 'number' | 'url' | 'password';
export interface TextInput extends BaseComponent {
  type: 'TextInput';
  label: string;
  'input-type'?: TextInputType;
  required?: boolean;
  'min-chars'?: number;
  'max-chars'?: number;
  'helper-text'?: string;
}
export interface TextArea extends BaseComponent {
  type: 'TextArea';
  label: string;
  required?: boolean;
  'max-length'?: number;
  'helper-text'?: string;
}
export interface MediaUpload extends BaseComponent { type: 'MediaUpload'; label: string; }

// Selection Components
interface SelectableOption { id: string; title: string; description?: string; image_url?: string; }
export interface CheckboxGroup extends BaseComponent {
  type: 'CheckboxGroup';
  label?: string;
  'data-source': SelectableOption[];
  'min-selected-items'?: number;
  'max-selected-items'?: number;
}
export interface RadioButtonsGroup extends BaseComponent {
  type: 'RadioButtonsGroup';
  label?: string;
  'data-source': SelectableOption[];
  'on-change-action'?: Action;
}
export interface Dropdown extends BaseComponent {
  type: 'Dropdown';
  label: string;
  'data-source': SelectableOption[];
  required?: boolean;
  'on-change-action'?: Action;
}
export interface DatePicker extends BaseComponent {
  type: 'DatePicker';
  label: string;
  'min-date'?: string;
  'max-date'?: string;
  'helper-text'?: string;
}
export interface Switch extends BaseComponent { type: 'Switch'; label: string; 'init-value'?: boolean; }
export interface ChipsSelector extends BaseComponent { 
  type: 'ChipsSelector';
  name: string;
  label: string;
  'data-source': SelectableOption[];
  'on-change-action'?: Action;
}

// Media Components
export interface Image extends BaseComponent {
  type: 'Image';
  src: string;
  'alt-text': string;
}
export interface ImageCarousel extends BaseComponent { 
  type: 'ImageCarousel'; 
  'data-source': { id: string; url: string; 'alt-text': string; }[];
}
export interface Video extends BaseComponent { type: 'Video'; src: string; }

// Action Components
export interface Button extends BaseComponent {
  type: 'Button';
  title: string;
  'on-click-action': Action;
}
export interface Footer extends BaseComponent {
  type: 'Footer';
  label: string;
  'left-button-text'?: string;
  'right-button-text'?: string;
  'center-button-text'?: string;
  'on-left-click-action'?: Action;
  'on-right-click-action'?: Action;
  'on-center-click-action'?: Action;
}

// Layout Components
export interface Form extends BaseComponent {
  type: 'Form';
  name: string;
  children: FlowComponent[];
}

// Union type of all components
export type FlowComponent = 
  | TextHeading | TextSubheading | TextBody | TextCaption | RichText | EmbeddedLink
  | TextInput | TextArea | MediaUpload
  | CheckboxGroup | RadioButtonsGroup | Dropdown | DatePicker | Switch | ChipsSelector
  | Image | ImageCarousel | Video
  | Button | Footer
  | Form;

// Action Types
export type ActionType = 'navigate' | 'data_exchange' | 'complete';

export interface NavigateAction {
  name: 'navigate';
  next: { type: 'screen'; name: string };
  payload?: Record<string, any>;
}

export interface DataExchangeAction {
  name: 'data_exchange';
  payload: Record<string, any>;
}

export interface CompleteAction {
  name: 'complete';
}

export type Action = NavigateAction | DataExchangeAction | CompleteAction;

// Screen and Flow Types
export interface Screen {
  id: string;
  title: string;
  layout: {
    type: 'SingleColumnLayout';
    children: FlowComponent[];
  };
  terminal?: boolean;
  success?: boolean;
  data?: Record<string, any>;
  'refresh-on-back'?: boolean;
  position?: { x: number; y: number };
}

export interface Connection {
  id: string;
  from: { screenId: string; handleId: string };
  to: { screenId: string };
}

export interface FlowTemplate {
  name: string;
  description: string;
  screens: Screen[];
  connections: Connection[];
}
