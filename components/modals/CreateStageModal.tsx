
import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { JourneyData } from '../../types';
import { findSimilarStageInJourney } from '../../services/geminiService';

interface CreateStageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (stageTitle: string) => void;
  onSaveWithSuggestions: (stageTitle: string, cardTitles: string[]) => void;
  journey: JourneyData;
}

const LightbulbIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-yellow-400 mr-2"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>;
const SparklesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 mr-2"><path d="m12 3-1.9 1.9a2.5 2.5 0 0 0 0 3.54l6.1 6.1a2.5 2.5 0 0 0 3.54 0L21 12Z"/><path d="M5.1 16.9a2.5 2.5 0 0 0 0 3.54l1.9 1.9"/><path d="M3 21 21 3"/></svg>;

const CreateStageModal: React.FC<CreateStageModalProps> = ({ isOpen, onClose, onSave, onSaveWithSuggestions, journey }) => {
  const [title, setTitle] = useState('');
  const [similarityResult, setSimilarityResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setTitle('');
      setSimilarityResult(null);
      setIsLoading(false);
    }
  }, [isOpen]);

  const handleCheckSimilarity = async () => {
    if (!title.trim()) return;
    setIsLoading(true);
    setSimilarityResult(null);
    const result = await findSimilarStageInJourney(journey, title);
    setSimilarityResult(result);
    setIsLoading(false);
  };
  
  const handleSave = () => {
    if (title.trim()) {
      onSave(title.trim());
    }
  };
  
  const handleUseSuggestions = () => {
    if (title.trim() && similarityResult?.suggestedActions) {
      onSaveWithSuggestions(title.trim(), similarityResult.suggestedActions);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Criar Nova Etapa"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">Cancelar</button>
          <button onClick={handleSave} disabled={!title.trim()} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">Salvar</button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="stage-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nome da Etapa</label>
          <input
            type="text"
            id="stage-name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="ex: Onboarding"
          />
        </div>

        <div className="mt-2">
            <button 
                onClick={handleCheckSimilarity} 
                disabled={!title.trim() || isLoading} 
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-violet-600 border border-transparent rounded-md hover:bg-violet-700 disabled:bg-violet-400 dark:disabled:bg-violet-800 disabled:cursor-not-allowed"
            >
                <SparklesIcon/>
                {isLoading ? 'Analisando...' : 'Buscar etapas similares com IA'}
            </button>
        </div>
        
        {isLoading && <div className="text-sm text-center text-gray-500 dark:text-gray-400">Buscando sugestões...</div>}

        {similarityResult && (
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 text-yellow-800 dark:text-yellow-300">
            <div className="flex">
              <LightbulbIcon/>
              <div>
                <h4 className="font-bold">Análise da IA</h4>
                {similarityResult.isSimilar && <p className="text-sm mt-1">Esta etapa parece ser similar a **{similarityResult.similarStageTitle}**. {similarityResult.reason}</p>}
                {!similarityResult.isSimilar && <p className="text-sm mt-1">Nenhuma etapa similar encontrada. Continue para criar uma nova.</p>}
                
                {similarityResult.suggestedActions?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide mb-1">Ações sugeridas:</p>
                    <ul className="list-disc list-inside text-sm">
                      {similarityResult.suggestedActions.map((action: string) => <li key={action}>{action}</li>)}
                    </ul>
                    <button 
                      onClick={handleUseSuggestions}
                      className="mt-3 text-sm bg-yellow-200 dark:bg-yellow-700/50 px-3 py-1.5 rounded-md hover:bg-yellow-300 dark:hover:bg-yellow-600/50 font-semibold"
                    >
                      Criar etapa com estas ações
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </Modal>
  );
};

export default CreateStageModal;