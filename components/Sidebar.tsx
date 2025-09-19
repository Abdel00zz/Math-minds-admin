import React from 'react';
import { LayoutDashboard, BookOpen, Users, Settings } from './icons';
import type { View } from '../types';

interface SidebarProps {
  currentView: View;
  onNavigate: (view: View) => void;
  onShowSettingsModal: () => void;
}

const NavItem: React.FC<{
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon: Icon, label, isActive, onClick }) => (
  <li>
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`flex items-center p-3 text-base font-normal rounded-lg transition-colors
        ${isActive 
            ? 'bg-primary-100 text-primary-700 font-semibold' 
            : 'text-gray-600 hover:bg-gray-100'
        }`}
    >
      <Icon className={`w-6 h-6 transition duration-75 ${isActive ? 'text-primary-600' : 'text-gray-500'}`} />
      <span className="ml-3">{label}</span>
    </a>
  </li>
);

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, onShowSettingsModal }) => {
  const navItems = [
    { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
    { id: 'activities', label: 'Activités', icon: BookOpen },
    { id: 'students', label: 'Élèves', icon: Users },
  ] as const;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0 flex flex-col" aria-label="Sidebar">
      <div className="flex-grow px-3 py-4 overflow-y-auto">
         <div className="flex items-center pl-2.5 mb-5 h-16">
          <span className="self-center text-2xl font-bold font-serif whitespace-nowrap text-primary-700">Pedago AI</span>
        </div>
        <ul className="space-y-2">
          {navItems.map((item) => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              isActive={currentView === item.id}
              onClick={() => onNavigate(item.id)}
            />
          ))}
        </ul>
      </div>
       <div className="px-3 py-4 border-t border-gray-200">
         <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onShowSettingsModal();
          }}
          className="flex items-center p-3 text-base font-normal rounded-lg text-gray-600 hover:bg-gray-100"
        >
          <Settings className="w-6 h-6 text-gray-500" />
          <span className="ml-3">Paramètres</span>
        </a>
      </div>
    </aside>
  );
};