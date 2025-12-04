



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
  isReadOnly?: boolean;
}

const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>;
const TouchpointIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="3"></circle></svg>;
const MediaIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>;
const SentimentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="h-4 w-4" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>;
const MoreHorizontalIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>;
const QuoteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-gray-500 dark:text-gray-400 mt-0.5"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/></svg>;


const InsightIcon = () => <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.99992 2.5C9.32977 2.5 8.68822 2.71536 8.16629 3.11114C7.64436 3.50692 7.27111 4.06173 7.10492 4.69675C6.71492 6.16425 7.43325 7.64175 8.11658 8.80842C8.61658 9.68342 9.27492 10.4334 9.99992 11.25C10.7249 10.4334 11.3833 9.68342 11.8833 8.80842C12.5666 7.64175 13.2849 6.16425 12.8949 4.69675C12.7287 4.06173 12.3555 3.50692 11.8336 3.11114C11.3116 2.71536 10.6701 2.5 9.99992 2.5Z" fill="currentColor"/><path d="M10 11.6667C8.33333 11.6667 5.83333 12.5 5.83333 14.1667V15.8333H14.1667V14.1667C14.1667 12.5 11.6667 11.6667 10 11.6667Z" fill="currentColor"/></svg>;
const EnhanceIcon = () => <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.99992 9.42583L11.8749 7.55083L13.7499 9.42583L11.8749 11.3008L9.99992 9.42583Z" fill="currentColor"/><path d="M6.24992 11.0258L8.12492 9.15083L9.99992 11.0258L8.12492 12.9008L6.24992 11.0258Z" fill="currentColor"/><path d="M9.99992 3.56667L11.8749 1.69167L13.7499 3.56667L11.8749 5.44167L9.99992 3.56667Z" fill="currentColor"/><path d="M6.24992 5.16667L8.12492 3.29167L9.99992 5.16667L8.12492 7.04167L6.24992 5.16667Z" fill="currentColor"/><path d="M13.7499 11.025L11.8749 9.15001L9.99992 11.025L11.8749 12.9L13.7499 11.025Z" fill="currentColor"/><path d="M8.12492 12.9008L9.99992 11.0258L11.8749 12.9008L9.99992 14.7758L8.12492 12.9008Z" fill="currentColor"/><path d="M13.7499 5.16667L11.8749 3.29167L9.99992 5.16667L11.8749 7.04167L13.7499 5.16667Z" fill="currentColor"/><path d="M8.12492 7.04166L9.99992 5.16666L11.8749 7.04166L9.99992 8.91666L8.12492 7.04166Z" fill="currentColor"/><path d="M9.99992 14.7758L11.8749 12.9008L13.7499 14.7758L11.8749 16.6508L9.99992 14.7758Z" fill="currentColor"/><path d="M6.24992 16.3758L8.12492 14.5008L9.99992 16.3758L8.12492 18.2508L6.24992 16.3758Z" fill="currentColor"/></svg>;
const CompareIcon = () => <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16.25 5H3.75C3.41848 5 3.10054 5.1317 2.86612 5.36612C2.6317 5.60054 2.5 5.91848 2.5 6.25V13.75C2.5 14.0815 2.6317 14.3995 2.86612 14.6339C3.10054 14.8683 3.41848 15 3.75 15H16.25C16.5815 15 16.8995 14.8683 17.1339 14.6339C17.3683 14.3995 17.5 14.0815 17.5 13.75V6.25C17.5 5.91848 17.3683 5.60054 17.1339 5.36612C16.8995 5.1317 16.5815 5 16.25 5ZM10 13.125C9.00544 13.125 8.05161 12.73 7.34835 12.0266C6.64509 11.3234 6.25 10.3696 6.25 9.375C6.25 8.38044 6.64509 7.42661 7.34835 6.72335C8.05161 6.01991 9.00544 5.625 10 5.625V13.125Z" fill="currentColor"/></svg>;

const CardDetail: React.FC<{ icon: React.ReactNode; show: boolean; children: React.ReactNode }> = ({ icon, show, children }) => {
    if (!show) return null;
    return <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">{icon}{children}</div>;
};

const laneStyles: { [key: string]: { label: string; bg: string; text: string; border: string; } } = {
    'customer-action': { label: 'Ação do Cliente', bg: 'bg-orange-100 dark:bg-orange-900/50', text: 'text-orange-800 dark:text-orange-200', border: 'border-orange-300 dark:border-orange-700' },
    'frontstage': { label: 'Frontstage', bg: 'bg-cyan-100 dark:bg-cyan-900/50', text: 'text-cyan-800 dark:text-cyan-200', border: 'border-cyan-300 dark:border-cyan-700' },
    'backstage': { label: 'Backstage', bg: 'bg-blue-100 dark:bg-blue-900/50', text: 'text-blue-800 dark:text-blue-200', border: 'border-blue-300 dark:border-blue-700' },
    'support-process': { label: 'Processo de Suporte', bg: 'bg-purple-100 dark:bg-purple-900/50', text: 'text-purple-800 dark:text-purple-200', border: 'border-purple-300 dark:border-purple-700' },
};

const ActionCard: React.FC<ActionCardProps> = ({ card, config, onClick, onDragStart, onDragEnd, onDelete, onOpenCardAiAction, isReadOnly }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMenuClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card's onClick from firing
        setIsMenuOpen(prev => !prev);
    };

    const handleActionClick = (e: React.MouseEvent, action: () => void) => {
        e.preventDefault();
        e.stopPropagation();
        action();
        setIsMenuOpen(false);
    }
  
    const laneStyle = card.lane ? laneStyles[card.lane] : null;

    return (
        <div
            draggable={!isReadOnly}
            onClick={() => !isReadOnly && onClick()}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            className={`group bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all relative ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}
        >
            <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 pr-6 leading-tight">{card.title}</h3>
                {!isReadOnly && (
                    <div className="absolute top-3 right-3" ref={menuRef}>
                        <button 
                            onClick={handleMenuClick} 
                            className={`p-1 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-opacity ${isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                        >
                            <MoreHorizontalIcon />
                        </button>
                        {isMenuOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl ring-1 ring-black ring-opacity-5 z-10 overflow-hidden">
                                <div className="py-1">
                                    <a href="#" onClick={(e) => handleActionClick(e, () => onOpenCardAiAction(card.id, 'insight'))} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 text-violet-500"><InsightIcon /> <span className="ml-2">Gerar Insight</span></a>
                                    <a href="#" onClick={(e) => handleActionClick(e, () => onOpenCardAiAction(card.id, 'enhance'))} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 text-blue-500"><EnhanceIcon /> <span className="ml-2">Aprimorar</span></a>
                                    <a href="#" onClick={(e) => handleActionClick(e, () => onOpenCardAiAction(card.id, 'compare'))} className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 text-purple-500"><CompareIcon /> <span className="ml-2">Comparar</span></a>
                                    <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
                                    <a href="#" onClick={(e) => handleActionClick(e, onDelete)} className="flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50"><TrashIcon /> <span className="ml-2">Excluir Ação</span></a>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
            
            {config.showBlueprintLane && laneStyle && (
                <div className={`text-xs font-semibold inline-flex items-center px-2.5 py-0.5 rounded-full mb-3 ${laneStyle.bg} ${laneStyle.text}`}>
                    {laneStyle.label}
                </div>
            )}

            <div className="space-y-3">
                {config.showDescription && card.description && <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{card.description}</p>}
                
                <CardDetail icon={<UserIcon/>} show={config.showActors && card.actors.length > 0}>
                    <div className="flex flex-wrap gap-1.5">
                        {card.actors.map(actor => <span key={actor} className="bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 text-gray-600 dark:text-gray-300 text-xs px-2 py-0.5 rounded-md">{actor}</span>)}
                    </div>
                </CardDetail>
                
                <CardDetail icon={<TouchpointIcon/>} show={config.showTouchpoints && card.touchpoints.length > 0}>
                    <div className="flex flex-wrap gap-1.5">
                        {card.touchpoints.map(tp => <span key={tp} className="bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 text-gray-600 dark:text-gray-300 text-xs px-2 py-0.5 rounded-md">{tp}</span>)}
                    </div>
                </CardDetail>
                
                 {config.showSentiment && (
                    <CardDetail icon={<SentimentIcon />} show={!!card.sentiment}>
                        <div className="flex items-center gap-2">
                            <span className="text-lg leading-none">{card.emoji}</span>
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{card.sentiment}</span>
                        </div>
                    </CardDetail>
                )}

                <CardDetail icon={<QuoteIcon />} show={config.showObservations && !!card.observations}>
                    <p className="italic text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 p-2 rounded-lg border-l-2 border-gray-300 dark:border-gray-600 w-full">
                        "{card.observations}"
                    </p>
                </CardDetail>

                <CardDetail icon={<MediaIcon/>} show={config.showMedia && !!card.media && card.media.length > 0}>
                     <div className="flex flex-wrap gap-2 mt-1">
                        {card.media?.map((src, index) => (
                            <img key={index} src={src} alt={`media-${index}`} className="w-12 h-12 object-cover rounded-lg border border-gray-100 dark:border-gray-600 shadow-sm"/>
                        ))}
                    </div>
                </CardDetail>
            </div>
        </div>
    );
};

export default ActionCard;