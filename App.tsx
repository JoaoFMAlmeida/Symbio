

import React, { useState, useCallback } from 'react';
import { JourneyData, CardData, StageData, ModalType, CardConfig, AiActionType } from './types';
import Header from './components/Header';
import JourneyTimeline from './components/JourneyTimeline';
import CreateStageModal from './components/modals/CreateStageModal';
import EditCardModal from './components/modals/EditCardModal';
import CardConfigModal from './components/modals/CardConfigModal';
import ExportModal from './components/modals/ExportModal';
import ConfirmationModal from './components/modals/ConfirmationModal';
import AiActionModal from './components/modals/AiActionModal';
import { getStageInsight, enhanceStageInfo, compareStageData, getCardInsight, enhanceCardInfo, compareCardData } from './services/geminiService';
import { useNotification } from './contexts/NotificationContext';

const stageColors = ['#4A90E2', '#7B68EE', '#ED64A6', '#48BB78', '#F6AD55', '#F56565'];
const getRandomColor = () => stageColors[Math.floor(Math.random() * stageColors.length)];

const initialData: JourneyData = {
  title: 'Jornada do Cliente X - Onboarding',
  stages: [
    { id: 'stage-1', title: 'Oferta', cardIds: ['card-1', 'card-2'], color: '#4A90E2' },
    { id: 'stage-2', title: 'Pré-Onboarding', cardIds: ['card-3', 'card-4'], color: '#7B68EE' },
    { id: 'stage-3', title: 'Primeiro Dia', cardIds: ['card-5', 'card-6', 'card-7'], color: '#ED64A6' },
  ],
  cards: {
    'card-1': { id: 'card-1', title: 'Receber Oferta', description: 'Candidato recebe email com proposta de trabalho', actors: ['RH', 'Gestor'], touchpoints: ['Email', 'Portal de RH'], sentiment: 'Feliz', emoji: '😄', media: ['https://images.unsplash.com/photo-1554224155-1696413565d3?q=80&w=2070&auto=format&fit=crop'], lane: 'customer-action' },
    'card-2': { id: 'card-2', title: 'Aceitar Oferta', description: 'Candidato aceita a oferta formalmente através do sistema', actors: ['Candidato', 'RH'], touchpoints: ['Portal de RH', 'Assinatura Digital'], sentiment: 'Feliz', emoji: '🥳', lane: 'customer-action' },
    'card-3': { id: 'card-3', title: 'Envio de Documentos', description: 'Candidato envia documentação necessária para admissão', actors: ['Candidato', 'RH', 'Departamento Pessoal'], touchpoints: ['Portal de RH', 'Upload de Arquivos'], sentiment: 'Pensativo', emoji: '🤔', media: ['https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=2070&auto=format&fit=crop'], lane: 'customer-action' },
    'card-4': { id: 'card-4', title: 'Validação de Documentos', description: 'RH valida documentação e verifica pendências', actors: ['RH'], touchpoints: ['Sistema Interno'], sentiment: 'Ansioso', emoji: '😟', lane: 'backstage' },
    'card-5': { id: 'card-5', title: 'Recepção', description: 'Colaborador é recebido na empresa e conhece o espaço', actors: ['RH', 'Buddy', 'Novo Colaborador'], touchpoints: ['Presencial'], sentiment: 'Ansioso', emoji: '😬', lane: 'frontstage' },
    'card-6': { id: 'card-6', title: 'Configuração de Sistemas', description: 'TI configura email, acessos e equipamentos', actors: ['TI', 'Novo Colaborador'], touchpoints: ['Computador', 'Email', 'Sistemas Internos'], sentiment: 'Neutro', emoji: '😐', lane: 'backstage' },
    'card-7': { id: 'card-7', title: 'Apresentação ao Time', description: 'Novo colaborador é apresentado aos colegas de equipe', actors: ['Gestor', 'Time', 'Novo Colaborador'], touchpoints: ['Presencial', 'Slack'], sentiment: 'Feliz', emoji: '😊', lane: 'frontstage' },
  },
};

const BlueprintView: React.FC<{ journey: JourneyData, onClose: () => void }> = ({ journey, onClose }) => {
    const lanes = [
        { id: 'emotions', title: 'Customer Emotions', icon: '🙂', color: 'bg-orange-500', cardBg: 'bg-orange-100', cardText: 'text-orange-800' },
        { id: 'customer-action', title: 'Customer Actions', icon: '📣', color: 'bg-orange-500', cardBg: 'bg-orange-100', cardText: 'text-orange-800' },
        { id: 'touchpoints', title: 'Touch Points', icon: '👆', color: 'bg-yellow-500', cardBg: 'bg-yellow-100', cardText: 'text-yellow-800' },
        { id: 'frontstage', title: 'Frontstage', icon: '⭐', color: 'bg-cyan-500', cardBg: 'bg-cyan-100', cardText: 'text-cyan-800' },
        { id: 'backstage', title: 'Backstage', icon: '👥', color: 'bg-blue-600', cardBg: 'bg-blue-100', cardText: 'text-blue-800' },
        { id: 'support-process', title: 'Support Processes', icon: '⚙️', color: 'bg-purple-600', cardBg: 'bg-purple-100', cardText: 'text-purple-800' },
    ];

    const getCardsForLaneAndStage = (laneId: string, stage: StageData): CardData[] => {
        const stageCards = stage.cardIds.map(id => journey.cards[id]).filter(Boolean);
        if (laneId === 'emotions') {
            return stageCards.filter(c => c.lane === 'customer-action');
        }
        if (laneId === 'touchpoints') {
            return stageCards.filter(c => c.lane === 'customer-action');
        }
        return stageCards.filter(card => card.lane === laneId);
    };

    const Arrow = () => <div className="text-gray-400 text-2xl font-light mx-2 leading-none self-center">&#8594;</div>;

    return (
        <div className="fixed inset-0 bg-gray-50 z-[100] p-4 sm:p-8 overflow-auto font-sans">
            <style>{`
                @media print {
                  body * {
                    visibility: hidden;
                  }
                  #blueprint-printable-area, #blueprint-printable-area * {
                    visibility: visible;
                  }
                  #blueprint-printable-area {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 100%;
                    padding: 20px;
                  }
                  .no-print {
                    display: none !important;
                  }
                  .printable-card {
                     border: 1px solid #ddd !important;
                     box-shadow: none !important;
                  }
                }
                @page {
                    size: A3 landscape;
                    margin: 20px;
                }
            `}</style>
            
            <div className="no-print flex justify-between items-center mb-6 pb-4 border-b">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Visualização de Service Blueprint</h1>
                    <p className="text-gray-600">Pronto para impressão ou para salvar como PDF.</p>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => window.print()} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700">Imprimir / Salvar como PDF</button>
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Fechar</button>
                </div>
            </div>

            <div id="blueprint-printable-area" className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-3xl font-bold text-center mb-8">{journey.title}</h2>
                <div className="grid grid-cols-[180px,1fr] gap-x-4">
                    {/* Lane Headers */}
                    <div className="space-y-2">
                        {lanes.map(lane => (
                            <div key={lane.id} className={`h-32 flex items-center justify-center p-2 rounded-l-lg ${lane.color}`}>
                                <div className="text-center text-white">
                                    <div className="text-3xl">{lane.icon}</div>
                                    <div className="font-bold text-sm mt-1">{lane.title}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Journey Stages */}
                    <div className="grid gap-x-4" style={{ gridTemplateColumns: `repeat(${journey.stages.length}, 1fr)` }}>
                        {journey.stages.map(stage => (
                            <div key={stage.id}>
                                <div className="text-center font-bold text-lg mb-2 pb-2 border-b-2" style={{ borderColor: stage.color }}>{stage.title}</div>
                                <div className="space-y-2">
                                    {lanes.map(lane => (
                                        <div key={lane.id} className="h-32 p-2 flex items-center justify-center bg-gray-50 rounded-r-lg border-t border-b border-r border-gray-200">
                                            <div className="flex flex-wrap items-center justify-center gap-1">
                                                {getCardsForLaneAndStage(lane.id, stage).map((card, index, arr) => (
                                                    <React.Fragment key={card.id}>
                                                        <div className={`p-2 rounded shadow-sm text-xs text-center printable-card ${lane.cardBg} ${lane.cardText}`}>
                                                            {lane.id === 'emotions' ? card.emoji : card.title}
                                                        </div>
                                                        {index < arr.length - 1 && <Arrow />}
                                                    </React.Fragment>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const App: React.FC = () => {
  const [journey, setJourney] = useState<JourneyData>(initialData);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editingCardData, setEditingCardData] = useState<{ card: CardData, stageId: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{type: 'stage' | 'card', id: string, message: string} | null>(null);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const { showNotification } = useNotification();

  const [aiActionState, setAiActionState] = useState<{
    isLoading: boolean;
    target: CardData | StageData | null;
    targetType: 'card' | 'stage' | null;
    parentStage?: StageData | null;
    actionType: AiActionType | null;
    result: any | null;
  }>({
    isLoading: false,
    target: null,
    targetType: null,
    parentStage: undefined,
    actionType: null,
    result: null,
  });


  const [cardConfig, setCardConfig] = useState<CardConfig>({
    showDescription: true,
    showActors: true,
    showSentiment: true,
    showTouchpoints: true,
    showMedia: true,
    showBlueprintLane: true,
  });

  const handleOpenModal = (modal: ModalType, cardId?: string, stageId?: string) => {
    setActiveModal(modal);
    if (modal === 'EDIT_CARD' && cardId && stageId) {
      const card = journey.cards[cardId];
      if (card) {
        setEditingCardData({ card, stageId });
      }
    } else if (modal === 'EDIT_CARD' && !cardId) {
       // Creating a new card
      const newCardId = `card-${Date.now()}`;
      const newCard: CardData = { id: newCardId, title: '', description: '', actors: [], touchpoints: [], sentiment: 'Neutro', emoji: '😐', lane: 'customer-action' };
      setEditingCardData({ card: newCard, stageId: stageId || journey.stages[0].id });
    }
  };

  const handleCloseModal = () => {
    setActiveModal(null);
    setEditingCardData(null);
    setDeleteTarget(null);
    setAiActionState({ isLoading: false, target: null, targetType: null, parentStage: undefined, actionType: null, result: null });
  };
  
  const handleUpdateJourneyTitle = (newTitle: string) => {
    setJourney(prev => ({ ...prev, title: newTitle }));
  };

  const handleAddStage = (stageTitle: string) => {
    const newStage: StageData = {
      id: `stage-${Date.now()}`,
      title: stageTitle,
      cardIds: [],
      color: getRandomColor(),
    };
    setJourney(prev => ({
      ...prev,
      stages: [...prev.stages, newStage],
    }));
    handleCloseModal();
    showNotification('Etapa criada com sucesso!');
  };

  const handleAddStageWithSuggestedCards = (stageTitle: string, cardTitles: string[]) => {
    const newStage: StageData = {
      id: `stage-${Date.now()}`,
      title: stageTitle,
      cardIds: [],
      color: getRandomColor(),
    };
    
    const newCards: { [key: string]: CardData } = {};
    const newCardIds: string[] = [];
    
    cardTitles.forEach((title, index) => {
      const newCardId = `card-${Date.now()}-${index}`;
      newCardIds.push(newCardId);
      newCards[newCardId] = { id: newCardId, title: title, description: '', actors: [], touchpoints: [], sentiment: 'Neutro', emoji: '😐', lane: 'customer-action' };
    });
    
    newStage.cardIds = newCardIds;

    setJourney(prev => ({
      ...prev,
      stages: [...prev.stages, newStage],
      cards: { ...prev.cards, ...newCards },
    }));
    
    handleCloseModal();
    showNotification(`Etapa "${stageTitle}" criada com ações sugeridas!`);
  };
  
  const handleDeleteStage = (stageId: string) => {
    const stage = journey.stages.find(s => s.id === stageId);
    if (!stage) return;
    setDeleteTarget({
        type: 'stage',
        id: stageId,
        message: `Você tem certeza que quer excluir a etapa "${stage.title}" e todas as suas ações?`
    });
    setActiveModal('CONFIRM_DELETE');
  };
  
  const handleDeleteCard = (cardId: string) => {
    const card = journey.cards[cardId];
    if (!card) return;
    setDeleteTarget({
        type: 'card',
        id: cardId,
        message: `Você tem certeza que quer excluir a ação "${card.title}"?`
    });
    setActiveModal('CONFIRM_DELETE');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'stage') {
        setJourney(prev => {
            const newStages = prev.stages.filter(s => s.id !== deleteTarget.id);
            const cardIdsToDelete = prev.stages.find(s => s.id === deleteTarget.id)?.cardIds || [];
            const newCards = { ...prev.cards };
            cardIdsToDelete.forEach(cardId => delete newCards[cardId]);
            return { ...prev, stages: newStages, cards: newCards };
        });
        showNotification('Etapa excluída com sucesso!');
    } else if (deleteTarget.type === 'card') {
        setJourney(prev => {
            const newCards = { ...prev.cards };
            delete newCards[deleteTarget.id];
            const newStages = prev.stages.map(stage => ({
                ...stage,
                cardIds: stage.cardIds.filter(id => id !== deleteTarget.id)
            }));
            return { ...prev, stages: newStages, cards: newCards };
        });
        showNotification('Ação excluída com sucesso!');
    }
    handleCloseModal();
  };

  const handleSaveCard = (card: CardData, targetStageId: string) => {
    setJourney(prev => {
      const newJourney = { ...prev };
      newJourney.cards = { ...newJourney.cards, [card.id]: card };

      let cardExistsInAnyStage = false;
      newJourney.stages.forEach(stage => {
          if(stage.cardIds.includes(card.id)) {
              cardExistsInAnyStage = true;
          }
      });
      
      if (!cardExistsInAnyStage) {
          const targetStage = newJourney.stages.find(s => s.id === targetStageId);
          if (targetStage) {
              const newTargetStage = {...targetStage, cardIds: [...targetStage.cardIds, card.id]};
              newJourney.stages = newJourney.stages.map(s => s.id === targetStageId ? newTargetStage : s);
          }
      }

      return newJourney;
    });
    handleCloseModal();
    showNotification('Ação salva com sucesso!');
  };

  const handleCardDragEnd = useCallback((cardId: string, sourceStageId: string, destStageId: string, destIndex: number) => {
    if (!destStageId) return;

    setJourney(prev => {
      const newJourney = { ...prev };
      const sourceStage = newJourney.stages.find(s => s.id === sourceStageId);
      const destStage = newJourney.stages.find(s => s.id === destStageId);

      if (!sourceStage || !destStage) return prev;
      
      const newSourceCardIds = Array.from(sourceStage.cardIds);
      const [movedCard] = newSourceCardIds.splice(newSourceCardIds.indexOf(cardId), 1);

      if (sourceStageId === destStageId) {
        newSourceCardIds.splice(destIndex, 0, movedCard);
        const newStage = { ...sourceStage, cardIds: newSourceCardIds };
        newJourney.stages = newJourney.stages.map(s => s.id === sourceStageId ? newStage : s);
      } else {
        const newDestCardIds = Array.from(destStage.cardIds);
        newDestCardIds.splice(destIndex, 0, movedCard);
        
        const newSourceStage = { ...sourceStage, cardIds: newSourceCardIds };
        const newDestStage = { ...destStage, cardIds: newDestCardIds };

        newJourney.stages = newJourney.stages.map(s => {
          if (s.id === sourceStageId) return newSourceStage;
          if (s.id === destStageId) return newDestStage;
          return s;
        });
      }
      return newJourney;
    });
  }, []);

  const handleStageDragEnd = useCallback((sourceIndex: number, destIndex: number) => {
    setJourney(prev => {
      const newStages = Array.from(prev.stages);
      const [movedStage] = newStages.splice(sourceIndex, 1);
      newStages.splice(destIndex, 0, movedStage);
      return { ...prev, stages: newStages };
    });
  }, []);

  const handleOpenCardAiAction = async (cardId: string, actionType: AiActionType) => {
    const card = journey.cards[cardId];
    const stage = journey.stages.find(s => s.cardIds.includes(cardId));

    if (!card || !stage) return;

    setActiveModal('AI_ACTION');
    setAiActionState({
      target: card,
      targetType: 'card',
      parentStage: stage,
      actionType,
      isLoading: true,
      result: null,
    });

    let result: any = null;
    if (actionType === 'insight') {
        result = await getCardInsight(card, stage);
    } else if (actionType === 'enhance') {
        result = await enhanceCardInfo(card, journey);
    } else if (actionType === 'compare') {
        result = await compareCardData(card, journey);
    }
    
    setAiActionState(prev => ({ ...prev, isLoading: false, result }));
  };

  const handleOpenStageAiAction = async (stageId: string, actionType: AiActionType) => {
    const stage = journey.stages.find(s => s.id === stageId);
    if (!stage) return;

    setActiveModal('AI_ACTION');
    setAiActionState({
      target: stage,
      targetType: 'stage',
      actionType,
      isLoading: true,
      result: null,
      parentStage: undefined,
    });
    
    let result: any = null;
    if (actionType === 'insight') {
      const cards = stage.cardIds.map(id => journey.cards[id]);
      result = await getStageInsight(stage, cards);
    } else if (actionType === 'enhance') {
      result = await enhanceStageInfo(stage, journey);
    } else if (actionType === 'compare') {
      result = await compareStageData(stage, journey);
    }

    setAiActionState(prev => ({ ...prev, isLoading: false, result }));
  };

  const handleApplyCardEnhancement = (enhancements: any) => {
    if (aiActionState.targetType !== 'card' || !aiActionState.target) return;

    const cardId = aiActionState.target.id;
    
    setJourney(prev => {
        const newCards = { ...prev.cards };
        const originalCard = newCards[cardId];

        const updatedCard = {
            ...originalCard,
            title: enhancements.title || originalCard.title,
            description: enhancements.description || originalCard.description,
            actors: [...new Set([...originalCard.actors, ...(enhancements.actors || [])])],
            touchpoints: [...new Set([...originalCard.touchpoints, ...(enhancements.touchpoints || [])])],
        };

        newCards[cardId] = updatedCard;
        return { ...prev, cards: newCards };
    });

    showNotification('Ação aprimorada com sucesso!');
    handleCloseModal();
  };
  
  const handleApplyStageEnhancement = (enhancements: { title?: string; newActions?: string[] }) => {
    if (aiActionState.targetType !== 'stage' || !aiActionState.target) return;

    const stageId = aiActionState.target.id;

    setJourney(prev => {
      const newJourney = { ...prev };
      
      const stageIndex = newJourney.stages.findIndex(s => s.id === stageId);
      if (stageIndex === -1) return prev;
      
      const updatedStage = { ...newJourney.stages[stageIndex] };
      if (enhancements.title) {
        updatedStage.title = enhancements.title;
      }
      
      const newCards: { [key: string]: CardData } = {};
      const newCardIds: string[] = [];
      if (enhancements.newActions && enhancements.newActions.length > 0) {
        enhancements.newActions.forEach((title, index) => {
          const newCardId = `card-${Date.now()}-${index}`;
          newCardIds.push(newCardId);
          newCards[newCardId] = { id: newCardId, title, description: 'Descrição gerada pela IA.', actors: [], touchpoints: [], sentiment: 'Neutro', emoji: '😐' };
        });
        updatedStage.cardIds = [...updatedStage.cardIds, ...newCardIds];
      }
      
      newJourney.stages[stageIndex] = updatedStage;
      newJourney.cards = { ...newJourney.cards, ...newCards };

      return newJourney;
    });

    showNotification('Etapa aprimorada com sucesso!');
    handleCloseModal();
  };

  const handleApplyEnhancement = (enhancements: any) => {
    if (aiActionState.targetType === 'card') {
      handleApplyCardEnhancement(enhancements);
    } else if (aiActionState.targetType === 'stage') {
      handleApplyStageEnhancement(enhancements);
    }
  };

  const handleExport = (format: string) => {
    if (format === 'pdf' || format === 'png') {
      setShowBlueprint(true);
      handleCloseModal();
    } else {
      alert(`Exportando como ${format}...`);
    }
  };
  
  const aiActionTitles = {
    insight: 'Insight da IA',
    enhance: 'Aprimoramento com IA',
    compare: 'Comparativo com IA'
  };

  let aiActionModalTitle = 'Ação da IA';
  if (aiActionState.actionType && aiActionState.target) {
    aiActionModalTitle = `${aiActionTitles[aiActionState.actionType]} para: "${aiActionState.target.title}"`;
  }
  
  return (
    <>
      <div className="flex flex-col h-screen font-sans text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-900">
        <Header
          journeyTitle={journey.title}
          onUpdateTitle={handleUpdateJourneyTitle}
          onOpenModal={handleOpenModal}
        />
        <main className="flex-1 overflow-x-auto p-6">
          <JourneyTimeline 
            journey={journey}
            onOpenModal={handleOpenModal}
            onCardDragEnd={handleCardDragEnd}
            onStageDragEnd={handleStageDragEnd}
            onDeleteStage={handleDeleteStage}
            onDeleteCard={handleDeleteCard}
            cardConfig={cardConfig}
            onOpenCardAiAction={handleOpenCardAiAction}
            onOpenStageAiAction={handleOpenStageAiAction}
            />
        </main>

        {activeModal === 'CREATE_STAGE' && (
          <CreateStageModal
            isOpen={true}
            onClose={handleCloseModal}
            onSave={handleAddStage}
            onSaveWithSuggestions={handleAddStageWithSuggestedCards}
            journey={journey}
          />
        )}
        {activeModal === 'EDIT_CARD' && editingCardData && (
          <EditCardModal
            isOpen={true}
            onClose={handleCloseModal}
            onSave={handleSaveCard}
            onDelete={handleDeleteCard}
            cardData={editingCardData.card}
            stageId={editingCardData.stageId}
            journey={journey}
          />
        )}
        {activeModal === 'CONFIG_CARDS' && (
          <CardConfigModal
            isOpen={true}
            onClose={handleCloseModal}
            config={cardConfig}
            onSave={setCardConfig}
            journeyTitle={journey.title}
          />
        )}
        {activeModal === 'EXPORT' && (
          <ExportModal 
            isOpen={true} 
            onClose={handleCloseModal}
            onExport={handleExport}
          />
        )}
        {activeModal === 'CONFIRM_DELETE' && deleteTarget && (
          <ConfirmationModal
              isOpen={true}
              onClose={handleCloseModal}
              onConfirm={handleConfirmDelete}
              title="Confirmar Exclusão"
              message={deleteTarget.message}
          />
        )}
        {activeModal === 'AI_ACTION' && aiActionState.target && aiActionState.actionType && (
          <AiActionModal
              isOpen={true}
              onClose={handleCloseModal}
              isLoading={aiActionState.isLoading}
              result={aiActionState.result}
              title={aiActionModalTitle}
              actionType={aiActionState.actionType}
              targetType={aiActionState.targetType}
              onApplyEnhancement={handleApplyEnhancement}
          />
        )}
      </div>
      {showBlueprint && <BlueprintView journey={journey} onClose={() => setShowBlueprint(false)} />}
    </>
  );
};

export default App;