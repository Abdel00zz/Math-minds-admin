import React from 'react';
import { Modal, Button } from '../ui';
import { CheckCircle2, XCircle } from '../icons';

interface ImportStatusModalProps {
  status: {
    successes: string[];
    failures: string[];
  };
  onClose: () => void;
}

export const ImportStatusModal: React.FC<ImportStatusModalProps> = ({ status, onClose }) => {
  const { successes, failures } = status;
  const totalFiles = successes.length + failures.length;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Rapport d'Importation"
      footer={<Button onClick={onClose}>Fermer</Button>}
    >
      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
        <p className="text-sm text-gray-600">
          {totalFiles} fichier(s) traité(s).
        </p>

        {successes.length > 0 && (
          <div>
            <h4 className="font-semibold text-green-700 mb-2 flex items-center">
              <CheckCircle2 className="h-5 w-5 mr-2" />
              {successes.length} Succès
            </h4>
            <ul className="list-disc pl-5 space-y-1 text-sm text-gray-800 bg-green-50 p-3 rounded-md">
              {successes.map((msg, index) => (
                <li key={`succ-${index}`}>{msg}</li>
              ))}
            </ul>
          </div>
        )}

        {failures.length > 0 && (
          <div>
            <h4 className="font-semibold text-red-700 mb-2 flex items-center">
              <XCircle className="h-5 w-5 mr-2" />
              {failures.length} Échec(s)
            </h4>
            <ul className="list-disc pl-5 space-y-1 text-sm text-gray-800 bg-red-50 p-3 rounded-md">
              {failures.map((msg, index) => (
                <li key={`fail-${index}`}>{msg}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
};