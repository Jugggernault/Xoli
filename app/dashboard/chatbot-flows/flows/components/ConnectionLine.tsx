import React from 'react';

interface ConnectionLineProps {
  fromPos: { x: number; y: number };
  toPos: { x: number; y: number };
  isTemporary?: boolean;
}

const ConnectionLine: React.FC<ConnectionLineProps> = ({ fromPos, toPos, isTemporary = false }) => {
  const dx = toPos.x - fromPos.x;
  const dy = toPos.y - fromPos.y;

  // Create a nice horizontal curve
  const curveX = Math.abs(dx) * 0.6;
  
  const path = `M ${fromPos.x} ${fromPos.y} C ${fromPos.x + curveX} ${fromPos.y}, ${toPos.x - curveX} ${toPos.y}, ${toPos.x} ${toPos.y}`;

  return (
    <path
      d={path}
      stroke={isTemporary ? '#3b82f6' : '#2a5c8c'}
      strokeWidth="2.5"
      fill="none"
      strokeDasharray={isTemporary ? '5 5' : 'none'}
      className="transition-all duration-200"
    />
  );
};

export default ConnectionLine;