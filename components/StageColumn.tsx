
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
  isReadOnly?: boolean;
}

const MoreHorizontalIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>;
const LightbulbIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-3" viewBox="0 0 20 20" fill="currentColor"><path d="M11 3a1 1 0 100 2h.01a1 1 0 100-2H11zM11 6a1 1 0 011 1v3a1 1 0 01-2 0V7a1 1 0 011-1zM10 2a8 8 0 100 16 8 8 0 000-16zM3 10a7 7 0 1114 0 7 7 0 01-14 0z" /></svg>;
const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-3" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>;
const CompareIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-3" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-3 text-gray-500" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

const DropIndicator: React.FC = () => {
  return <div className="h-14 w-full bg-blue-100 dark:bg-blue-900/50 rounded-xl border-2 border-dashed border-blue-400 my-3" />;
};


const StageColumn: React.FC<StageColumnProps> = ({ stage, cards, onOpenModal, onCardDragStart, onCardDragEnd, onCardDragEndEvent, draggedCardInfo, clearDraggedCardInfo, onDeleteStage, onDeleteCard, cardConfig, onOpenCardAiAction, onOpenStageAiAction, isReadOnly }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const cardsContainerRef = useRef<HTMLDivElement>(null);

  // Filter out any potential undefined cards to prevent crashes
  const validCards = cards.filter((c): c is CardData => !!c);
  const hasCards = validCards.length > 0;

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
    if (isReadOnly || !draggedCardInfo) return;
    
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
    if (isReadOnly) return;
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
            isReadOnly={isReadOnly}
          />
      );
  });
  if (dropIndex === validCards.length) {
      renderedCards.push(<DropIndicator key="drop-indicator-end" />);
  }


  return (
    <div className="w-80 shrink-0 bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-sm border border-white/50 dark:border-gray-700/50 flex flex-col mx-2">
      <div 
        className="flex items-center justify-between p-4 rounded-t-2xl group relative"
      >
        <div className="absolute inset-0 opacity-10 rounded-t-2xl" style={{ backgroundColor: stage.color }}></div>
        <div className="relative z-10 flex items-center w-full justify-between">
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: stage.color }}></div>
                <h2 className="font-bold text-gray-800 dark:text-gray-100 text-sm">{stage.title}</h2>
                <span className="bg-white/50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 text-xs px-2 py-0.5 rounded-full font-medium">{validCards.length}</span>
             </div>

            {!isReadOnly && (
                <div className="relative flex items-center gap-1" ref={menuRef}>
                    <button onClick={() => onOpenModal('EDIT_CARD', undefined, stage.id)} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                    <button onClick={() => setMenuOpen(!menuOpen)} className="text-gray-400 hover:text-gray-800 dark:text-gray-500 dark:hover:text-white p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                        <MoreHorizontalIcon/>
                    </button>
                    {menuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl ring-1 ring-black ring-opacity-5 z-20 overflow-hidden">
                            <div className="py-1">
                                <a 
                                    href="#" 
                                    onClick={(e) => { 
                                        e.preventDefault(); 
                                        if (hasCards) {
                                            onOpenStageAiAction(stage.id, 'insight'); 
                                            setMenuOpen(false); 
                                        }
                                    }} 
                                    className={`flex items-center px-4 py-2 text-sm transition-colors ${
                                        hasCards 
                                            ? 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700' 
                                            : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                                    }`}
                                    title={!hasCards ? "Adicione ações para usar a IA" : ""}
                                >
                                    <span className={hasCards ? "text-gray-500" : "text-gray-300 dark:text-gray-600"}><LightbulbIcon /></span>
                                    Gerar Insight
                                </a>
                                
                                <a 
                                    href="#" 
                                    onClick={(e) => { 
                                        e.preventDefault(); 
                                        if (hasCards) {
                                            onOpenStageAiAction(stage.id, 'enhance'); 
                                            setMenuOpen(false); 
                                        }
                                    }} 
                                    className={`flex items-center px-4 py-2 text-sm transition-colors ${
                                        hasCards 
                                            ? 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700' 
                                            : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                                    }`}
                                    title={!hasCards ? "Adicione ações para usar a IA" : ""}
                                >
                                    <span className={hasCards ? "text-gray-500" : "text-gray-300 dark:text-gray-600"}><PencilIcon/></span>
                                    Aprimorar Informações
                                </a>

                                <a 
                                    href="#" 
                                    onClick={(e) => { 
                                        e.preventDefault(); 
                                        if (hasCards) {
                                            onOpenStageAiAction(stage.id, 'compare'); 
                                            setMenuOpen(false); 
                                        }
                                    }} 
                                    className={`flex items-center px-4 py-2 text-sm transition-colors ${
                                        hasCards 
                                            ? 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700' 
                                            : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                                    }`}
                                    title={!hasCards ? "Adicione ações para usar a IA" : ""}
                                >
                                    <span className={hasCards ? "text-gray-500" : "text-gray-300 dark:text-gray-600"}><CompareIcon/></span>
                                    Comparar Dados
                                </a>

                                <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
                                <a href="#" onClick={(e) => { e.preventDefault(); onDeleteStage(stage.id); setMenuOpen(false); }} className="flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50"><TrashIcon/>Excluir Etapa</a>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>
      <div 
        ref={cardsContainerRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`space-y-3 p-3 flex-grow min-h-[150px] transition-colors rounded-b-2xl ${isDragOver ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}
      >
        {renderedCards}
        
        {validCards.length === 0 && isDragOver && <DropIndicator />}
      </div>
    </div>
  );
};

export default StageColumn;