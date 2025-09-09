import type { ElementType } from 'react';
import {
  Heading,
  Type as TypeIcon,
  Baseline,
  CaseSensitive,
  CheckSquare,
  ChevronDown,
  CircleDot,
  Calendar,
  ToggleRight,
  Image as ImageIcon,
  MousePointer,
  Text,
  MessageSquare,
  Link,
  ThumbsUp,
  Film,
  UploadCloud,
  SlidersHorizontal,
} from 'lucide-react';
import { FlowComponent, Theme, ThemeKey } from '@/types/flows';

export const THEMES: Record<ThemeKey, Theme> = {
  green: { primary: 'bg-green-600', secondary: 'bg-green-100', text: 'text-green-600' },
  blue: { primary: 'bg-blue-600', secondary: 'bg-blue-100', text: 'text-blue-600' },
  purple: { primary: 'bg-purple-600', secondary: 'bg-purple-100', text: 'text-purple-600' },
  red: { primary: 'bg-red-600', secondary: 'bg-red-100', text: 'text-red-600' },
  orange: { primary: 'bg-orange-600', secondary: 'bg-orange-100', text: 'text-orange-600' }
};

export interface ComponentDefinition {
  type: FlowComponent['type'];
  label: string;
  icon: ElementType;
  defaultData: FlowComponent;
}

export interface ComponentCategory {
  name: string;
  components: ComponentDefinition[];
}

export const COMPONENT_CATEGORIES: ComponentCategory[] = [
  {
    name: 'Affichage de Texte',
    components: [
      { type: 'Heading', label: 'Titre Principal', icon: Heading, defaultData: { type: 'Heading', text: 'Titre principal' } },
      { type: 'Subheading', label: 'Sous-titre', icon: TypeIcon, defaultData: { type: 'Subheading', text: 'Sous-titre' } },
      { type: 'Body', label: 'Texte de Corps', icon: Baseline, defaultData: { type: 'Body', text: 'Texte de corps' } },
      { type: 'Caption', label: 'Légende', icon: CaseSensitive, defaultData: { type: 'Caption', text: 'Texte de légende' } },
      { type: 'RichText', label: 'Texte Enrichi', icon: Text, defaultData: { type: 'RichText', text: 'Texte enrichi' } },
      { type: 'EmbeddedLink', label: 'Lien Intégré', icon: Link, defaultData: { type: 'EmbeddedLink', text: 'Lien', url: 'https://example.com' } }
    ]
  },
  {
    name: 'Saisie de Données',
    components: [
      { type: 'TextInput', label: 'Champ de Texte', icon: TypeIcon, defaultData: { type: 'TextInput', label: 'Votre texte', name: 'text_input' } },
      { type: 'TextArea', label: 'Zone de Texte', icon: MessageSquare, defaultData: { type: 'TextArea', label: 'Votre message', name: 'textarea' } },
      { type: 'MediaUpload', label: 'Upload Média', icon: UploadCloud, defaultData: { type: 'MediaUpload', label: 'Télécharger un fichier', name: 'media_upload' } }
    ]
  },
  {
    name: 'Sélection',
    components: [
      { type: 'CheckboxGroup', label: 'Cases à Cocher', icon: CheckSquare, defaultData: { type: 'CheckboxGroup', label: 'Sélectionnez', name: 'checkbox_group', 'data-source': [] } },
      { type: 'RadioButtonsGroup', label: 'Boutons Radio', icon: CircleDot, defaultData: { type: 'RadioButtonsGroup', label: 'Choisissez une option', name: 'radio_group', 'data-source': [] } },
      { type: 'Dropdown', label: 'Liste Déroulante', icon: ChevronDown, defaultData: { type: 'Dropdown', label: 'Sélectionnez', name: 'dropdown', 'data-source': [] } },
      { type: 'DatePicker', label: 'Sélecteur de Date', icon: Calendar, defaultData: { type: 'DatePicker', label: 'Choisissez une date', name: 'date_picker' } },
      { type: 'Switch', label: 'Interrupteur', icon: ToggleRight, defaultData: { type: 'Switch', label: 'Activer', name: 'switch' } },
      { type: 'ChipsSelector', label: 'Sélecteur de Puces', icon: SlidersHorizontal, defaultData: { type: 'ChipsSelector', label: 'Sélectionnez', name: 'chips_selector', 'data-source': [] } }
    ]
  },
  {
    name: 'Média',
    components: [
      { type: 'Image', label: 'Image', icon: ImageIcon, defaultData: { type: 'Image', src: 'https://via.placeholder.com/300x200', 'alt-text': 'Image' } },
      { type: 'Video', label: 'Vidéo', icon: Film, defaultData: { type: 'Video', src: 'https://example.com/video.mp4' } }
    ]
  },
  {
    name: 'Actions',
    components: [
      { type: 'Button', label: 'Bouton', icon: MousePointer, defaultData: { type: 'Button', title: 'Cliquez ici', 'on-click-action': { name: 'navigate', next: { type: 'screen', name: 'next_screen' } } } },
      { type: 'Footer', label: 'Pied de Page', icon: ThumbsUp, defaultData: { type: 'Footer', label: 'Actions', 'center-button-text': 'Continuer' } }
    ]
  }
];
