

import React from 'react';
import Modal from '../ui/Modal';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (format: string) => void;
}

const ExportOption: React.FC<{ format: string; description: string; onClick: () => void; }> = ({ format, description, onClick }) => (
  <button
    onClick={onClick}
    className="w-full text-left p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all"
  >
    <div className="font-bold text-lg text-gray-800 dark:text-gray-200">{format}</div>
    <div className="text-sm text-gray-500 dark:text-gray-400">{description}</div>
  </button>
);

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, onExport }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Exportar Jornada"
      footer={<button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">Fechar</button>}
    >
      <div className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">Selecione o formato desejado para exportar a sua jornada.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ExportOption format="PDF" description="Ideal para compartilhar e imprimir." onClick={() => onExport('pdf')} />
          <ExportOption format="PNG" description="Imagem de alta qualidade para apresentações." onClick={() => onExport('png')} />
          <ExportOption format="SVG" description="Vetor escalável para web e edição." onClick={() => alert('Exportando como SVG...')} />
          <ExportOption format="Excel" description="Dados brutos para análise." onClick={() => alert('Exportando como Excel...')} />
        </div>
      </div>
    </Modal>
  );
};

export default ExportModal;