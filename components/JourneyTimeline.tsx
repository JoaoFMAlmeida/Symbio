

import React, { useState } from 'react';
import { JourneyData, ModalType, CardConfig, AiActionType } from '../types';
import StageColumn from './StageColumn';

interface JourneyTimelineProps {
  journey: JourneyData;
  onOpenModal: (modal: ModalType, cardId?: string, stageId?: string) => void;
  onCardDragEnd: (cardId: string, sourceStageId: string, destStageId: string, destIndex: number) => void;
  onStageDragEnd: (sourceIndex: number, destIndex: number) => void;
  onDeleteStage: (stageId: string) => void;
  onDeleteCard: (cardId: string) => void;
  cardConfig: CardConfig;
  onOpenCardAiAction: (cardId: string, actionType: AiActionType) => void;
  onOpenStageAiAction: (stageId: string, actionType: AiActionType) => void;
  isReadOnly?: boolean;
}

const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;

const JourneyTimeline: React.FC<JourneyTimelineProps> = ({ journey, onOpenModal, onCardDragEnd, onStageDragEnd, onDeleteStage, onDeleteCard, cardConfig, onOpenCardAiAction, onOpenStageAiAction, isReadOnly }) => {
  const [draggedCardInfo, setDraggedCardInfo] = useState<{cardId: string, sourceStageId: string} | null>(null);
  const [draggedStageIndex, setDraggedStageIndex] = useState<number | null>(null);

  const handleCardDragStart = (e: React.DragEvent, cardId: string, sourceStageId: string) => {
    if (isReadOnly) return;
    e.dataTransfer.effectAllowed = 'move';
    (e.currentTarget as HTMLElement).style.opacity = '0.5';
    setDraggedCardInfo({ cardId, sourceStageId });
  };
  
  const handleCardDragEndEvent = (e: React.DragEvent) => {
    if (isReadOnly) return;
    (e.currentTarget as HTMLElement).style.opacity = '1';
    setDraggedCardInfo(null);
  }

  const handleStageDragStart = (e: React.DragEvent, index: number) => {
    if (isReadOnly) return;
    e.dataTransfer.effectAllowed = 'move';
    setDraggedStageIndex(index);
  };
  
  const handleStageDragEnd = () => {
    setDraggedStageIndex(null);
  };

  const handleStageDrop = (dropIndex: number) => {
    if (isReadOnly) return;
    if (draggedStageIndex === null) return;

    const effectiveDropIndex = draggedStageIndex < dropIndex ? dropIndex - 1 : dropIndex;

    if (draggedStageIndex !== effectiveDropIndex) {
        onStageDragEnd(draggedStageIndex, effectiveDropIndex);
    }
    handleStageDragEnd();
  };

  const StageDropZone: React.FC<{ index: number }> = ({ index }) => {
    const [isOver, setIsOver] = useState(false);

    if (isReadOnly || draggedStageIndex === null || (draggedStageIndex === index) || (draggedStageIndex === index - 1)) {
        return <div className="w-4 h-full flex-shrink-0" />;
    }

    return (
      <div
        onDragEnter={() => setIsOver(true)}
        onDragLeave={() => setIsOver(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => handleStageDrop(index)}
        className={`flex-shrink-0 transition-all duration-200 ease-in-out ${isOver ? 'w-72' : 'w-4'}`}
      >
        {isOver && (
           <div className="h-full w-full rounded-xl border-2 border-dashed border-blue-400 bg-blue-100/50 dark:bg-blue-900/50 flex items-center justify-center">
             <span className="text-sm font-medium text-blue-600 dark:text-blue-300">Mover para cá</span>
           </div>
        )}
      </div>
    );
  };
  
  return (
    <div className="flex items-start h-full pb-8">
        <StageDropZone index={0} />
        {journey.stages.map((stage, index) => (
            <React.Fragment key={stage.id}>
                <div
                    draggable={!isReadOnly}
                    onDragStart={(e) => handleStageDragStart(e, index)}
                    onDragEnd={handleStageDragEnd}
                    className={`cursor-grab transition-all duration-200 ease-in-out ${draggedStageIndex === index ? 'opacity-40 scale-95' : ''} ${isReadOnly ? 'cursor-default' : ''}`}
                >
                    <StageColumn
                        stage={stage}
                        cards={stage.cardIds.map(cardId => journey.cards[cardId])}
                        onOpenModal={onOpenModal}
                        onCardDragStart={handleCardDragStart}
                        onCardDragEnd={onCardDragEnd}
                        onCardDragEndEvent={handleCardDragEndEvent}
                        draggedCardInfo={draggedCardInfo}
                        clearDraggedCardInfo={() => setDraggedCardInfo(null)}
                        onDeleteStage={onDeleteStage}
                        onDeleteCard={onDeleteCard}
                        cardConfig={cardConfig}
                        onOpenCardAiAction={onOpenCardAiAction}
                        onOpenStageAiAction={onOpenStageAiAction}
                        isReadOnly={isReadOnly}
                    />
                </div>
                 <StageDropZone index={index + 1} />
            </React.Fragment>
        ))}
        {!isReadOnly && (
            <div className="w-72 shrink-0">
                <button
                    onClick={() => onOpenModal('CREATE_STAGE')}
                    className="w-full h-12 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex items-center justify-center text-gray-500 dark:text-gray-400 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                >
                    <PlusIcon />
                    <span className="ml-2 text-sm font-medium">Adicionar Etapa</span>
                </button>
            </div>
        )}
    </div>
  );
};

export default JourneyTimeline;