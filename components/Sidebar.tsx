

import React, { useState, useEffect } from 'react';
import { CardData, StageData, JourneyData, ModalType } from '../types';
import { getJourneyInsights } from '../services/geminiService';

interface SidebarProps {
  selectedCard: CardData | null;
  selectedStage: StageData | null;
  journey: JourneyData;
  onOpenModal: (modal: ModalType, cardId?: string, stageId?: string) => void;
}

type Tab = 'Detalhes' | 'Análise IA';

const Sidebar: React.FC<SidebarProps> = ({ selectedCard, selectedStage, journey, onOpenModal }) => {
  return null;
  const [activeTab, setActiveTab] = useState<Tab>('Detalhes');
  const [insights, setInsights] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (activeTab === 'Análise IA') {
      fetchInsights();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, journey]);
  
  // When selected card changes, switch back to details tab
  useEffect(() => {
    setActiveTab('Detalhes');
  }, [selectedCard]);


  const fetchInsights = async () => {
    setIsLoading(true);
    const result = await getJourneyInsights(journey);
    setInsights(result);
    setIsLoading(false);
  };

  return (
    <aside className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 p-6 flex flex-col shrink-0">
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4">
        <TabButton name="Detalhes" activeTab={activeTab} setActiveTab={setActiveTab} />
        <TabButton name="Análise IA" activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'Detalhes' && (
          <DetailsPanel selectedCard={selectedCard} selectedStage={selectedStage} onOpenModal={onOpenModal} />
        )}
        {activeTab === 'Análise IA' && (
          <InsightsPanel insights={insights} isLoading={isLoading} onRefresh={fetchInsights} />
        )}
      </div>
    </aside>
  );
};

const TabButton: React.FC<{ name: Tab; activeTab: Tab; setActiveTab: (tab: Tab) => void }> = ({ name, activeTab, setActiveTab }) => (
  <button
    onClick={() => setActiveTab(name)}
    className={`px-4 py-2 text-sm font-medium transition-colors ${
      activeTab === name
        ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400'
        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
    }`}
  >
    {name}
  </button>
);

const DetailsPanel: React.FC<{ selectedCard: CardData | null, selectedStage: StageData | null, onOpenModal: (modal: ModalType, cardId?: string, stageId?: string) => void }> = ({ selectedCard, selectedStage, onOpenModal }) => {
  if (!selectedCard || !selectedStage) {
    return <div className="text-center text-gray-500 dark:text-gray-400 mt-10">Selecione um card para ver os detalhes.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Na etapa: <span className="font-medium text-gray-700 dark:text-gray-300">{selectedStage.title}</span></p>
          <h3 className="font-semibold text-lg mb-2">{selectedCard.title}</h3>
        </div>
        <button
          onClick={() => onOpenModal('EDIT_CARD', selectedCard.id, selectedStage.id)}
          className="flex items-center text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L16.732 3.732z" /></svg>
          Editar
        </button>
      </div>
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{selectedCard.description}</p>
      </div>
      <DetailSection title="Atores" items={selectedCard.actors} />
      <DetailSection title="Pontos de Contato" items={selectedCard.touchpoints} />
      <DetailSection title="Sentimento">
        <p className="text-sm text-gray-700 dark:text-gray-300">{selectedCard.emoji} {selectedCard.sentiment}</p>
      </DetailSection>
       {selectedCard.media && selectedCard.media.length > 0 && (
        <DetailSection title="Mídia">
            <img src={selectedCard.media[0]} alt="media" className="w-full h-auto rounded-lg object-cover" />
        </DetailSection>
      )}
    </div>
  );
};

const DetailSection: React.FC<{ title: string; items?: string[]; children?: React.ReactNode }> = ({ title, items, children }) => (
  <div>
    <h4 className="text-xs text-gray-400 uppercase font-bold mb-2">{title}</h4>
    {items ? (
      <div className="flex flex-wrap gap-2">
        {items.map(item => (
          <span key={item} className="bg-gray-100 dark:bg-gray-700 text-sm px-3 py-1 rounded-full">{item}</span>
        ))}
      </div>
    ) : children}
  </div>
);

const RefreshIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M3 21v-5h5"></path></svg>;

const InsightsPanel: React.FC<{ insights: string, isLoading: boolean, onRefresh: () => void }> = ({ insights, isLoading, onRefresh }) => {
  if (isLoading) {
    return <div className="text-center text-gray-500 mt-10">Gerando análise com IA...</div>;
  }

  return (
    <div>
        <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-lg">Análise da Jornada</h3>
            <button onClick={onRefresh} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500" title="Atualizar Análise">
                <RefreshIcon/>
            </button>
        </div>
      <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: insights.replace(/\n/g, '<br />') }} />
    </div>
  );
};

export default Sidebar;
