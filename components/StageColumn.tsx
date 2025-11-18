import React, { useState, useRef, useEffect } from 'react';
import { StageData, CardData, ModalType, CardConfig, AiActionType } from '../types';
import ActionCard from './ActionCard';

interface StageColumnProps {
  stage: StageData;
  cards: CardData[];
  onOpenModal: (modal: ModalType, cardId?: string, stageId?: string) => void;
  onCardDragStart: (e: React.DragEvent, cardId: string, sourceStageId: string) => void;
  onCardDragEnd: (cardId: string, sourceStageId: string, destStageId: string, destIndex: number) => void;
  onCardDragEndEvent: (e: React.DragEvent) => void;
  draggedCardInfo: { cardId: string, sourceStageId: string } | null;
  clearDraggedCardInfo: () => void;
  onDeleteStage: (stageId: string) => void;
  onDeleteCard: (cardId: string) => void;
  cardConfig: CardConfig;
  onOpenCardAiAction: (cardId: string, actionType: AiActionType) => void;
  onOpenStageAiAction: (stageId: string, actionType: AiActionType) => void;
}

const MoreHorizontalIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>;
const LightbulbIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-3 text-gray-500" viewBox="0 0 20 20" fill="currentColor"><path d="M11 3a1 1 0 100 2h.01a1 1 0 100-2H11zM11 6a1 1 0 011 1v3a1 1 0 01-2 0V7a1 1 0 011-1zM10 2a8 8 0 100 16 8 8 0 000-16zM3 10a7 7 0 1114 0 7 7 0 01-14 0z" /></svg>;
const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-3 text-gray-500" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>;
const CompareIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-3 text-gray-500" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-3 text-gray-500" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

const DropIndicator: React.FC = () => {
  return <div className="h-14 w-full bg-blue-100 dark:bg-blue-900/50 rounded-lg border-2 border-dashed border-blue-400 my-3" />;
};


const StageColumn: React.FC<StageColumnProps> = ({ stage, cards, onOpenModal, onCardDragStart, onCardDragEnd, onCardDragEndEvent, draggedCardInfo, clearDraggedCardInfo, onDeleteStage, onDeleteCard, cardConfig, onOpenCardAiAction, onOpenStageAiAction }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  // Filter out any potential undefined cards to prevent crashes
  const validCards = cards.filter((c): c is CardData => !!c);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    if (!draggedCardInfo) return;
    
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);

    const container = cardsContainerRef.current;
    if (!container) return;

    const cardsElements = Array.from(container.querySelectorAll('[draggable="true"]'));
    const mouseY = e.clientY;
    
    let newIndex = validCards.length;

    for (let i = 0; i < cardsElements.length; i++) {
        const cardEl = cardsElements[i] as HTMLElement;
        const rect = cardEl.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (mouseY < midY) {
            newIndex = i;
            break;
        }
    }

    setDropIndex(newIndex);
  };
  
  const handleDragLeave = () => {
    setIsDragOver(false);
    setDropIndex(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedCardInfo && dropIndex !== null) {
      onCardDragEnd(draggedCardInfo.cardId, draggedCardInfo.sourceStageId, stage.id, dropIndex);
    } else if (draggedCardInfo) {
      // If dropIndex is null (e.g., dropping on an empty column), append to the end
      onCardDragEnd(draggedCardInfo.cardId, draggedCardInfo.sourceStageId, stage.id, validCards.length);
    }
    handleDragLeave();
    clearDraggedCardInfo();
  };

  const renderedCards = [];
  validCards.forEach((card, index) => {
      if (dropIndex === index) {
          renderedCards.push(<DropIndicator key="drop-indicator" />);
      }
      renderedCards.push(
          <ActionCard 
            key={card.id} 
            card={card} 
            onClick={() => onOpenModal('EDIT_CARD', card.id, stage.id)}
            onDragStart={(e) => onCardDragStart(e, card.id, stage.id)}
            onDragEnd={onCardDragEndEvent}
            onDelete={() => onDeleteCard(card.id)}
            config={cardConfig}
            onOpenCardAiAction={onOpenCardAiAction}
          />
      );
  });
  if (dropIndex === validCards.length) {
      renderedCards.push(<DropIndicator key="drop-indicator-end" />);
  }


  return (
    <div className="w-72 shrink-0 bg-gray-200/50 dark:bg-gray-800/50 rounded-xl shadow-sm flex flex-col">
      <div 
        className="flex items-center justify-between p-3 rounded-t-xl group"
        style={{ backgroundColor: stage.color }}
      >
        <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen(!menuOpen)} className="p-1 rounded-full hover:bg-white/20 relative text-white">
                <MoreHorizontalIcon/>
                {stage.id === 'stage-1' && <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white/50"></span>}
            </button>
            {menuOpen && (
                <div className="absolute left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-20">
                    <div className="py-1">
                        <a href="#" onClick={(e) => { e.preventDefault(); onOpenStageAiAction(stage.id, 'insight'); setMenuOpen(false); }} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><LightbulbIcon />Gerar Insight</a>
                        <a href="#" onClick={(e) => { e.preventDefault(); onOpenStageAiAction(stage.id, 'enhance'); setMenuOpen(false); }} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><PencilIcon/>Aprimorar Informações</a>
                        <a href="#" onClick={(e) => { e.preventDefault(); onOpenStageAiAction(stage.id, 'compare'); setMenuOpen(false); }} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"><CompareIcon/>Comparar Dados</a>
                        <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
                        <a href="#" onClick={(e) => { e.preventDefault(); onDeleteStage(stage.id); setMenuOpen(false); }} className="flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50"><TrashIcon/>Excluir Etapa</a>
                    </div>
                </div>
            )}
        </div>
        <h2 className="font-semibold text-base text-white">{stage.title}</h2>
        <button onClick={() => onOpenModal('EDIT_CARD', undefined, stage.id)} className="text-white text-xl font-thin rounded-full w-6 h-6 flex items-center justify-center hover:bg-white/20">+</button>
      </div>
      <div 
        ref={cardsContainerRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`space-y-3 p-3 flex-grow min-h-[200px] transition-colors ${isDragOver ? 'bg-blue-100 dark:bg-blue-900/50' : ''}`}
      >
        {renderedCards}
        
        {validCards.length === 0 && !isDragOver && (
             <div className="text-center text-sm text-gray-400 dark:text-gray-500 pt-16">
                Arraste ações para cá
            </div>
        )}
         {validCards.length === 0 && isDragOver && <DropIndicator />}
      </div>
    </div>
  );
};

export default StageColumn;