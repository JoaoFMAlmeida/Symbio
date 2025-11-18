
import React from 'react';
import Modal from '../ui/Modal';

interface AiActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  result: any | null;
  title: string;
  actionType: 'insight' | 'enhance' | 'compare' | null;
  targetType: 'card' | 'stage' | null;
  onApplyEnhancement?: (enhancements: any) => void;
}

const AiActionModal: React.FC<AiActionModalProps> = ({ isOpen, onClose, isLoading, result, title, actionType, targetType, onApplyEnhancement }) => {

  const renderResult = () => {
    if (typeof result === 'string') {
        return <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: result.replace(/\n/g, '<br />') }} />;
    }
    if (typeof result === 'object' && result !== null) {
        if (targetType === 'card') {
            return (
                <div>
                    <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">A IA sugere as seguintes melhorias. Você pode aplicá-las diretamente no card.</p>
                    <ul className="space-y-3 text-sm">
                        {result.title && <li><strong>Título:</strong> {result.title}</li>}
                        {result.description && <li><strong>Descrição:</strong> {result.description}</li>}
                        {result.actors && result.actors.length > 0 && <li><strong>Atores Adicionais:</strong> {result.actors.join(', ')}</li>}
                        {result.touchpoints && result.touchpoints.length > 0 && <li><strong>Pontos de Contato Adicionais:</strong> {result.touchpoints.join(', ')}</li>}
                    </ul>
                </div>
            )
        }
        if (targetType === 'stage') {
            return (
                <div>
                    <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">A IA sugere as seguintes melhorias para a etapa. Você pode aplicá-las diretamente.</p>
                    <ul className="space-y-3 text-sm">
                        {result.title && <li><strong>Título:</strong> {result.title}</li>}
                        {result.newActions && result.newActions.length > 0 && <li><strong>Novas Ações Sugeridas:</strong> {result.newActions.join(', ')}</li>}
                    </ul>
                </div>
            )
        }
    }
    return <p className="text-sm text-gray-500">A IA não retornou um resultado válido. Tente novamente.</p>;
  }
  
  const handleApply = () => {
    if (onApplyEnhancement && typeof result === 'object' && result !== null) {
        onApplyEnhancement(result);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="lg"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
            Fechar
          </button>
          {actionType === 'enhance' && !isLoading && result && (
             <button onClick={handleApply} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700">
                Aplicar Melhorias
            </button>
          )}
        </>
      }
    >
      {isLoading ? (
        <div className="text-center py-10">
          <div className="text-gray-500 dark:text-gray-400">A IA está processando sua solicitação...</div>
        </div>
      ) : (
        result ? renderResult() : <p className="text-sm text-gray-500">Não foi possível obter um resultado da IA.</p>
      )}
    </Modal>
  );
};

export default AiActionModal;