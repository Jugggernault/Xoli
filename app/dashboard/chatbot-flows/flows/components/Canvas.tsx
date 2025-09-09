import React, { forwardRef, useContext } from 'react';
import { Screen, Connection } from '../types';
import ScreenNode from './ScreenNode';
import ConnectionLine from './ConnectionLine';
import { FlowsBuilderContext } from './DashboardWhatsAppFlowsBuilder';

import { Plus } from 'lucide-react';

interface CanvasProps {
  screens: Screen[];
  connections: Connection[];
  selectedScreenId: string | null;
  onScreenMouseDown: (e: React.MouseEvent, screen: Screen) => void;
    onAddScreen: () => void;
  onDeleteScreen: (id: string) => void;
  connecting: { from: { screenId: string; handleId: string; }; pos: { x: number; y: number; } } | null;
  mousePosition: { x: number; y: number };
  onStartConnection: (from: { screenId: string; handleId: string }, pos: {x: number, y: number}) => void;
  onFinishConnection: (to: { screenId: string; handleId: string }, pos: { x: number; y: number }) => void;
}

const Canvas = forwardRef<HTMLDivElement, CanvasProps>(({
  screens,
  connections,
  selectedScreenId,
  onScreenMouseDown,
  connecting,
  mousePosition,
  onStartConnection,
  onFinishConnection,
  onAddScreen,
  onDeleteScreen
}, ref) => {
  const { handlePositions } = useContext(FlowsBuilderContext);

  const getHandlePosition = (screenId: string, handleId: string) => {
    const key = `${screenId}-${handleId}`;
    return handlePositions[key] || { x: 0, y: 0 }; // Default to origin if not yet registered
  };

  return (
    <div ref={ref} className="flex-1 bg-slate-50 relative overflow-hidden select-none flows-canvas" style={{ backgroundSize: '20px 20px', backgroundImage: 'radial-gradient(circle, #e2e8f0 1px, rgba(0,0,0,0) 1px)' }}>
      <div className="absolute top-4 right-4 z-10">
        <button 
          onClick={onAddScreen}
          className="px-4 py-2 bg-[#2a5c8c] text-white rounded-lg shadow-md hover:bg-[#1e4a6b] flex items-center gap-2 transition-all hover:scale-105 active:scale-95 flows-primary-btn"
        >
          <Plus size={16} />
          Ajouter un écran
        </button>
      </div>

      {screens.map(screen => (
        <ScreenNode
          key={screen.id}
          screen={screen}
          data={{ ...screen, label: screen.name, onDelete: onDeleteScreen }}
          isSelected={selectedScreenId === screen.id}
          onMouseDown={(e) => onScreenMouseDown(e, screen)}
          onStartConnection={onStartConnection}
          onFinishConnection={onFinishConnection}
          connecting={connecting}
        />
      ))}
      
      <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
        {connections.map((conn, index) => {
          const fromPos = getHandlePosition(conn.from.screenId, conn.from.handleId);
          const toPos = getHandlePosition(conn.to.screenId, conn.to.handleId);
          if (fromPos.x === 0 && fromPos.y === 0) return null; // Don't draw if position not ready
          return <ConnectionLine key={index} fromPos={fromPos} toPos={toPos} />;
        })}
        {connecting && (
          <ConnectionLine
            fromPos={connecting.pos}
            toPos={mousePosition}
            isTemporary={true}
          />
        )}
      </svg>
    </div>
  );
});

export default Canvas;