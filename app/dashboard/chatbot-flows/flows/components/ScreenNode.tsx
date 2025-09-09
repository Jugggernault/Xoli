import React, { useContext, useLayoutEffect, useRef } from 'react';
import { Screen } from '../types';
import { COMPONENT_CATEGORIES } from '../constants';
import { Move, Layers } from 'lucide-react';
import { FlowsBuilderContext } from './DashboardWhatsAppFlowsBuilder';

import { Trash2 } from 'lucide-react';

interface ScreenNodeProps {
  screen: Screen;
  isSelected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onStartConnection: (from: { screenId: string; handleId: string }, pos: {x: number, y: number}) => void;
  onFinishConnection: (to: { screenId: string; handleId: string }, pos: { x: number; y: number }) => void;
  connecting: { from: { screenId: string; handleId: string; }; pos: { x: number; y: number; } } | null;
  data: Screen & { 
    label: string; 
    onDelete: (id: string) => void; 
  };
}

const Handle: React.FC<{
  type: 'in' | 'out';
  onMouseDown?: (e: React.MouseEvent) => void;
  onMouseUp?: (e: React.MouseEvent) => void;
  className?: string;
  isHot?: boolean;
  handleRef: (node: HTMLDivElement | null) => void;
}> = ({ type, onMouseDown, onMouseUp, className = '', isHot = false, handleRef }) => (
  <div
    ref={handleRef}
    onMouseDown={onMouseDown}
    onMouseUp={onMouseUp}
    className={`absolute w-3 h-3 rounded-full border-2 border-white shadow-md cursor-pointer transition-all duration-150
      ${type === 'in' ? 'bg-blue-500 -left-1.5' : 'bg-[#2a5c8c] -right-1.5'}
      ${isHot ? 'scale-150 ring-4 ring-[#2a5c8c]/30' : ''}
      ${className}`
    }
  />
);

// Flatten components for easy lookup
const allComponents = COMPONENT_CATEGORIES.flatMap(cat => cat.components);

const ScreenNode: React.FC<ScreenNodeProps> = ({ screen, isSelected, onMouseDown, onStartConnection, onFinishConnection, connecting, data }) => {
  const isConnectingFromAnotherNode = connecting && connecting.from.screenId !== screen.id;
  
  const { registerHandlePosition, canvasRef } = useContext(FlowsBuilderContext);
  const handleRefs = useRef(new Map<string, HTMLDivElement>());

  useLayoutEffect(() => {
    if (!canvasRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();

    handleRefs.current.forEach((node, handleId) => {
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const pos = {
        x: rect.left + rect.width / 2 - canvasRect.left,
        y: rect.top + rect.height / 2 - canvasRect.top,
      };
      registerHandlePosition(`${screen.id}-${handleId}`, pos);
    });
  }, [screen.x, screen.y, screen.layout, registerHandlePosition, canvasRef, screen.id]);


  const handleOutMouseDown = (e: React.MouseEvent, handleId: string) => {
    e.stopPropagation();
    
    const node = handleRefs.current.get(handleId);
    if (!canvasRef.current || !node) return;
    
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const handleRect = node.getBoundingClientRect();

    const startPos = {
      x: handleRect.left + handleRect.width / 2 - canvasRect.left,
      y: handleRect.top + handleRect.height / 2 - canvasRect.top,
    };
    
    onStartConnection(
      { screenId: screen.id, handleId },
      startPos
    );
  };

  const handleInMouseUp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isConnectingFromAnotherNode) {
        if (!canvasRef.current) return;
        const canvasRect = canvasRef.current.getBoundingClientRect();
        const handleRect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const endPos = {
            x: handleRect.left + handleRect.width / 2 - canvasRect.left,
            y: handleRect.top + handleRect.height / 2 - canvasRect.top,
        };
        
        onFinishConnection({ screenId: screen.id, handleId: 'in' }, endPos);
    }
  };
  
  const setHandleRef = (handleId: string, node: HTMLDivElement | null) => {
      if (node) {
          handleRefs.current.set(handleId, node);
      } else {
          handleRefs.current.delete(handleId);
      }
  };

  return (
    <div
      className={`absolute p-3 rounded-lg border-2 cursor-grab active:cursor-grabbing w-72 shadow-lg transition-all duration-150 bg-white flows-screen-node group ${
        isSelected ? 'border-[#2a5c8c] ring-2 ring-[#2a5c8c]/20 selected' : 'border-gray-200'
      } ${
        connecting && !isConnectingFromAnotherNode ? 'opacity-100' : connecting ? 'opacity-60' : 'opacity-100'
      }`}
      style={{ left: screen.x, top: screen.y, willChange: 'transform' }}
      onMouseDown={onMouseDown}
    >
      <Handle type="in" onMouseUp={handleInMouseUp} className="top-1/2 -translate-y-1/2" isHot={isConnectingFromAnotherNode} handleRef={(node) => setHandleRef('in', node)} />
      <Handle type="out" onMouseDown={(e) => handleOutMouseDown(e, 'out')} className="top-1/2 -translate-y-1/2" handleRef={(node) => setHandleRef('out', node)} />

      <div className="flex items-center gap-3 mb-2">
        <div className={`w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-gray-500 text-lg flex-shrink-0`}>
          <Layers size={18} />
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="flex justify-between items-center">
            <div className="font-bold text-lg text-gray-800">{screen.name}</div>
            <button 
              onClick={(e) => { 
                e.stopPropagation(); 
                data.onDelete(screen.id); 
              }} 
              className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={16} />
            </button>
          </div>
          <p className="text-xs text-gray-500">{screen.title}</p>
        </div>
        <Move size={14} className="text-gray-400" />
      </div>

      <div className="text-xs text-gray-700 p-2 bg-gray-50/70 rounded-md relative min-h-[4rem]">
        <h4 className='font-medium text-gray-500 mb-2'>Composants</h4>
        <div className='space-y-1'>
          {screen.layout.children.length > 0 ? screen.layout.children.map((comp, index) => {
            const compInfo = allComponents.find(c => c.type === comp.type);
            const Icon = compInfo?.icon;
            return (
              <div key={index} className='flex items-center gap-2 bg-white/50 p-1 rounded'>
                {Icon && <Icon size={14} className='text-gray-600' />}
                <span className='text-xs'>{compInfo?.label || comp.type}</span>
              </div>
            )
          }) : (
            <p className='text-center text-gray-400 italic text-[11px] py-3'>Aucun composant</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScreenNode;