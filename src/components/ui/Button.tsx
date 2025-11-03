import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'ghost_danger' ;
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  className = '',
  ...props
}) => {
  // Apply 'font-sans' class which should pull from your tailwind.config.js 'Open Sans'
  const baseClasses = 'rounded-md font-medium transition-all duration-200 flex items-center justify-center font-sans'; // Added font-sans
  
  const variantClasses = {
    // Using custom colors defined in tailwind.config.js
    primary: 'bg-primary text-white hover:bg-primary-dark focus:ring-primary', // Use your primary color
    secondary: 'bg-secondary-dark text-gray-800 hover:bg-secondary focus:ring-primary', // Use a darker secondary for button background, text for contrast
    outline: 'bg-transparent border border-primary text-primary hover:bg-primary-light focus:ring-primary', // Outline uses primary color
    ghost: 'bg-transparent text-primary hover:bg-primary-light focus:ring-primary', // Ghost uses primary color
    danger: 'bg-danger text-white hover:bg-danger-light focus:ring-primary',
    ghost_danger: 'bg-transparent text-red hover:bg-danger-light focus:ring-danger', // Ghost uses primary color
  };
  
  const sizeClasses = {
    xs: 'text-xs px-2 py-1',
    sm: 'text-sm px-3 py-1.5',
    md: 'text-base px-4 py-2',
    lg: 'text-lg px-6 py-3'
  };
  
  const widthClass = fullWidth ? 'w-full' : '';
  
  const allClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${className}`;
  
  return (
    <button className={allClasses} {...props}>
      {children}
    </button>
  );
};

export default Button;