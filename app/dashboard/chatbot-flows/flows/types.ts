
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
export interface RichText extends BaseComponent { type: 'RichText'; text: string; } // Added from new components
export interface EmbeddedLink extends BaseComponent { type: 'EmbeddedLink'; text: string; url: string; } // Added from new components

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
export interface MediaUpload extends BaseComponent { type: 'MediaUpload'; label: string; } // Added from new components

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
  images: { src: string; 'alt-text': string; }[]; 
}

// Action & Navigation
export interface Action {
  name: 'complete' | 'navigate' | 'data_exchange';
  payload?: any;
}

// Action & Marketing Components
export interface Footer extends BaseComponent {
  type: 'Footer';
  label: string;
  'on-click-action': Action;
}
export interface OptIn extends BaseComponent { type: 'OptIn'; label: string; } // Added from new components

// --- Union Types --- //

export type FlowComponent = 
  | TextHeading
  | TextSubheading
  | TextBody
  | TextCaption
  | RichText
  | EmbeddedLink
  | TextInput
  | TextArea
  | MediaUpload
  | CheckboxGroup
  | RadioButtonsGroup
  | Dropdown
  | DatePicker
  | Switch
  | ChipsSelector
  | Image
  | ImageCarousel
  | Footer
  | OptIn;

export type InteractiveComponent = 
  | TextInput
  | TextArea
  | MediaUpload
  | CheckboxGroup 
  | RadioButtonsGroup 
  | Dropdown 
  | DatePicker 
  | Switch
  | ChipsSelector
  | Footer 
  | OptIn;

// Layout and Screen Structure
export interface Layout {
  type: 'SingleColumnLayout';
  children: FlowComponent[];
}

export interface Screen {
  id: string;
  name: string;
  title: string; // Title for the screen header
  layout: Layout;
  x: number;
  y: number;
}

// Connection for the visual builder
export interface Connection {
  from: { screenId: string; handleId: string };
  to: { screenId: string; handleId: string };
}
