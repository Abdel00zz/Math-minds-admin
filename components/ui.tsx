// FIX: Implemented missing UI components to resolve module errors.
import React, { ReactNode } from 'react';

// --- Button ---
// FIX: Added a 'size' prop to support different button sizes and resolve type errors in App.tsx.
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'default' | 'sm';
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'default', ...props }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors";
  const variantClasses = {
    primary: "bg-primary-600 text-white hover:bg-primary-700 focus-visible:ring-primary-500",
    secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300 focus-visible:ring-gray-400",
    danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500",
  };
  const sizeClasses = {
    default: "px-4 py-2 text-sm",
    sm: "p-2 text-sm",
  }

  return <button className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]}`} {...props}>{children}</button>;
};

// --- Modal ---
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'default' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer, size = 'default' }) => {
  if (!isOpen) return null;

  const sizeClasses = {
    default: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" aria-modal="true" role="dialog">
      <div className="fixed inset-0" onClick={onClose}></div>
      <div className={`relative bg-white rounded-lg shadow-xl w-full ${sizeClasses[size]} m-4`}>
        <div className="flex items-start justify-between p-4 border-b rounded-t">
          <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
          <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center" onClick={onClose}>
            &times;
            <span className="sr-only">Close modal</span>
          </button>
        </div>
        <div className="p-6 space-y-6">
          {children}
        </div>
        {footer && (
          <div className="flex items-center justify-end p-4 space-x-2 border-t border-gray-200 rounded-b">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// --- FormGroup ---
interface FormGroupProps {
  label: string;
  htmlFor: string;
  children: ReactNode;
}

export const FormGroup: React.FC<FormGroupProps> = ({ label, htmlFor, children }) => {
  return (
    <div>
      <label htmlFor={htmlFor} className="block mb-2 text-sm font-medium text-gray-900">{label}</label>
      {children}
    </div>
  );
};

// --- Card ---
interface CardProps {
  children: ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-sm ${className}`}>
      {children}
    </div>
  );
};