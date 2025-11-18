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
const RemoveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m12 3-1.9 1.9a2.5 2.5 0 0 0 0 3.54l6.1 6.1a2.5 2.5 0 0 0 3.54 0L21 12Z"/><path d="M5.1 16.9a2.5 2.5 0 0 0 0 3.54l1.9 1.9"/><path d="M3 21 21 3"/></svg>;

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
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatePrompt, setGeneratePrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingMedia, setEditingMedia] = useState<{index: number; prompt: string; isLoading: boolean} | null>(null);
  
  const inputClass = "block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm";
  
  const sentimentOptions = [
    { sentiment: 'Feliz', emoji: '😄' },
    { sentiment: 'Empolgado', emoji: '🥳' },
    { sentiment: 'Satisfeito', emoji: '😊' },
    { sentiment: 'Neutro', emoji: '😐' },
    { sentiment: 'Pensativo', emoji: '🤔' },
    { sentiment: 'Confuso', emoji: '😕' },
    { sentiment: 'Preocupado', emoji: '😟' },
    { sentiment: 'Frustrado', emoji: '😠' },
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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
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
  };

  const handleGenerateImage = async () => {
    if (!generatePrompt.trim()) return;
    setIsGenerating(true);
    const imageUrl = await generateImage(generatePrompt);
    setIsGenerating(false);
    if (imageUrl) {
      handleInputChange('media', [...(card.media || []), imageUrl]);
      setGeneratePrompt('');
    } else {
      alert('Falha ao gerar a imagem. Tente novamente.');
    }
  };

  const handleEditImage = async () => {
    if (!editingMedia || !editingMedia.prompt.trim()) return;
    
    setEditingMedia(prev => prev ? {...prev, isLoading: true} : null);
    
    const originalImage = (card.media || [])[editingMedia.index];
    const editedImageUrl = await editImage(originalImage, editingMedia.prompt);
    
    if (editedImageUrl) {
        const newMedia = [...(card.media || [])];
        newMedia[editingMedia.index] = editedImageUrl;
        handleInputChange('media', newMedia);
    } else {
        alert('Falha ao editar a imagem. Tente novamente.');
    }

    setEditingMedia(null);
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
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Título</label>
                    <input id="title" type="text" value={card.title} onChange={e => handleInputChange('title', e.target.value)} placeholder="Receber oferta de trabalho" className={inputClass}/>
                </div>
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
                    <textarea id="description" rows={2} value={card.description} onChange={(e) => handleInputChange('description', e.target.value)} placeholder="Candidato recebe email com proposta de trabalho e link para aceite." className={inputClass}/>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sentimento</label>
                    <div className="flex flex-wrap gap-2">
                        {sentimentOptions.map(({ sentiment, emoji }) => (
                        <button
                            key={sentiment}
                            type="button"
                            onClick={() => {
                                setCard(prev => ({ ...prev, sentiment, emoji }));
                            }}
                            className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-2 transition-all duration-150 ${
                            card.sentiment === sentiment
                                ? 'bg-blue-600 text-white ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-800'
                                : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }`}
                        >
                            <span className="text-lg">{emoji}</span>
                            <span>{sentiment}</span>
                        </button>
                        ))}
                    </div>
                </div>

                <TagInput label="Atores Envolvidos" tags={card.actors} setTags={(tags) => handleInputChange('actors', tags)} placeholder="Adicionar ator e teclar Enter..."/>
                <TagInput label="Pontos de Contato" tags={card.touchpoints} setTags={(tags) => handleInputChange('touchpoints', tags)} placeholder="Adicionar ponto de contato e teclar Enter..."/>
            </div>
        )}
        {activeTab === 'Mídia' && (
           <div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6 min-h-[8rem]">
                {(card.media || []).map((mediaSrc, index) => (
                    <div key={index} className="relative group aspect-square">
                        <img src={mediaSrc} alt={`Mídia ${index + 1}`} className="w-full h-full object-cover rounded-lg border border-gray-200 dark:border-gray-700" />
                        
                        {editingMedia?.isLoading && editingMedia.index === index && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                                <p className="text-white text-sm">Editando...</p>
                            </div>
                        )}

                        <div className={`absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${editingMedia?.index === index ? '!opacity-100' : ''}`}>
                            <button 
                                onClick={() => setEditingMedia({index, prompt: '', isLoading: false})}
                                className="bg-black/60 text-white rounded-full p-1.5 hover:bg-black/80"
                                aria-label="Editar com IA"
                                title="Editar com IA"
                            >
                               <EditIcon/>
                            </button>
                            <button 
                                onClick={() => removeMedia(index)}
                                className="bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
                                aria-label="Remover mídia"
                            >
                               <RemoveIcon />
                            </button>
                        </div>

                        {editingMedia?.index === index && !editingMedia.isLoading && (
                            <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-2 rounded-b-lg">
                                <div className="flex gap-1.5">
                                    <input
                                        type="text"
                                        value={editingMedia.prompt}
                                        onChange={(e) => setEditingMedia(prev => prev ? {...prev, prompt: e.target.value} : null)}
                                        placeholder="Ex: adicione um filtro retrô"
                                        className="w-full text-xs px-2 py-1 bg-gray-900/50 text-white border border-gray-500 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        onKeyDown={(e) => e.key === 'Enter' && handleEditImage()}
                                    />
                                    <button onClick={handleEditImage} className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-400" disabled={!editingMedia.prompt.trim()}>
                                        OK
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                 {(card.media || []).length === 0 && (
                     <div className="col-span-full flex items-center justify-center text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800/50 rounded-lg h-full">
                        Nenhuma mídia adicionada.
                     </div>
                 )}
            </div>
            
            <div className="space-y-4">
                <div className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900/30">
                    <label htmlFor="generate-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Gerar imagem com IA</label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Descreva a imagem que você quer criar.</p>
                    <div className="flex gap-2">
                        <input
                            id="generate-prompt"
                            type="text"
                            value={generatePrompt}
                            onChange={(e) => setGeneratePrompt(e.target.value)}
                            placeholder="Ex: Um robô andando de skate"
                            className={`flex-grow ${inputClass}`}
                            disabled={isGenerating}
                        />
                        <button
                            onClick={handleGenerateImage}
                            disabled={isGenerating || !generatePrompt.trim()}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed shrink-0"
                        >
                            {isGenerating ? 'Gerando...' : 'Gerar'}
                        </button>
                    </div>
                </div>
                
                <div className="text-center">
                    <p className="text-sm text-gray-500 dark:text-gray-400 my-2">ou</p>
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
                        className="w-full px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                    >
                        Fazer Upload de Arquivos
                    </button>
                </div>
            </div>
        </div>
        )}
    </Modal>
  );
};

export default EditCardModal;