

import React, { useState, useEffect, useRef } from 'react';
import Modal from '../ui/Modal';
import { CardData, JourneyData } from '../../types';
import { generateImage, editImage } from '../../services/geminiService';

interface EditCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (card: CardData, stageId: string) => void;
  onDelete: (cardId: string) => void;
  cardData: CardData;
  stageId: string;
  journey: JourneyData;
}

const XIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-white"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10 text-gray-400 dark:text-gray-500 mb-3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>;
const SparklesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 mr-2 text-violet-500"><path d="m12 3-1.9 1.9a2.5 2.5 0 0 0 0 3.54l6.1 6.1a2.5 2.5 0 0 0 3.54 0L21 12Z"/><path d="M5.1 16.9a2.5 2.5 0 0 0 0 3.54l1.9 1.9"/><path d="M3 21 21 3"/></svg>;


const TagInput: React.FC<{ label: string; tags: string[]; setTags: (tags: string[]) => void; placeholder: string }> = ({ label, tags, setTags, placeholder }) => {
    const [inputValue, setInputValue] = useState('');

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const newTag = inputValue.trim();
            if (newTag && !tags.includes(newTag)) {
                setTags([...tags, newTag]);
            }
            setInputValue('');
        }
    };
    
    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
    };

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
            <div className="flex flex-wrap items-center gap-2 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700">
                {tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1.5 bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded text-sm">
                        {tag}
                        <button onClick={() => removeTag(tag)} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                            <XIcon />
                        </button>
                    </span>
                ))}
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-grow bg-transparent focus:outline-none text-sm p-1"
                    placeholder={placeholder}
                />
            </div>
        </div>
    );
};


const EditCardModal: React.FC<EditCardModalProps> = ({ isOpen, onClose, onSave, onDelete, cardData, stageId, journey }) => {
  const [card, setCard] = useState<CardData>(cardData);
  const [activeTab, setActiveTab] =useState<'Detalhes' | 'Mídia'>('Detalhes');
  const [isDragging, setIsDragging] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const inputClass = "block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
  
  const sentimentOptions = [
    { sentiment: 'Feliz', emoji: '😄' },
    { sentiment: 'Triste', emoji: '😢' },
    { sentiment: 'Ansioso', emoji: '😟' },
    { sentiment: 'Pensativo', emoji: '🤔' },
    { sentiment: 'Neutro', emoji: '😐' },
  ];

  const laneOptions = [
    { value: 'customer-action', label: 'Ação do Cliente' },
    { value: 'frontstage', label: 'Frontstage' },
    { value: 'backstage', label: 'Backstage' },
    { value: 'support-process', label: 'Processo de Suporte' },
  ];

  useEffect(() => {
    setCard(cardData);
    if (!cardData.title) {
      setActiveTab('Detalhes');
    }
  }, [cardData]);

  const handleInputChange = (field: keyof CardData, value: any) => {
    setCard(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (card.title.trim()) {
      onSave(card, stageId);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    const generatedImageUrl = await generateImage(imagePrompt);
    if (generatedImageUrl) {
      handleInputChange('media', [...(card.media || []), generatedImageUrl]);
      setImagePrompt('');
    } else {
      alert('Falha ao gerar a imagem. Tente novamente.');
    }
    setIsGeneratingImage(false);
  };

  const processFiles = (files: FileList) => {
      if (files && files.length > 0) {
      const filePromises = Array.from(files).map(file => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      });

      Promise.all(filePromises)
        .then(base64Strings => {
          handleInputChange('media', [...(card.media || []), ...base64Strings]);
        })
        .catch(error => {
          console.error("Error reading one or more files:", error);
          alert("Ocorreu um erro ao carregar as mídias. Tente novamente.");
        });
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if(event.target.files) processFiles(event.target.files);
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      processFiles(e.dataTransfer.files);
  };

  const removeMedia = (indexToRemove: number) => {
    handleInputChange('media', (card.media || []).filter((_, index) => index !== indexToRemove));
  };

  const titleForModal = cardData.id && cardData.title ? card.title : 'Nova Ação';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={titleForModal}
      size="lg"
      footer={
        <div className="flex justify-between w-full items-center">
            {cardData.title && <button onClick={() => onDelete(card.id)} className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50 rounded-md">Excluir</button>}
            <div className="space-x-3 ml-auto">
                <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">Cancelar</button>
                <button onClick={handleSave} disabled={!card.title.trim()} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed">Salvar</button>
            </div>
        </div>
      }
    >
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                <button onClick={() => setActiveTab('Detalhes')} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'Detalhes' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-200'}`}>Detalhes</button>
                <button onClick={() => setActiveTab('Mídia')} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'Mídia' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-200'}`}>Mídia</button>
            </nav>
        </div>
        
        {activeTab === 'Detalhes' && (
            <div className="space-y-5">
                 <div>
                    <label htmlFor="lane" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Ação (Blueprint)</label>
                    <select
                        id="lane"
                        value={card.lane || ''}
                        onChange={(e) => handleInputChange('lane', e.target.value)}
                        className={inputClass}
                    >
                        <option value="">Nenhum</option>
                        {laneOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Título</label>
                    <input id="title" type="text" value={card.title} onChange={e => handleInputChange('title', e.target.value)} placeholder="Receber oferta de trabalho" className={inputClass}/>
                </div>
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
                    <textarea id="description" rows={2} value={card.description} onChange={(e) => handleInputChange('description', e.target.value)} placeholder="Candidato recebe email com proposta de trabalho e link para aceite." className={inputClass}/>
                </div>

                <div>
                    <label htmlFor="observations" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observações / Entrevistas</label>
                    <textarea id="observations" rows={2} value={card.observations || ''} onChange={(e) => handleInputChange('observations', e.target.value)} placeholder="Comentários de usuários, citações de entrevistas ou observações de campo..." className={inputClass}/>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sentimento</label>
                     <div className="p-3 bg-gray-100 dark:bg-gray-700/50 rounded-lg mb-3">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Sentimento atual: <span className="font-semibold text-gray-900 dark:text-gray-200">{card.emoji} {card.sentiment}</span></p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Clique em um emoji abaixo para alterar</p>
                    </div>
                    <div className="grid grid-cols-5 gap-2 text-center">
                        {sentimentOptions.map(({ sentiment, emoji }) => (
                            <button
                                key={sentiment}
                                type="button"
                                onClick={() => {
                                    setCard(prev => ({ ...prev, sentiment, emoji }));
                                }}
                                className={`p-2 rounded-lg flex flex-col items-center gap-1 transition-colors ${
                                card.sentiment === sentiment
                                    ? 'bg-blue-100 dark:bg-blue-800 ring-2 ring-blue-500'
                                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                            >
                                <span className="text-2xl">{emoji}</span>
                                <span className="text-xs font-medium">{sentiment}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <TagInput label="Atores Envolvidos" tags={card.actors} setTags={(tags) => handleInputChange('actors', tags)} placeholder="Adicionar ator e teclar Enter..."/>
                <TagInput label="Pontos de Contato" tags={card.touchpoints} setTags={(tags) => handleInputChange('touchpoints', tags)} placeholder="Adicionar ponto de contato e teclar Enter..."/>
            </div>
        )}
        {activeTab === 'Mídia' && (
           <div className="space-y-6">
                <div>
                    <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-2">Upload de Arquivo</h4>
                    <div 
                         onDragOver={handleDragOver}
                         onDragLeave={handleDragLeave}
                         onDrop={handleDrop}
                         className={`relative border-2 border-dashed rounded-lg flex flex-col items-center justify-center p-8 text-center transition-colors ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30'}`}
                    >
                        <UploadIcon/>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Arraste e solte ou clique para selecionar</p>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                            multiple
                        />
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                        >
                            Escolher Arquivo
                        </button>
                    </div>
                </div>
                
                <div>
                    <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-2 flex items-center">
                        <SparklesIcon />
                        Gerar imagem com IA
                    </h4>
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={imagePrompt}
                            onChange={(e) => setImagePrompt(e.target.value)}
                            placeholder="Ex: um robô fofo andando de skate"
                            className="flex-grow px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            disabled={isGeneratingImage}
                        />
                        <button
                            onClick={handleGenerateImage}
                            disabled={!imagePrompt.trim() || isGeneratingImage}
                            className="px-4 py-2 text-sm font-medium text-white bg-violet-600 border border-transparent rounded-md hover:bg-violet-700 disabled:bg-violet-400 dark:disabled:bg-violet-800 disabled:cursor-not-allowed shrink-0"
                        >
                            {isGeneratingImage ? 'Gerando...' : 'Gerar'}
                        </button>
                    </div>
                </div>

                <div>
                    <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-2">Mídia Vinculada ({card.media?.length || 0})</h4>
                     <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 min-h-[8rem]">
                        {(card.media || []).map((mediaSrc, index) => (
                            <div key={index} className="relative group aspect-square">
                                <img src={mediaSrc} alt={`Mídia ${index + 1}`} className="w-full h-full object-cover rounded-lg border border-gray-200 dark:border-gray-700" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                                     <button 
                                        onClick={() => removeMedia(index)}
                                        className="bg-red-600 text-white rounded-full p-2 hover:bg-red-700"
                                        aria-label="Remover mídia"
                                    >
                                       <TrashIcon />
                                    </button>
                                </div>
                            </div>
                        ))}
                         {(card.media || []).length === 0 && (
                             <div className="col-span-full flex items-center justify-center text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800/50 rounded-lg h-full">
                                Nenhuma mídia adicionada.
                             </div>
                         )}
                    </div>
                </div>
            </div>
        )}
    </Modal>
  );
};

export default EditCardModal;