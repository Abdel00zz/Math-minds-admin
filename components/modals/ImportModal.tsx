import React, { useState } from 'react';
import { Modal, Button, FormGroup } from '../ui';

interface ImportModalProps {
  title: string;
  onImport: (files: FileList) => void;
  onClose: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({ title, onImport, onClose }) => {
  const [files, setFiles] = useState<FileList | null>(null);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => setFiles(e.target.files);
  
  const handleImportClick = () => {
    if (files) {
      onImport(files);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={title} footer={
      <>
        <Button variant="secondary" onClick={onClose}>Annuler</Button>
        <Button onClick={handleImportClick} disabled={!files || files.length === 0}>Importer</Button>
      </>
    }>
      <FormGroup label="Fichiers JSON (.json)" htmlFor="file-upload">
        <input 
          id="file-upload"
          type="file" 
          multiple 
          accept=".json" 
          onChange={handleFileChange} 
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer" 
        />
      </FormGroup>
      <p className="text-xs text-gray-500 mt-2">Vous pouvez sélectionner plusieurs fichiers à la fois.</p>
    </Modal>
  );
};
