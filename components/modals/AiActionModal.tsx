

import React, { useState, useEffect } from 'react';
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
  onRegenerate?: () => void;
  onSaveInsight?: (text: string) => void;
}

const RefreshIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M3 21v-5h5"></path></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;

const AiActionModal: React.FC<AiActionModalProps> = ({ isOpen, onClose, isLoading, result, title, actionType, targetType, onApplyEnhancement, onRegenerate, onSaveInsight }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    if (isOpen) {
      setIsEditing(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (typeof result === 'string') {
      setEditText(result);
    }
  }, [result]);

  const handleSaveEdit = () => {
    if (onSaveInsight) {
      onSaveInsight(editText);
      setIsEditing(false);
    }
  };

  const renderResult = () => {
    if (actionType === 'insight' && isEditing) {
      return (
        <textarea
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          className="w-full h-64 p-3 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 resize-none text-sm"
          placeholder="Edite seu insight aqui..."
        />
      );
    }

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

  const renderFooter = () => {
    if (actionType === 'insight' && isEditing) {
      return (
        <>
          <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
            Cancelar
          </button>
          <button onClick={handleSaveEdit} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700">
            Salvar
          </button>
        </>
      );
    }

    return (
      <>
        {actionType === 'insight' && !isLoading && (
          <div className="mr-auto flex space-x-2">
            {onRegenerate && (
              <button onClick={onRegenerate} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-transparent rounded-md hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 flex items-center">
                <RefreshIcon />
                Gerar novamente
              </button>
            )}
            <button onClick={() => setIsEditing(true)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-transparent rounded-md hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 flex items-center">
              <EditIcon />
              Editar
            </button>
          </div>
        )}

        <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
          Fechar
        </button>
        
        {actionType === 'enhance' && !isLoading && result && (
            <button onClick={handleApply} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700">
              Aplicar Melhorias
          </button>
        )}
      </>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="lg"
      footer={renderFooter()}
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