import React, { useState, useRef, useEffect } from 'react';
import { CardData, CardConfig, AiActionType } from '../types';

interface ActionCardProps {
  card: CardData;
  config: CardConfig;
  onClick: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDelete: () => void;
  onOpenCardAiAction: (cardId: string, actionType: AiActionType) => void;
}

const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>;
const TouchpointIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="3"></circle></svg>;
const MediaIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>;
const SentimentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>;
const LightbulbIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="h-4 w-4 text-gray-800" viewBox="0 0 16 16"><path d="M2 6a6 6 0 1 1 10.174 4.31c-.203.196-.359.4-.453.619l-.762 1.769A.5.5 0 0 1 10.5 13h-5a.5.5 0 0 1-.46-.302l-.761-1.77a1.964 1.964 0 0 0-.453-.618A5.984 5.984 0 0 1 2 6zm6 8.5a.5.5 0 0 0 .5.5h.03a.5.5 0 0 0 .47-.526L8.5 14h-1l-.03.474a.5.5 0 0 0 .47.526zM5 8a1 1 0 0 0-1 1a.5.5 0 0 1-1 0 2 2 0 0 1 2-2 .5.5 0 0 1 0 1H5zm3 0a1 1 0 0 0-1 1a.5.5 0 0 1-1 0 2 2 0 0 1 2-2 .5.5 0 0 1 0 1H8zm3 0a1 1 0 0 0-1 1a.5.5 0 0 1-1 0 2 2 0 0 1 2-2 .5.5 0 0 1 0 1h-.5z"/></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="h-4 w-4 text-white" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>;

const InsightIcon = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.99992 2.5C9.32977 2.5 8.68822 2.71536 8.16629 3.11114C7.64436 3.50692 7.27111 4.06173 7.10492 4.69675C6.71492 6.16425 7.43325 7.64175 8.11658 8.80842C8.61658 9.68342 9.27492 10.4334 9.99992 11.25C10.7249 10.4334 11.3833 9.68342 11.8833 8.80842C12.5666 7.64175 13.2849 6.16425 12.8949 4.69675C12.7287 4.06173 12.3555 3.50692 11.8336 3.11114C11.3116 2.71536 10.6701 2.5 9.99992 2.5Z" fill="#C4B5FD"/><path d="M10 11.6667C8.33333 11.6667 5.83333 12.5 5.83333 14.1667V15.8333H14.1667V14.1667C14.1667 12.5 11.6667 11.6667 10 11.6667Z" fill="#C4B5FD"/></svg>;
const EnhanceIcon = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.99992 9.42583L11.8749 7.55083L13.7499 9.42583L11.8749 11.3008L9.99992 9.42583Z" fill="#93C5FD"/><path d="M6.24992 11.0258L8.12492 9.15083L9.99992 11.0258L8.12492 12.9008L6.24992 11.0258Z" fill="#93C5FD"/><path d="M9.99992 3.56667L11.8749 1.69167L13.7499 3.56667L11.8749 5.44167L9.99992 3.56667Z" fill="#93C5FD"/><path d="M6.24992 5.16667L8.12492 3.29167L9.99992 5.16667L8.12492 7.04167L6.24992 5.16667Z" fill="#93C5FD"/><path d="M9.99992 15.2833L11.8749 13.4083L13.7499 15.2833L11.8749 17.1583L9.99992 15.2833Z" fill="#93C5FD"/></svg>;
const CompareIcon = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.9167 4.16669H15.8333V7.08335" stroke="#6EE7B7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M4.16669 15.8333L15.8334 4.16669" stroke="#6EE7B7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M7.08331 15.8333H4.16665V12.9167" stroke="#6EE7B7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M15.8333 12.0833V13.75C15.8333 14.9125 14.9125 15.8333 13.75 15.8333H12.0833" stroke="#6EE7B7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M4.16665 7.91669V6.25002C4.16665 5.08752 5.08748 4.16669 6.24998 4.16669H7.91665" stroke="#6EE7B7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;


const ActionCard: React.FC<ActionCardProps> = ({ card, config, onClick, onDragStart, onDragEnd, onDelete, onOpenCardAiAction }) => {
  const [isAiMenuOpen, setIsAiMenuOpen] = useState(false);
  const aiMenuRef = useRef<HTMLDivElement>(null);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (aiMenuRef.current && !aiMenuRef.current.contains(event.target as Node)) {
        setIsAiMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleNextMedia = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (card.media && card.media.length > 0) {
      setCurrentMediaIndex((prevIndex) => (prevIndex + 1) % card.media.length);
    }
  };

  const handlePrevMedia = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (card.media && card.media.length > 0) {
      setCurrentMediaIndex((prevIndex) => (prevIndex - 1 + card.media.length) % card.media.length);
    }
  };

  return (
    <div
      onClick={onClick}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className="relative group bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-lg hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-200"
    >
      <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="relative" ref={aiMenuRef}>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setIsAiMenuOpen(prev => !prev);
                }}
                className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center cursor-pointer hover:bg-yellow-500"
                title="Ações de IA"
            >
                <LightbulbIcon />
            </button>
            {isAiMenuOpen && (
                <div className="absolute top-full right-0 mt-2 w-60 bg-white dark:bg-gray-800 rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 z-20">
                    <div className="p-2">
                        <button onClick={(e) => { e.stopPropagation(); onOpenCardAiAction(card.id, 'insight'); setIsAiMenuOpen(false); }} className="w-full text-left flex items-start gap-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                            <div className="w-7 h-7 flex items-center justify-center rounded-md bg-violet-100 dark:bg-violet-900/50 flex-shrink-0"><InsightIcon/></div>
                            <div>
                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Gerar Insight</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Análise automática da ação</p>
                            </div>
                        </button>
                         <button onClick={(e) => { e.stopPropagation(); onOpenCardAiAction(card.id, 'enhance'); setIsAiMenuOpen(false); }} className="w-full text-left flex items-start gap-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                            <div className="w-7 h-7 flex items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/50 flex-shrink-0"><EnhanceIcon/></div>
                            <div>
                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Aprimorar Informações</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Com dados históricos</p>
                            </div>
                        </button>
                         <button onClick={(e) => { e.stopPropagation(); onOpenCardAiAction(card.id, 'compare'); setIsAiMenuOpen(false); }} className="w-full text-left flex items-start gap-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                            <div className="w-7 h-7 flex items-center justify-center rounded-md bg-green-100 dark:bg-green-900/50 flex-shrink-0"><CompareIcon/></div>
                            <div>
                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Comparar Dados</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Com jornadas similares</p>
                            </div>
                        </button>
                    </div>
                </div>
            )}
        </div>
        <button 
            onClick={(e) => {
                e.stopPropagation();
                onDelete();
            }}
            className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600"
            aria-label="Excluir"
            title="Excluir"
        >
            <TrashIcon />
        </button>
      </div>
      
      {/* 1. Título */}
      <div className="flex justify-between items-start mb-2">
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 pr-14">{card.title}</p>
      </div>

      {/* 2. Descrição */}
      {config.showDescription && <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{card.description}</p>}
      
      <div className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400">
        {/* 3. Atores */}
        {config.showActors && card.actors.length > 0 && (
          <div className="flex items-start gap-2">
            <UserIcon />
            <div>
              <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px] mb-1">ATORES</p>
              <div className="flex flex-wrap gap-1">
                  {card.actors.map(actor => (
                  <span key={actor} className="bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded-full text-[11px] font-medium">{actor}</span>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. Pontos de Contato */}
        {config.showTouchpoints && card.touchpoints.length > 0 && (
           <div className="flex items-start gap-2">
            <TouchpointIcon />
            <div>
              <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px] mb-1">PONTOS DE CONTATO</p>
              <div className="flex flex-wrap gap-1">
                  {card.touchpoints.map(point => (
                  <span key={point} className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-md text-gray-700 dark:text-gray-300 text-[11px]">{point}</span>
                  ))}
              </div>
            </div>
          </div>
        )}
        
        {/* 5. Sentimento */}
        {config.showSentiment && (
            <div className="flex items-start gap-2">
                <SentimentIcon />
                <div>
                    <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px] mb-1">SENTIMENTO</p>
                    <span className="text-gray-700 dark:text-gray-300 text-[11px] font-medium">{card.emoji} {card.sentiment}</span>
                </div>
            </div>
        )}

        {/* 6. Mídia */}
        {config.showMedia && card.media && card.media.length > 0 && (
            <div className="flex items-start gap-2 pt-1">
                <MediaIcon />
                 <div>
                    <p className="text-gray-400 font-bold uppercase tracking-wider text-[10px] mb-1">MÍDIA ({card.media.length})</p>
                    <div className="relative group/media w-full">
                        <img 
                            src={card.media[currentMediaIndex]} 
                            alt={`media preview ${currentMediaIndex + 1}`} 
                            className="h-28 w-full object-cover rounded-md border border-gray-200 dark:border-gray-600"
                        />
                        {card.media.length > 1 && (
                            <>
                                <button
                                    onClick={handlePrevMedia}
                                    className="absolute left-1 top-1/2 -translate-y-1/2 bg-black/40 text-white p-1 rounded-full opacity-0 group-hover/media:opacity-100 transition-opacity focus:outline-none hover:bg-black/60"
                                    aria-label="Mídia anterior"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                                </button>
                                
                                <button
                                    onClick={handleNextMedia}
                                    className="absolute right-1 top-1/2 -translate-y-1/2 bg-black/40 text-white p-1 rounded-full opacity-0 group-hover/media:opacity-100 transition-opacity focus:outline-none hover:bg-black/60"
                                    aria-label="Próxima mídia"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                                </button>
                                
                                <div className="absolute bottom-1 right-1 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                                    {currentMediaIndex + 1} / {card.media.length}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default ActionCard;
