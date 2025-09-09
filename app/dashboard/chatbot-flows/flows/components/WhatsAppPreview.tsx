import React, { useState } from 'react';
import { Screen, FlowSettings, FlowComponent, Action, TextHeading, TextSubheading, TextBody, TextCaption, Footer, Image as ImageComponent, TextInput, TextArea, DatePicker, Dropdown, CheckboxGroup, RadioButtonsGroup, Switch, RichText, EmbeddedLink, ImageCarousel, ChipsSelector, MediaUpload, OptIn } from '../types';
import { X, ArrowLeft } from 'lucide-react';

interface WhatsAppPreviewProps {
  show: boolean;
  onClose: () => void;
  screen: Screen;
  flowSettings: FlowSettings;
  onAction: (action: Action) => void;
  onBack: () => void;
  canGoBack: boolean;
}

interface ComponentRendererProps {
  component: FlowComponent;
  onAction: (action: Action) => void;
}

const HeadingComponent: React.FC<{component: TextHeading}> = ({component}) => <h1 className="text-2xl font-bold text-black tracking-tight">{component.text}</h1>;
const SubheadingComponent: React.FC<{component: TextSubheading}> = ({component}) => <h2 className="text-xl font-semibold text-black tracking-tight">{component.text}</h2>;
const BodyComponent: React.FC<{component: TextBody}> = ({component}) => <p className="text-base text-gray-900 whitespace-pre-wrap">{component.text}</p>;
const CaptionComponent: React.FC<{component: TextCaption}> = ({component}) => <p className="text-sm text-gray-600 whitespace-pre-wrap">{component.text}</p>;
const FooterComponent: React.FC<{component: Footer, onAction: (action: Action) => void}> = ({component, onAction}) => {
    const handlePress = () => {
        if(component['on-click-action']) {
            onAction(component['on-click-action']);
        }
    };
    return (
        <div className="w-full mt-auto pt-6">
                        <button onClick={handlePress} className={`w-full p-3 rounded-full text-white font-semibold bg-[#00A884] hover:bg-[#008769] transition-colors`}>
                {component.label}
            </button>
        </div>
    );
};
const ImageDisplayComponent: React.FC<{component: ImageComponent}> = ({component}) => <img src={component.src} alt={component['alt-text']} className='w-full rounded-lg object-cover' />;
const TextInputComponent: React.FC<{component: TextInput}> = ({component}) => (
    <div className="relative w-full py-2">
        <input 
            id={component.id} 
            type={component['input-type'] === 'Number' ? 'number' : 'text'} 
            placeholder=" " 
            className="block w-full px-1 pt-4 pb-1 text-md bg-transparent border-0 border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-[#128c7e] peer"
        />
        <label 
            htmlFor={component.id} 
            className="absolute text-md text-gray-500 duration-300 transform -translate-y-4 scale-75 top-5 z-10 origin-[0] peer-focus:left-0 peer-focus:text-[#128c7e] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4"
        >
            {component.label}
        </label>
        {component['helper-text'] && <p className="mt-1 text-xs text-gray-500">{component['helper-text']}</p>}
    </div>
);
const TextAreaComponent: React.FC<{component: TextArea}> = ({component}) => (
    <div className="relative w-full py-2">
        <textarea 
            id={component.id} 
            placeholder=" " 
            rows={4}
            className="block w-full px-1 pt-4 pb-1 text-md bg-transparent border-0 border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-[#128c7e] peer"
        />
        <label 
            htmlFor={component.id} 
            className="absolute text-md text-gray-500 duration-300 transform -translate-y-4 scale-75 top-5 z-10 origin-[0] peer-focus:left-0 peer-focus:text-[#128c7e] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4"
        >
            {component.label}
        </label>
    </div>
);
const DatePickerComponent: React.FC<{component: DatePicker}> = ({component}) => (
    <div className="relative w-full py-2">
        <input 
            id={component.id} 
            type="date" 
            placeholder=" " 
            className="block w-full px-1 pt-4 pb-1 text-md bg-transparent border-0 border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-[#128c7e] peer"
        />
        <label 
            htmlFor={component.id} 
            className="absolute text-md text-gray-500 duration-300 transform -translate-y-4 scale-75 top-5 z-10 origin-[0] peer-focus:left-0 peer-focus:text-[#128c7e] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4"
        >
            {component.label}
        </label>
    </div>
);
const DropdownComponent: React.FC<{component: Dropdown, onAction: (action: Action) => void}> = ({component, onAction}) => {
    const handleChange = () => {
        if (component['on-change-action']) {
            onAction(component['on-change-action']);
        }
    };

    return (
        <div className="relative w-full py-2">
            <select 
                id={component.id} 
                onChange={handleChange}
                className="block w-full px-1 pt-4 pb-1 text-md bg-transparent border-0 border-b-2 border-gray-300 appearance-none focus:outline-none focus:ring-0 focus:border-[#128c7e] peer"
            >
                <option value="" disabled selected>{component.label}</option>
                {component['data-source'].map(option => (
                    <option key={option.id} value={option.id}>{option.title}</option>
                ))}
            </select>
            <label 
                htmlFor={component.id} 
                className="absolute text-md text-gray-500 duration-300 transform -translate-y-4 scale-75 top-5 z-10 origin-[0] peer-focus:left-0 peer-focus:text-[#128c7e] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4"
            >
                {component.label}
            </label>
        </div>
    );
};
const CheckboxGroupComponent: React.FC<{component: CheckboxGroup}> = ({component}) => (
    <div className='my-1 w-full'>
        <p className='font-semibold text-black mb-2'>{component.label}</p>
        <div className='bg-white rounded-lg shadow-sm'>
            {component['data-source'].map((option, index) => (
                <label key={option.id} className={`flex items-center p-3 cursor-pointer hover:bg-gray-100 ${index !== 0 ? 'border-t border-gray-200' : ''}`}>
                    {option.image_url && <img src={option.image_url} alt={option.title} className="w-12 h-12 rounded-md mr-4 object-cover"/>}
                    <div className="flex-1">
                        <p className="font-medium text-gray-900">{option.title}</p>
                        {option.description && <p className="text-sm text-gray-500">{option.description}</p>}
                    </div>
                    <input type="checkbox" className="form-checkbox h-5 w-5 text-[#128c7e] rounded border-gray-300 focus:ring-[#128c7e] checked:bg-[#128c7e]" />
                </label>
            ))}
        </div>
    </div>
);
const RadioButtonsGroupComponent: React.FC<{component: RadioButtonsGroup, onAction: (action: Action) => void}> = ({component, onAction}) => {
    const handleChange = () => {
        if (component['on-change-action']) {
            onAction(component['on-change-action']);
        }
    };

    return (
        <div className="w-full py-2">
            <p className="font-semibold text-black mb-2">{component.label}</p>
            <div className="bg-white rounded-lg shadow-sm">
                {component['data-source'].map((option, index) => (
                    <label key={option.id} className={`flex items-center p-3 cursor-pointer hover:bg-gray-100 ${index !== 0 ? 'border-t border-gray-200' : ''}`}>
                        {option.image_url && <img src={option.image_url} alt={option.title} className="w-12 h-12 rounded-md mr-4 object-cover"/>}
                        <div className="flex-1">
                            <p className="font-medium text-gray-900">{option.title}</p>
                            {option.description && <p className="text-sm text-gray-500">{option.description}</p>}
                        </div>
                        <input 
                            type="radio" 
                            name={component.id} 
                            value={option.id} 
                            onChange={handleChange}
                            className="h-5 w-5 accent-[#128c7e]"
                        />
                    </label>
                ))}
            </div>
        </div>
    );
};
const SwitchComponent: React.FC<{component: Switch}> = ({component}) => (
    <div className="flex items-center justify-between w-full py-3">
        <label htmlFor={component.id} className="text-base text-black">{component.label}</label>
        <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id={component.id} className="sr-only peer" defaultChecked={component['init-value']} />
            <span className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-green-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#128c7e]"></span>
        </label>
    </div>
);
const RichTextComponent: React.FC<{component: RichText}> = ({component}) => <p className="text-neutral-600 text-base whitespace-pre-wrap">{component.text}</p>; 
const EmbeddedLinkComponent: React.FC<{component: EmbeddedLink}> = ({component}) => <a href={component.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{component.text}</a>;
const ImageCarouselComponent: React.FC<{component: ImageCarousel}> = ({component}) => <div className="carousel w-full rounded-box">{component.images.map((img, index) => (<div key={index} className="carousel-item w-full"><img src={img.src} alt={img['alt-text']} className="w-full" /></div>))}</div>;
const ChipsSelectorComponent: React.FC<{component: ChipsSelector, onAction: (action: Action) => void}> = ({component, onAction}) => {
    const [selectedChip, setSelectedChip] = useState<string | null>(null);

    const handleClick = (chipId: string) => {
        setSelectedChip(chipId);
        if (component['on-select-action']) {
            onAction({...component['on-select-action'], payload: { chip_id: chipId }});
        }
    };

    return (
        <div className="w-full py-2">
            <div className="flex flex-wrap gap-2">
                {component.items.map(chip => {
                    const isSelected = selectedChip === chip.id;
                    return (
                        <button 
                            key={chip.id} 
                            onClick={() => handleClick(chip.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${isSelected ? 'bg-[#128c7e] text-white' : 'bg-gray-200 text-gray-800'}`}
                        >
                            {chip.title}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
const MediaUploadComponent: React.FC<{component: MediaUpload}> = ({component}) => <div className='my-1 w-full'><label className='block text-sm font-medium text-gray-500 mb-1'>{component.label}</label><div className="flex items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100"><p className="text-sm text-gray-500">Tap to upload</p></div></div>;
const OptInComponent: React.FC<{component: OptIn}> = ({component}) => <div className='my-1 w-full flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-green-50'><label htmlFor={component.name} className='font-medium text-green-800'>{component.label}</label><input type='checkbox' id={component.name} className='toggle toggle-success' /></div>;

const ComponentRenderer: React.FC<ComponentRendererProps> = ({ component, onAction }) => {
    const componentMap: { [key: string]: React.FC<any> } = {
        Heading: (props) => <HeadingComponent {...props} />,
        Subheading: (props) => <SubheadingComponent {...props} />,
        Body: (props) => <BodyComponent {...props} />,
        Caption: (props) => <CaptionComponent {...props} />,
        Footer: (props) => <FooterComponent {...props} onAction={onAction} />,
        Image: (props) => <ImageDisplayComponent {...props} />,
        TextInput: (props) => <TextInputComponent {...props} />,
        TextArea: (props) => <TextAreaComponent {...props} />,
        DatePicker: (props) => <DatePickerComponent {...props} />,
        Dropdown: (props) => <DropdownComponent {...props} onAction={onAction} />,
        CheckboxGroup: (props) => <CheckboxGroupComponent {...props} />,
        RadioButtonsGroup: (props) => <RadioButtonsGroupComponent {...props} onAction={onAction} />,
        Switch: (props) => <SwitchComponent {...props} />,
        RichText: (props) => <RichTextComponent {...props} />,
        EmbeddedLink: (props) => <EmbeddedLinkComponent {...props} />,
        ImageCarousel: (props) => <ImageCarouselComponent {...props} />,
        ChipsSelector: (props) => <ChipsSelectorComponent {...props} onAction={onAction} />,
        MediaUpload: (props) => <MediaUploadComponent {...props} />,
        OptIn: (props) => <OptInComponent {...props} />,
    };

    const RenderedComponent = componentMap[component.type];

    if (RenderedComponent) {
        return <RenderedComponent component={component} onAction={onAction} />;
    }

    return <div className="text-red-500">Composant inconnu: {component.type}</div>;
};

const WhatsAppPreview: React.FC<WhatsAppPreviewProps> = ({ show, onClose, screen, flowSettings, onAction, onBack, canGoBack }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50 backdrop-blur-sm">
      {/* Phone Mockup */}
      <div className="relative mx-auto border-gray-800 dark:border-gray-800 bg-gray-800 border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-xl">
          <div className="w-[12px] h-[12px] bg-gray-800 dark:bg-gray-800 absolute -left-[17px] top-[72px] rounded-l-lg"></div>
          <div className="w-[12px] h-[46px] bg-gray-800 dark:bg-gray-800 absolute -left-[17px] top-[124px] rounded-l-lg"></div>
          <div className="w-[12px] h-[46px] bg-gray-800 dark:bg-gray-800 absolute -left-[17px] top-[178px] rounded-l-lg"></div>
          <div className="w-[12px] h-[64px] bg-gray-800 dark:bg-gray-800 absolute -right-[17px] top-[142px] rounded-r-lg"></div>
          <div className="rounded-[2rem] overflow-hidden w-full h-full bg-[#ece5dd]">
              <div className="w-full h-full flex flex-col" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
                  {/* Header */}
                  <header className="bg-[#075e54] p-3 flex items-center justify-between flex-shrink-0 z-10">
                      <div className="flex items-center gap-2">
                          {canGoBack && (
                              <button onClick={onBack} className="text-white hover:text-gray-200">
                                  <ArrowLeft size={20} />
                              </button>
                          )}
                          <h2 className="text-base font-semibold text-white truncate">{screen.title}</h2>
                      </div>
                      <button onClick={onClose} className="text-white hover:text-gray-200">
                          <X size={20} />
                      </button>
                  </header>

                  {/* Content */}
                  <main className="flex-1 p-4 overflow-y-auto" style={{ backgroundImage: 'url(https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png)' }}>
                      <div className="space-y-4">
                          {screen.layout.children.map((component, index) => (
                              <ComponentRenderer key={index} component={component} onAction={onAction} />
                          ))}
                      </div>
                  </main>
              </div>
          </div>
      </div>
    </div>
  );
};

export default WhatsAppPreview;
