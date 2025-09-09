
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
import { FlowComponent, Theme, ThemeKey } from './types';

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
      { type: 'Body', label: 'Corps de texte', icon: Baseline, defaultData: { type: 'Body', text: 'Ceci est le corps du texte.' } },
      { type: 'Caption', label: 'Légende', icon: TypeIcon, defaultData: { type: 'Caption', text: 'Légende' } },
      { type: 'RichText', label: 'Texte Riche', icon: Text, defaultData: { type: 'RichText', text: '*Gras*, _italique_, ~barré~' } },
      { type: 'EmbeddedLink', label: 'Lien Intégré', icon: Link, defaultData: { type: 'EmbeddedLink', text: 'Cliquez ici', url: 'https://www.google.com' } },
    ]
  },
  {
    name: 'Saisie de Données',
    components: [
      { type: 'TextInput', label: 'Champ de texte', icon: CaseSensitive, defaultData: { type: 'TextInput', name: 'text_input_1', label: 'Label du champ' } },
      { type: 'TextArea', label: 'Zone de texte', icon: Text, defaultData: { type: 'TextArea', name: 'user_bio', label: 'Biographie' } },
      { type: 'MediaUpload', label: 'Téléchargement', icon: UploadCloud, defaultData: { type: 'MediaUpload', name: 'user_file', label: 'Télécharger un fichier' } },
      { type: 'DatePicker', label: 'Sélecteur de date', icon: Calendar, defaultData: { type: 'DatePicker', name: 'date_picker_1', label: 'Date de naissance' } },
    ]
  },
  {
    name: 'Sélection',
    components: [
      { type: 'CheckboxGroup', label: 'Cases à cocher', icon: CheckSquare, defaultData: { type: 'CheckboxGroup', name: 'checkbox_1', 'data-source': [{id: 'opt1', title: 'Option 1'}] } },
      { type: 'RadioButtonsGroup', label: 'Boutons radio', icon: CircleDot, defaultData: { type: 'RadioButtonsGroup', name: 'radio_1', 'data-source': [{id: 'opt1', title: 'Option 1'}] } },
      { type: 'Dropdown', label: 'Menu déroulant', icon: ChevronDown, defaultData: { type: 'Dropdown', name: 'dropdown_1', label: 'Sélectionnez', 'data-source': [{id: 'opt1', title: 'Option 1'}] } },
      { type: 'Switch', label: 'Interrupteur', icon: ToggleRight, defaultData: { type: 'Switch', name: 'newsletter_opt_in', label: 'S\'inscrire à la newsletter' } },
      { type: 'ChipsSelector', label: 'Sélecteur de Puces', icon: SlidersHorizontal, defaultData: { type: 'ChipsSelector', name: 'interest_chips', label: 'Vos intérêts', 'data-source': [{id: '1', title: 'Tech'}, {id: '2', title: 'Sport'}] } },
    ]
  },
  {
    name: 'Média',
    components: [
      { type: 'Image', label: 'Image', icon: ImageIcon, defaultData: { type: 'Image', src: 'https://i.pravatar.cc/300', 'alt-text': 'Image de profil' } },
      { type: 'ImageCarousel', label: 'Carrousel', icon: Film, defaultData: { type: 'ImageCarousel', images: [{src: 'https://i.pravatar.cc/300?img=1', 'alt-text': 'Image 1'}, {src: 'https://i.pravatar.cc/300?img=2', 'alt-text': 'Image 2'}] } },
    ]
  },
  {
    name: 'Action',
    components: [
      { type: 'Footer', label: 'Pied de page', icon: MessageSquare, defaultData: { type: 'Footer', label: 'Valider', 'on-click-action': { name: 'complete' } } },
      { type: 'OptIn', label: 'Opt-In', icon: ThumbsUp, defaultData: { type: 'OptIn', name: 'marketing_opt_in', label: 'Je souhaite recevoir des offres' } },
    ]
  }
];

export const EMOJIS = ['😊', '👋', '✅', '❌', '💡', '🎉', '🔥', '💪', '👍', '❤️', '⭐', '🎯', '🚀', '💎', '🎊'];
