
import React, { useState, useRef, useCallback, useEffect, createContext } from 'react';
import { Screen, Connection, FlowSettings, FlowComponent, Action } from '../types';
import { THEMES } from '../constants';
import { FlowTemplate } from '../templates';
import Sidebar from './Sidebar';
import Canvas from './Canvas';
import WhatsAppPreview from './WhatsAppPreview';
import '../styles/flows-theme.css';

export const FlowsBuilderContext = createContext({
  registerHandlePosition: (key: string, pos: { x: number, y: number }) => {},
  handlePositions: {} as Record<string, {x: number, y: number}>,
  canvasRef: React.createRef<HTMLDivElement>(),
});

const DashboardWhatsAppFlowsBuilder = () => {
  const [screens, setScreens] = useState<Screen[]>([]);
  const [selectedScreenId, setSelectedScreenId] = useState<string | null>(null);
  const [previewScreenId, setPreviewScreenId] = useState<string | null>(null);
  const [previewHistory, setPreviewHistory] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [flowSettings, setFlowSettings] = useState<FlowSettings>({
    name: 'Mon Flow WhatsApp',
    description: 'Description du flow',
    theme: 'green',
    language: 'fr'
  });

  const loadTemplate = (template: FlowTemplate) => {
    setScreens(template.screens);
    setConnections(template.connections);
    setSelectedScreenId(null);
  };

  const canvasRef = useRef<HTMLDivElement>(null);
  const selectedScreen = screens.find(s => s.id === selectedScreenId);
  const previewScreen = screens.find(s => s.id === previewScreenId);
  const currentTheme = THEMES[flowSettings.theme];

  const [draggingScreenId, setDraggingScreenId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connecting, setConnecting] = useState<{ from: { screenId: string; handleId: string; }; pos: { x: number; y: number; } } | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [handlePositions, setHandlePositions] = useState<Record<string, { x: number, y: number }>>({});

  const registerHandlePosition = useCallback((key: string, pos: { x: number, y: number }) => {
    setHandlePositions(prev => {
      const existing = prev[key];
      if (existing && existing.x === pos.x && existing.y === pos.y) return prev;
      return { ...prev, [key]: pos };
    });
  }, []);

  const addScreen = () => {
    const newScreen: Screen = {
      id: `screen_${Date.now()}`,
      name: `Écran ${screens.length + 1}`,
      title: `Titre de l'écran ${screens.length + 1}`,
      layout: { type: 'SingleColumnLayout', children: [] },
      x: (screens.length % 5) * 350 + 100,
      y: Math.floor(screens.length / 5) * 250 + 100,
    };
    setScreens([...screens, newScreen]);
    setSelectedScreenId(newScreen.id);
  };

  const updateScreen = (updatedScreen: Screen) => {
    setScreens(screens.map(s => s.id === updatedScreen.id ? updatedScreen : s));
  };

  const deleteScreen = (screenId: string) => {
    setScreens(screens.filter(s => s.id !== screenId));
    setConnections(connections.filter(c => c.from.screenId !== screenId && c.to.screenId !== screenId));
    if (selectedScreenId === screenId) setSelectedScreenId(null);
  };

  const addComponent = (component: FlowComponent) => {
    if (!selectedScreenId) return;
    setScreens(screens.map(screen => {
      if (screen.id === selectedScreenId) {
        return { ...screen, layout: { ...screen.layout, children: [...screen.layout.children, component] } };
      }
      return screen;
    }));
  };

  const updateComponent = (index: number, updatedComponent: FlowComponent) => {
    if (!selectedScreenId) return;
    setScreens(screens.map(screen => {
      if (screen.id === selectedScreenId) {
        const newChildren = [...screen.layout.children];
        newChildren[index] = updatedComponent;
        return { ...screen, layout: { ...screen.layout, children: newChildren } };
      }
      return screen;
    }));
  };

  const deleteComponent = (componentIndex: number) => {
    if (!selectedScreenId) return;
    setScreens(screens.map(screen => {
      if (screen.id === selectedScreenId) {
        const newChildren = [...screen.layout.children];
        newChildren.splice(componentIndex, 1);
        return { ...screen, layout: { ...screen.layout, children: newChildren } };
      }
      return screen;
    }));
  };

  const handleScreenMouseDown = (e: React.MouseEvent, screen: Screen) => {
    if ((e.target as HTMLElement).closest('.handle')) return;
    setDraggingScreenId(screen.id);
    const rect = (e.target as HTMLElement).closest('.screen-node')?.getBoundingClientRect();
    if (rect) setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const canvasX = e.clientX - rect.left;
    const canvasY = e.clientY - rect.top;
    setMousePosition({ x: canvasX, y: canvasY });
    if (draggingScreenId) {
      setScreens(screens => screens.map(s =>
        s.id === draggingScreenId ? { ...s, x: canvasX - dragOffset.x, y: canvasY - dragOffset.y } : s
      ));
    }
  }, [draggingScreenId, dragOffset]);

  const handleMouseUp = () => setDraggingScreenId(null);
  const cancelConnection = () => setConnecting(null);

  const startConnection = (from: { screenId: string; handleId: string }, pos: {x: number, y: number}) => {
    setConnecting({ from, pos });
  };

  const finishConnection = (to: { screenId: string; handleId: string }, toPos: { x: number; y: number; }) => {
    if (!connecting) return;
    if (connecting.from.screenId === to.screenId) return cancelConnection();
    registerHandlePosition(`${connecting.from.screenId}-${connecting.from.handleId}`, connecting.pos);
    registerHandlePosition(`${to.screenId}-${to.handleId}`, toPos);
    const newConnection: Connection = { from: connecting.from, to };
    const filteredConnections = connections.filter(c => !(c.from.screenId === newConnection.from.screenId && c.from.handleId === newConnection.from.handleId));
    setConnections([...filteredConnections, newConnection]);
    setConnecting(null);
  };

  const handleAction = (action: Action) => {
    if (action.name === 'navigate' && action.payload?.screen_id) {
      setPreviewHistory([...previewHistory, action.payload.screen_id]);
      setPreviewScreenId(action.payload.screen_id);
    }
  };

  const handleBack = () => {
    const newHistory = [...previewHistory];
    newHistory.pop();
    const previousScreenId = newHistory[newHistory.length - 1] || null;
    setPreviewHistory(newHistory);
    setPreviewScreenId(previousScreenId);
    if (!previousScreenId) {
      closePreview();
    }
  };

  const startPreview = () => {
    if (screens.length > 0) {
      const firstScreenId = screens[0].id;
      setPreviewScreenId(firstScreenId);
      setPreviewHistory([firstScreenId]);
      setShowPreview(true);
    }
  };

  const closePreview = () => {
    setShowPreview(false);
    setPreviewScreenId(null);
    setPreviewHistory([]);
  };

  const exportFlow = () => {
    const flowData = { version: "3.0", flowSettings, screens, connections };
    const blob = new Blob([JSON.stringify(flowData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${flowSettings.name.replace(/\s+/g, '_').toLowerCase()}_flow.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const moveHandler = (e: MouseEvent) => handleMouseMove(e);
    const upHandler = () => {
      if(draggingScreenId) handleMouseUp();
      if(connecting) cancelConnection();
    };

    if (draggingScreenId || connecting) {
      window.addEventListener('mousemove', moveHandler);
      window.addEventListener('mouseup', upHandler);
    } 
    return () => {
      window.removeEventListener('mousemove', moveHandler);
      window.removeEventListener('mouseup', upHandler);
    };
  }, [draggingScreenId, connecting, handleMouseMove]);

  return (
    <FlowsBuilderContext.Provider value={{ registerHandlePosition, handlePositions, canvasRef }}>
      {/* Changement principal : h-screen remplacé par h-full + classes pour le thème du site */}
      <div className="h-full flex bg-gray-50 font-sans flows-theme">
        <Sidebar 
          screens={screens}
          selectedScreen={selectedScreen}
          setSelectedScreenId={setSelectedScreenId}
          onAddComponent={addComponent}
          onUpdateComponent={updateComponent}
          onDeleteComponent={deleteComponent}
          updateScreen={updateScreen}
          deleteScreen={deleteScreen}
          flowSettings={flowSettings}
          setFlowSettings={setFlowSettings}
          currentTheme={currentTheme}
          startPreview={startPreview}
          exportFlow={exportFlow}
          loadTemplate={loadTemplate}
        />
        <Canvas
          ref={canvasRef}
          screens={screens}
          connections={connections}
          selectedScreenId={selectedScreenId}
          onScreenMouseDown={handleScreenMouseDown}
          onAddScreen={addScreen}
          onDeleteScreen={deleteScreen}
          connecting={connecting}
          mousePosition={mousePosition}
          onStartConnection={startConnection}
          onFinishConnection={finishConnection}
        />
        {previewScreen && (
          <WhatsAppPreview
            show={showPreview}
            onClose={closePreview}
            screen={previewScreen}
            flowSettings={flowSettings}
            onAction={handleAction}
            onBack={handleBack}
            canGoBack={previewHistory.length > 1}
          />
        )}
      </div>
    </FlowsBuilderContext.Provider>
  );
};

export default DashboardWhatsAppFlowsBuilder;
