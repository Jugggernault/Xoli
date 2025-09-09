import React, { useState } from 'react';
import { Screen, FlowSettings, Theme, FlowComponent, Action, CheckboxGroup, RadioButtonsGroup, Dropdown, ChipsSelector } from '../types';
import { COMPONENT_CATEGORIES, THEMES } from '../constants';
import { flowTemplates, FlowTemplate } from '../templates'; // Note: templates are currently broken
import { MessageCircle, Plus, Edit3, Trash2, Play, Download, Settings, ChevronDown, ChevronUp, Palette, LayoutTemplate, Layers } from 'lucide-react';

interface SidebarProps {
  screens: Screen[];
  selectedScreen: Screen | undefined;
  setSelectedScreenId: (id: string | null) => void;
  onAddComponent: (component: FlowComponent) => void;
  onUpdateComponent: (index: number, component: FlowComponent) => void;
  onDeleteComponent: (index: number) => void;
  updateScreen: (screen: Screen) => void;
  deleteScreen: (id: string) => void;
  flowSettings: FlowSettings;
  setFlowSettings: (settings: FlowSettings) => void;
  currentTheme: Theme;
  startPreview: () => void;
  exportFlow: () => void;
  loadTemplate: (template: FlowTemplate) => void; // Note: templates are currently broken
}

const Sidebar: React.FC<SidebarProps> = ({
  screens,
  selectedScreen,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
  updateScreen,
  flowSettings,
  setFlowSettings,
  currentTheme,
  startPreview,
  exportFlow,
  loadTemplate
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [openCategories, setOpenCategories] = useState<string[]>(COMPONENT_CATEGORIES.map(c => c.name));
  const [editingComponentIndex, setEditingComponentIndex] = useState<number | null>(null);

  const toggleCategory = (name: string) => {
    setOpenCategories(prev => 
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    );
  }

  const renderComponentEditor = (component: FlowComponent, index: number) => {
    const update = (updatedProps: Partial<FlowComponent>) => {
      onUpdateComponent(index, { ...component, ...updatedProps });
    };

    const renderActionEditor = (label: string, action: Action | undefined, onUpdate: (action?: Action) => void) => (
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
        <select
          value={action?.payload?.screen_id || ''}
          onChange={(e) => {
            const screenId = e.target.value;
            if (screenId) {
              onUpdate({ name: 'navigate', payload: { screen_id: screenId } });
            } else {
              onUpdate(undefined);
            }
          }}
          className="w-full p-2 border bg-white text-gray-800 border-gray-300 rounded-md text-sm focus:ring-[#2a5c8c] focus:border-[#2a5c8c] transition-colors"
        >
          <option value="">Aucune</option>
          {screens.filter(s => s.id !== selectedScreen?.id).map(screen => (
            <option key={screen.id} value={screen.id}>{screen.name}</option>
          ))}
        </select>
      </div>
    );

    const renderField = (label: string, value: string, onChange: (value: string) => void, placeholder?: string, isTextArea = false) => (
      <div className="space-y-1 mb-3">
        <label className="block text-sm font-medium text-gray-600">{label}</label>
        {isTextArea ? (
          <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full p-2 border bg-white text-gray-800 border-gray-300 rounded-md text-sm focus:ring-[#2a5c8c] focus:border-[#2a5c8c] transition-colors" />
        ) : (
          <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full p-2 border bg-white text-gray-800 border-gray-300 rounded-md text-sm focus:ring-[#2a5c8c] focus:border-[#2a5c8c] transition-colors" />
        )}
      </div>
    );

    const renderOptionsEditor = (comp: CheckboxGroup | RadioButtonsGroup | Dropdown | ChipsSelector) => (
      <div>
        <h5 className="font-medium mt-4 mb-2 text-gray-700">Options de sélection</h5>
        {comp['data-source'].map((option, optIndex) => (
          <div key={optIndex} className="p-3 border rounded-lg mb-2 bg-gray-50 relative">
            <button 
              onClick={() => {
                const newOptions = comp['data-source'].filter((_, i) => i !== optIndex);
                update({ 'data-source': newOptions });
              }}
              className="absolute top-2 right-2 text-gray-400 hover:text-red-600"
            >
              <Trash2 size={16} />
            </button>
            {renderField(`Titre Option ${optIndex + 1}`, option.title, (title) => {
              const newOptions = [...comp['data-source']];
              newOptions[optIndex] = { ...newOptions[optIndex], title };
              update({ 'data-source': newOptions });
            })}
            {renderField(`Description ${optIndex + 1}`, option.description || '', (description) => {
              const newOptions = [...comp['data-source']];
              newOptions[optIndex] = { ...newOptions[optIndex], description };
              update({ 'data-source': newOptions });
            }, 'Optionnel')}
            {renderField(`URL Image ${optIndex + 1}`, option.image_url || '', (image_url) => {
              const newOptions = [...comp['data-source']];
              newOptions[optIndex] = { ...newOptions[optIndex], image_url };
              update({ 'data-source': newOptions });
            }, 'Optionnel')}
          </div>
        ))}
        <button 
          onClick={() => {
            const newOptions = [...comp['data-source'], { id: `opt_${Date.now()}`, title: 'Nouvelle option' }];
            update({ 'data-source': newOptions });
          }}
          className="text-sm text-green-600 hover:text-green-800 mt-2"
        >
          + Ajouter une option
        </button>
      </div>
    );

    return (
      <div>
        <button onClick={() => setEditingComponentIndex(null)} className="text-sm text-gray-600 hover:text-gray-900 mb-4">← Retour</button>
        <h4 className="font-semibold mb-3">Éditer: {component.type}</h4>
        
        {'text' in component && renderField('Texte', component.text, (text) => update({ text }), undefined, true)}
        
        {('label' in component && component.type !== 'Footer' && component.type !== 'CheckboxGroup' && component.type !== 'RadioButtonsGroup' && component.type !== 'Dropdown' && component.type !== 'ChipsSelector') && 
          renderField('Label', component.label, (label) => update({ label }))
        }

        {component.type === 'Image' && (
          <>
            {renderField('Source (URL)', component.src, (src) => update({ src }))}
            {renderField('Texte alternatif', component['alt-text'], (alt) => update({ 'alt-text': alt }))}
          </>
        )}

        {component.type === 'Footer' && (
          <>
            {renderField('Texte du bouton', component.label, (label) => update({ label }))}
            {renderActionEditor('Action au clic', component['on-click-action'], (action) => update({ 'on-click-action': action }))}
          </>
        )}

        {component.type === 'EmbeddedLink' && (
          <>
            {renderField('Texte du lien', component.text, (text) => update({ text }))}
            {renderField('URL', component.url, (url) => update({ url }))}
          </>
        )}

        {component.type === 'ImageCarousel' && (
          <div>
            <h5 className="font-medium mt-4 mb-2 text-gray-700">Images du Carrousel</h5>
            {component.images.map((image, imgIndex) => (
              <div key={imgIndex} className="p-3 border rounded-lg mb-2 bg-gray-50 relative">
                <button 
                  onClick={() => {
                    const newImages = component.images.filter((_, i) => i !== imgIndex);
                    update({ images: newImages });
                  }}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
                {renderField(`Source Image ${imgIndex + 1}`, image.src, (src) => {
                  const newImages = [...component.images];
                  newImages[imgIndex] = { ...newImages[imgIndex], src };
                  update({ images: newImages });
                })}
                {renderField(`Texte Alt ${imgIndex + 1}`, image['alt-text'], (alt) => {
                  const newImages = [...component.images];
                  newImages[imgIndex] = { ...newImages[imgIndex], 'alt-text': alt };
                  update({ images: newImages });
                })}
              </div>
            ))}
            <button 
              onClick={() => {
                const newImages = [...component.images, { src: 'https://via.placeholder.com/400x250', 'alt-text': 'Nouvelle image' }];
                update({ images: newImages });
              }}
              className="text-sm text-green-600 hover:text-green-800 mt-2"
            >
              + Ajouter une image
            </button>
          </div>
        )}

        {(component.type === 'CheckboxGroup' || component.type === 'RadioButtonsGroup' || component.type === 'Dropdown' || component.type === 'ChipsSelector') && renderOptionsEditor(component)}

        {(component.type === 'RadioButtonsGroup' || component.type === 'Dropdown' || component.type === 'ChipsSelector') && 
          renderActionEditor('Action au changement', component['on-change-action'], (action) => update({ 'on-change-action': action }))
        }

        {component.type === 'RichText' && 
          renderField('Texte (Markdown supporté)', component.text, (text) => update({ text }), undefined, true)
        }

        {component.type === 'MediaUpload' && 
          renderField('Label', component.label, (label) => update({ label }))
        }

        {component.type === 'OptIn' && 
          renderField('Label', component.label, (label) => update({ label }))
        }

      </div>
    );
  };

  const renderEditor = () => {
    if (!selectedScreen) return <div className="text-center text-sm text-gray-500 py-10">Sélectionnez un écran pour l'éditer.</div>;

    if (editingComponentIndex !== null) {
      const component = selectedScreen.layout.children[editingComponentIndex];
      return component ? renderComponentEditor(component, editingComponentIndex) : null;
    }

    return (
      <div className="border-t pt-4">
        <h3 className="font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <Edit3 size={16} /> Éditer: <span className='font-bold text-green-600'>{selectedScreen.name}</span>
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Titre de l'écran (barre du haut)</label>
            <input 
              value={selectedScreen.title || ''} 
              onChange={(e) => updateScreen({ ...selectedScreen, title: e.target.value })} 
              className="w-full p-2 border bg-white text-gray-800 border-gray-300 rounded-md text-sm focus:ring-green-500 focus:border-green-500" 
            />
          </div>

          <div>
            <h4 className="font-medium mb-2 text-gray-700 flex items-center gap-2"><Layers size={16}/>Composants de l'écran</h4>
            <div className="space-y-2">
              {selectedScreen.layout.children.map((component, index) => (
                <div key={index} className="p-2 border rounded-md bg-gray-50 flex items-center justify-between">
                  <p className="text-sm font-medium">{component.type}</p>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setEditingComponentIndex(index)} className="p-1 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded">
                      <Edit3 size={14} />
                    </button>
                    <button onClick={() => onDeleteComponent(index)} className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {selectedScreen.layout.children.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-4">Cet écran est vide. Ajoutez des composants depuis le menu ci-dessus.</p>
              )}
            </div>
          </div>

        </div>
      </div>
    );
  };

  return (
    <div className="w-96 bg-white border-r shadow-sm flex flex-col flows-sidebar">
      <div className="p-4 border-b flows-sidebar-header">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#2a5c8c] flex items-center justify-center text-white">
            <MessageCircle size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg">WhatsApp Flows</h1>
            <p className="text-xs text-gray-500">Créateur de workflows</p>
          </div>
          <button onClick={() => setShowSettings(!showSettings)} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg ml-auto">
            <Settings size={16} />
          </button>
        </div>
        
        {showSettings && (
          <div className="bg-gray-50 rounded-xl p-3 mb-4 space-y-3 border flows-card">
            <h3 className="text-sm font-semibold">Paramètres du Flow</h3>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nom du Flow</label>
              <input value={flowSettings.name} onChange={(e) => setFlowSettings({...flowSettings, name: e.target.value})} className="w-full p-2 text-sm border bg-white border-gray-200 rounded-lg"/>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Thème</label>
              <div className="flex gap-2">{Object.keys(THEMES).map(theme => (<button key={theme} onClick={() => setFlowSettings({...flowSettings, theme: theme as 'green'})} className={`w-6 h-6 rounded-full ${THEMES[theme as 'green'].primary} ${flowSettings.theme === theme ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`}/>))}</div>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={startPreview} className="flex-1 bg-[#2a5c8c] hover:bg-[#1e4a6b] text-white p-3 rounded-xl flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 flows-primary-btn" disabled={screens.length === 0}>
            <Play size={16} />Prévisualiser
          </button>
          <button onClick={exportFlow} className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50 flows-secondary-btn" disabled={screens.length === 0}>
            <Download size={16} />
          </button>
        </div>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto flows-sidebar-scroll">
        <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Plus size={16} />Ajouter un composant</h3>
          <div className="space-y-2">
            {COMPONENT_CATEGORIES.map(category => (
              <div key={category.name}>
                <button onClick={() => toggleCategory(category.name)} className='w-full flex justify-between items-center p-2 rounded-lg hover:bg-gray-100'>
                  <h4 className="font-semibold text-sm text-gray-700">{category.name}</h4>
                  {openCategories.includes(category.name) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {openCategories.includes(category.name) && (
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {category.components.map(comp => (
                      <button 
                        key={comp.type} 
                        onClick={() => onAddComponent(comp.defaultData)} 
                        className="p-3 rounded-xl border hover:bg-gray-50 hover:border-gray-300 transition-all group text-center disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!selectedScreen} // Disable if no screen is selected
                      >
                        <comp.icon size={20} className="mx-auto mb-2 text-gray-600"/>
                        <span className="font-medium text-xs block mb-1">{comp.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Templates are disabled for now as they use the old data structure */}
        {/* <div className="mb-6">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><LayoutTemplate size={16} />Modèles de flux</h3>
          <div className="space-y-2">
            {flowTemplates.map(template => (
              <button 
                key={template.id} 
                onClick={() => loadTemplate(template)} 
                className="w-full p-3 rounded-xl border hover:bg-gray-50 hover:border-gray-300 transition-all text-left"
              >
                <p className="font-medium text-sm">{template.name}</p>
                <p className="text-xs text-gray-500">{template.description}</p>
              </button>
            ))}
          </div>
        </div> */}
        
        {renderEditor()}
      </div>
    </div>
  );
};

export default Sidebar;