

import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { CardConfig } from '../../types';

interface CardConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: CardConfig;
  onSave: (newConfig: CardConfig) => void;
  journeyTitle: string;
}

const ToggleSwitch: React.FC<{ label: string; enabled: boolean; setEnabled: (enabled: boolean) => void; description: string; }> = ({ label, enabled, setEnabled, description }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
    <div>
        <span className="font-medium text-gray-900 dark:text-gray-100">{label}</span>
        <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
    <button
      onClick={() => setEnabled(!enabled)}
      className={`${enabled ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'} relative inline-flex items-center h-6 rounded-full w-11 transition-colors flex-shrink-0`}
    >
      <span className={`${enabled ? 'translate-x-6' : 'translate-x-1'} inline-block w-4 h-4 transform bg-white rounded-full transition-transform`} />
    </button>
  </div>
);

const CardConfigModal: React.FC<CardConfigModalProps> = ({ isOpen, onClose, config, onSave, journeyTitle }) => {
  const [currentConfig, setCurrentConfig] = useState(config);

  useEffect(() => {
    setCurrentConfig(config);
  }, [config]);

  const handleSave = () => {
    onSave(currentConfig);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configuração de Cards"
      footer={
        <div className="w-full flex justify-end">
          <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700">Aplicar</button>
        </div>
      }
    >
      <div className="space-y-2">
         <p className="text-sm text-gray-600 dark:text-gray-400 pb-2">Escolha quais informações devem ser exibidas em todos os cards.</p>
        <ToggleSwitch
          label="Descrição"
          description="Mostra o texto descritivo do passo"
          enabled={currentConfig.showDescription}
          setEnabled={(e) => setCurrentConfig(prev => ({ ...prev, showDescription: e }))}
        />
        <ToggleSwitch
          label="Atores Envolvidos"
          description="Exibe as pessoas ou áreas envolvidas"
          enabled={currentConfig.showActors}
          setEnabled={(e) => setCurrentConfig(prev => ({ ...prev, showActors: e }))}
        />
        <ToggleSwitch
          label="Pontos de Contato"
          description="Mostra os canais de interação"
          enabled={currentConfig.showTouchpoints}
          setEnabled={(e) => setCurrentConfig(prev => ({ ...prev, showTouchpoints: e }))}
        />
        <ToggleSwitch
          label="Sentimento"
          description="Exibe o emoji de sentimento"
          enabled={currentConfig.showSentiment}
          setEnabled={(e) => setCurrentConfig(prev => ({ ...prev, showSentiment: e }))}
        />
        <ToggleSwitch
            label="Observações / Entrevistas"
            description="Exibe comentários e citações de usuários"
            enabled={currentConfig.showObservations}
            setEnabled={(e) => setCurrentConfig(prev => ({ ...prev, showObservations: e }))}
        />
        <ToggleSwitch
          label="Mídia (Imagens/Vídeos)"
          description="Mostra galeria de mídia vinculada"
          enabled={currentConfig.showMedia}
          setEnabled={(e) => setCurrentConfig(prev => ({ ...prev, showMedia: e }))}
        />
         <ToggleSwitch
          label="Tipo de Ação (Blueprint)"
          description="Exibe a categoria do card para o blueprint"
          enabled={currentConfig.showBlueprintLane}
          setEnabled={(e) => setCurrentConfig(prev => ({ ...prev, showBlueprintLane: e }))}
        />
      </div>
    </Modal>
  );
};

export default CardConfigModal;