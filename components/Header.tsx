import React from 'react';
import type { ClassLevel } from '../types';
import { Button } from './ui';
import { PlusCircle } from './icons';

interface HeaderProps {
  currentClassId: ClassLevel;
  availableClasses: ClassLevel[];
  onChangeClass: (classId: ClassLevel) => void;
  onShowImportActivityModal: () => void;
  onShowImportProgressionModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentClassId,
  availableClasses,
  onChangeClass,
  onShowImportActivityModal,
  onShowImportProgressionModal,
}) => {
  return (
    <header className="bg-white border-b border-gray-200">
        <div className="flex items-center justify-between p-4 h-16">
            <div className="flex items-center">
              <label htmlFor="class-select" className="text-sm font-medium text-gray-500 mr-2 whitespace-nowrap">
                Classe :
              </label>
              <select
                id="class-select"
                value={currentClassId}
                onChange={(e) => onChangeClass(e.target.value as ClassLevel)}
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2"
              >
                {availableClasses.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={onShowImportActivityModal}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Importer Activité
              </Button>
              <Button onClick={onShowImportProgressionModal}>
                <PlusCircle className="h-4 w-4 mr-2" />
                Importer Progression
              </Button>
            </div>
        </div>
    </header>
  );
};