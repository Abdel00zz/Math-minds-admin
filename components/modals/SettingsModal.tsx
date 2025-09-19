
import React, { useRef, useState, useEffect } from 'react';
import { Modal, Button } from '../ui';
import { Download, Upload, Trash2 } from '../icons';

interface SettingsModalProps {
  initialTab: 'data' | 'help' | 'danger';
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  onClose: () => void;
}

type Tab = 'data' | 'help' | 'danger';

export const SettingsModal: React.FC<SettingsModalProps> = ({ initialTab, onExport, onImport, onReset, onClose }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
    }
  };

  const handleResetClick = () => {
    if (window.confirm("Êtes-vous sûr de vouloir réinitialiser toutes les données de l'application ? Cette action est irréversible.")) {
      onReset();
    }
  };
  
  const TabButton: React.FC<{tabId: Tab, children: React.ReactNode}> = ({ tabId, children }) => (
    <button
        onClick={() => setActiveTab(tabId)}
        className={`px-4 py-2 text-sm font-medium rounded-md ${
            activeTab === tabId
            ? 'bg-primary-100 text-primary-700'
            : 'text-gray-600 hover:bg-gray-100'
        }`}
    >
        {children}
    </button>
  );

  return (
    <Modal isOpen={true} onClose={onClose} title="Paramètres et Aide">
      <div className="flex border-b mb-4">
        <TabButton tabId="data">Gestion des Données</TabButton>
        <TabButton tabId="help">Aide (Formats)</TabButton>
        <TabButton tabId="danger">Zone de Danger</TabButton>
      </div>

      <div>
        {activeTab === 'data' && (
             <div className="space-y-4">
                <h4 className="font-semibold mb-2 text-lg">Sauvegarde et Restauration</h4>
                <p className="text-sm text-gray-600 mb-4">Exportez toutes vos données (activités, élèves, progressions) dans un unique fichier JSON. Vous pourrez l'utiliser pour restaurer votre état à tout moment.</p>
                <div className="flex gap-2">
                    <Button variant="secondary" onClick={onExport}>
                    <Download className="h-4 w-4 mr-2" />
                    Exporter les données
                    </Button>
                    <Button variant="secondary" onClick={handleImportClick}>
                    <Upload className="h-4 w-4 mr-2" />
                    Importer une sauvegarde
                    </Button>
                    <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".json"
                    />
                </div>
            </div>
        )}
        {activeTab === 'help' && (
            <div>
                 <h4 className="font-semibold mb-2 text-lg">Format des Fichiers</h4>
                 <div className="space-y-4 text-sm">
                    <div>
                        <h5 className="font-medium">Fichier d'Activité (.json)</h5>
                        <pre className="mt-1 bg-gray-100 p-2 rounded-md text-xs overflow-x-auto">
                            <code>{`{\n  "level": "1ère Bac...",\n  "chapter": "Nom du Chapitre",\n  "quiz": [{ "id": "q1", "question": "...", "options": [...] }],\n  "exercises": [{ "id": "ex1", "title": "...", "statement": "..." }]\n}`}</code>
                        </pre>
                    </div>
                    <div>
                        <h5 className="font-medium">Fichier de Progression (.json)</h5>
                        <pre className="mt-1 bg-gray-100 p-2 rounded-md text-xs overflow-x-auto">
                            <code>{`{\n  "studentName": "Nom de l'élève",\n  "studentLevel": "1ère Bac...",\n  "timestamp": 1678886400000,\n  "results": [...]\n}`}</code>
                        </pre>
                    </div>
                 </div>
            </div>
        )}
        {activeTab === 'danger' && (
           <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
                <h4 className="font-semibold text-red-800 text-lg mb-2">Réinitialiser l'Application</h4>
                <p className="text-sm text-red-700 mb-4">La réinitialisation effacera de manière permanente toutes les activités, tous les élèves et toutes les progressions de toutes les classes.</p>
                <Button variant="danger" onClick={handleResetClick}>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Réinitialiser maintenant
                </Button>
            </div>
        )}
      </div>
    </Modal>
  );
};
