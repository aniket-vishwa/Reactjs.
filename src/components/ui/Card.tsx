import React from 'react';

interface CardProps {
  children: React.ReactNode;
  onClick?: () => void;
  selected?: boolean;
  className?: string;
}

const Card: React.FC<CardProps> = ({ 
  children, 
  onClick, 
  selected = false,
  className = ''
}) => {
  const baseClasses = 'bg-white rounded-lg shadow-md p-4 transition-all duration-200';
  const hoverClasses = onClick ? 'cursor-pointer hover:shadow-lg' : '';
  const selectedClasses = selected ? 'border-primary border-2 ring-2 ring-primary-light' : '';
  
  return (
    <div 
      className={`${baseClasses} ${hoverClasses} ${selectedClasses} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;