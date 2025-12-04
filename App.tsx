import React, { useState, useCallback, useMemo } from 'react';
import { JourneyData, CardData, StageData, ModalType, CardConfig, AiActionType, ProjectSummary, ShareConfig, User, InvitedUser } from './types';
import Header from './components/Header';
import JourneyTimeline from './components/JourneyTimeline';
import CreateStageModal from './components/modals/CreateStageModal';
import EditCardModal from './components/modals/EditCardModal';
import CardConfigModal from './components/modals/CardConfigModal';
import ExportModal from './components/modals/ExportModal';
import ConfirmationModal from './components/modals/ConfirmationModal';
import AiActionModal from './components/modals/AiActionModal';
import ShareModal from './components/modals/ShareModal';
import LoginModal from './components/modals/LoginModal';
import SignupModal from './components/modals/SignupModal';
import Home from './components/Home';
import LandingPage from './components/LandingPage';
import { getStageInsight, enhanceStageInfo, compareStageData, getCardInsight, enhanceCardInfo, compareCardData, generateJourneyReport } from './services/geminiService';
import { useNotification } from './contexts/NotificationContext';

// Import html2canvas and jspdf from window (loaded via script tags/importmap in index.html for simplicity in this env)
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';


const stageColors = ['#4A90E2', '#7B68EE', '#ED64A6', '#48BB78', '#F6AD55', '#F56565'];
const getRandomColor = () => stageColors[Math.floor(Math.random() * stageColors.length)];

const initialData: JourneyData = {
  id: '1',
  title: 'Jornada do Cliente X - Onboarding',
  stages: [
    { id: 'stage-1', title: 'Oferta', cardIds: ['card-1', 'card-2'], color: '#4A90E2' },
    { id: 'stage-2', title: 'Pré-Onboarding', cardIds: ['card-3', 'card-4'], color: '#7B68EE' },
    { id: 'stage-3', title: 'Primeiro Dia', cardIds: ['card-5', 'card-6', 'card-7'], color: '#ED64A6' },
  ],
  cards: {
    'card-1': { id: 'card-1', title: 'Receber Oferta', description: 'Candidato recebe email com proposta de trabalho', actors: ['RH', 'Gestor'], touchpoints: ['Email', 'Portal de RH'], sentiment: 'Feliz', emoji: '😄', media: ['https://images.unsplash.com/photo-1554224155-1696413565d3?q=80&w=2070&auto=format&fit=crop'], lane: 'customer-action' },
    'card-2': { id: 'card-2', title: 'Aceitar Oferta', description: 'Candidato aceita a oferta formalmente através do sistema', actors: ['Candidato', 'RH'], touchpoints: ['Portal de RH', 'Assinatura Digital'], sentiment: 'Feliz', emoji: '🥳', lane: 'customer-action' },
    'card-3': { id: 'card-3', title: 'Envio de Documentos', description: 'Candidato envia documentação necessária para admissão', actors: ['Candidato', 'RH', 'Departamento Pessoal'], touchpoints: ['Portal de RH', 'Upload de Arquivos'], sentiment: 'Pensativo', emoji: '🤔', lane: 'customer-action' },
    'card-4': { id: 'card-4', title: 'Validação de Documentos', description: 'RH valida documentação e verifica pendências', actors: ['RH'], touchpoints: ['Sistema Interno'], sentiment: 'Ansioso', emoji: '😟', lane: 'backstage' },
    'card-5': { id: 'card-5', title: 'Recepção', description: 'Colaborador é recebido na empresa e conhece o espaço', actors: ['RH', 'Buddy', 'Novo Colaborador'], touchpoints: ['Presencial'], sentiment: 'Ansioso', emoji: '😬', lane: 'frontstage' },
    'card-6': { id: 'card-6', title: 'Configuração de Sistemas', description: 'TI configura email, acessos e equipamentos', actors: ['TI', 'Novo Colaborador'], touchpoints: ['Computador', 'Email', 'Sistemas Internos'], sentiment: 'Neutro', emoji: '😐', lane: 'backstage' },
    'card-7': { id: 'card-7', title: 'Apresentação ao Time', description: 'Novo colaborador é apresentado aos colegas de equipe', actors: ['Gestor', 'Time', 'Novo Colaborador'], touchpoints: ['Presencial', 'Slack'], sentiment: 'Feliz', emoji: '😊', lane: 'frontstage' },
  },
};

const adminUser: User = {
    id: 'admin-user',
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin',
    password: 'admin'
};

const mockProjects: ProjectSummary[] = [
  { id: '1', ownerId: 'admin-user', title: 'Jornada do Cliente X - Onboarding', lastEdited: 'Editado há 4 dias', thumbnailGradient: 'from-blue-500 to-cyan-400' },
  { id: '2', ownerId: 'admin-user', title: 'Fluxo de Suporte Técnico', lastEdited: 'Editado há 2 horas', thumbnailGradient: 'from-purple-500 to-pink-500' },
  { id: '3', ownerId: 'admin-user', title: 'Checkout E-commerce', lastEdited: 'Importado há 15 dias', thumbnailGradient: 'from-orange-400 to-red-500', 
    shareConfig: { accessLevel: 'public', permission: 'viewer', passwordProtected: false, invitedEmails: [{ email: 'alex@example.com', role: 'viewer' }] } },
  { id: '4', ownerId: 'admin-user', title: 'Renovação de Contrato', lastEdited: 'Editado há 1 semana', thumbnailGradient: 'from-emerald-400 to-teal-500' },
  { id: '5', ownerId: 'admin-user', title: 'Pesquisa de Satisfação', lastEdited: 'Editado ontem', thumbnailGradient: 'from-indigo-500 to-blue-600', 
    shareConfig: { accessLevel: 'restricted', permission: 'editor', passwordProtected: true, invitedEmails: [{ email: 'sarah@example.com', role: 'editor' }, { email: 'team@example.com', role: 'viewer' }] } },
  { id: '6', ownerId: 'admin-user', title: 'Projeto Deletado Exemplo', lastEdited: 'Excluído há 1 dia', thumbnailGradient: 'from-gray-500 to-gray-700', isDeleted: true, deletedAt: '2024-05-20', deletedBy: 'Admin User' }
];

const BlueprintView: React.FC<{ journey: JourneyData, onClose: () => void }> = ({ journey, onClose }) => {
    const [isExporting, setIsExporting] = useState(false);
    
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

    const handleDownload = async (format: 'pdf' | 'png') => {
        const element = document.getElementById('blueprint-printable-area');
        if (!element) return;
        
        setIsExporting(true);

        try {
            const canvas = await html2canvas(element, { 
                scale: 2,
                useCORS: true,
                logging: false
            });

            if (format === 'png') {
                const link = document.createElement('a');
                link.download = `${journey.title.replace(/\s+/g, '_')}_Blueprint.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
            } else {
                const imgData = canvas.toDataURL('image/png');
                const pdfWidth = 420;
                const pdfHeight = 297;
                
                const componentWidth = canvas.width;
                const componentHeight = canvas.height;
                
                const ratio = componentWidth / componentHeight;
                let renderWidth = pdfWidth;
                let renderHeight = pdfWidth / ratio;
                
                if (renderHeight > pdfHeight) {
                    renderHeight = pdfHeight;
                    renderWidth = pdfHeight * ratio;
                }

                const pdf = new jsPDF({
                    orientation: 'landscape',
                    unit: 'mm',
                    format: 'a3'
                });
                
                pdf.addImage(imgData, 'PNG', 0, 0, renderWidth, renderHeight);
                pdf.save(`${journey.title.replace(/\s+/g, '_')}_Blueprint.pdf`);
            }
        } catch (error) {
            console.error("Export failed", error);
            alert("Ocorreu um erro ao exportar.");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-50 z-[100] p-4 sm:p-8 overflow-auto font-sans">
             <style>{`
                @media print {
                    body { -webkit-print-color-adjust: exact; }
                }
            `}</style>
            <div className="no-print flex justify-between items-center mb-6 pb-4 border-b">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Visualização de Service Blueprint</h1>
                    <p className="text-gray-600">Pronto para exportação visual.</p>
                </div>
                <div className="flex items-center gap-4">
                     <div className="flex rounded-md shadow-sm" role="group">
                        <button 
                            onClick={() => handleDownload('png')} 
                            disabled={isExporting}
                            className="px-4 py-2 text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 hover:text-blue-700 disabled:bg-gray-50"
                        >
                             {isExporting ? '...' : 'Salvar PNG'}
                        </button>
                    </div>
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Fechar</button>
                </div>
            </div>

            <div id="blueprint-printable-area" className="bg-white p-6 rounded-lg shadow-lg min-w-[1024px] inline-block">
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

const LoadingOverlay: React.FC<{ message: string }> = ({ message }) => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex flex-col items-center justify-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/20 border-t-white mb-4"></div>
        <div className="text-xl font-medium">{message}</div>
        <div className="text-sm text-gray-300 mt-2">Isso pode levar alguns instantes...</div>
    </div>
);

type AppView = 'landing' | 'home' | 'editor';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  
  // Auth & User Management
  const [users, setUsers] = useState<User[]>([adminUser]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [projects, setProjects] = useState<ProjectSummary[]>(mockProjects);
  const [journey, setJourney] = useState<JourneyData>(initialData);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editingCardData, setEditingCardData] = useState<{ card: CardData, stageId: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{type: 'stage' | 'card' | 'project' | 'trash-all', id: string, message: string} | null>(null);
  const [sharingProjectId, setSharingProjectId] = useState<string | null>(null);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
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
    showObservations: true,
  });
  
  // Filter projects for the current user
  const currentUserProjects = useMemo(() => {
    if (!currentUser) return [];
    // Show projects owned by user OR shared with user
    return projects.filter(p => 
        p.ownerId === currentUser.id || 
        (p.shareConfig?.invitedEmails?.some(invite => invite.email === currentUser.email))
    );
  }, [projects, currentUser]);

  const getProjectPermission = useCallback((projectId: string): 'owner' | 'editor' | 'viewer' => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return 'viewer';

      if (currentUser && project.ownerId === currentUser.id) return 'owner';
      
      // Check specific invites
      if (currentUser && project.shareConfig?.invitedEmails) {
          const invite = project.shareConfig.invitedEmails.find(i => i.email === currentUser.email);
          if (invite) return invite.role;
      }

      // Check public access
      if (project.shareConfig?.accessLevel === 'public') {
          return project.shareConfig.permission;
      }

      return 'viewer'; // Default fallback, though typically shouldn't access if restricted
  }, [projects, currentUser]);

  const isReadOnly = useMemo(() => {
      if (currentView !== 'editor') return false;
      const permission = getProjectPermission(journey.id || '');
      return permission === 'viewer';
  }, [currentView, journey.id, getProjectPermission]);


  const handleLogin = (email: string, password: string): boolean => {
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
          setCurrentUser(user);
          setIsLoginModalOpen(false);
          setCurrentView('home');
          return true;
      }
      return false;
  };

  const handleSignup = (userData: User) => {
      const newUser = { ...userData, id: `user-${Date.now()}` };
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      setIsSignupModalOpen(false);
      setCurrentView('home');
      showNotification('Conta criada com sucesso! Bem-vindo ao Symbio.');
  };
  
  const handleLogout = () => {
      setCurrentUser(null);
      setCurrentView('landing');
      setIsLoginModalOpen(false);
      setIsSignupModalOpen(false);
  };

  const handleSelectProject = (projectId: string) => {
    const selectedProject = projects.find(p => p.id === projectId);
    
    // In a real app, this would fetch data. 
    // If it's the specific "Onboarding" example and we are admin, show data.
    if (projectId === initialData.id && currentUser?.id === 'admin-user') {
        setJourney(initialData);
    } else {
        // Load blank/default for other projects
        setJourney({
            id: projectId,
            title: selectedProject?.title || `Projeto ${projectId}`,
            stages: [
                { id: `s-${Date.now()}`, title: 'Início', cardIds: [], color: '#4A90E2' }
            ],
            cards: {}
        });
    }
    setCurrentView('editor');
  };

  const handleCreateProject = () => {
    if (!currentUser) return;

    const newId = `proj-${Date.now()}`;
    const newTitle = 'Nova Jornada do Cliente';
    
    // Create new project summary
    const newProject: ProjectSummary = {
        id: newId,
        ownerId: currentUser.id,
        title: newTitle,
        lastEdited: 'Agora mesmo',
        thumbnailGradient: 'from-gray-700 to-gray-600',
    };
    
    setProjects(prev => [newProject, ...prev]);

    // Set as active journey
    setJourney({
        id: newId,
        title: newTitle,
        stages: [
            { id: `stage-${Date.now()}`, title: 'Etapa 1', cardIds: [], color: '#4A90E2' }
        ],
        cards: {}
    });
    
    setCurrentView('editor');
  };
  
  const handleRequestDeleteProject = (projectId: string) => {
      const project = projects.find(p => p.id === projectId);
      if (!project) return;
      
      setDeleteTarget({
          type: 'project',
          id: projectId,
          message: `Você tem certeza que quer excluir o projeto "${project.title}"?`
      });
      setActiveModal('CONFIRM_DELETE');
  }
  
  const handleRestoreProject = (projectId: string) => {
      setProjects(prev => prev.map(p => 
          p.id === projectId 
            ? { ...p, isDeleted: false, deletedAt: undefined, deletedBy: undefined } 
            : p
      ));
      showNotification('Projeto restaurado com sucesso!');
  };

  const handleRequestEmptyTrash = () => {
      setDeleteTarget({
          type: 'trash-all',
          id: 'all',
          message: 'Você tem certeza que deseja deletar estes arquivos permanentemente? Após essa ação, não será possível restaurá-los.'
      });
      setActiveModal('CONFIRM_DELETE');
  }

  const handleOpenShareModal = (projectId?: string) => {
      if (!projectId) return;
      setSharingProjectId(projectId);
      setActiveModal('SHARE_PROJECT');
  };

  const handleSaveShareConfig = (config: ShareConfig) => {
      if (!sharingProjectId) return;
      
      setProjects(prev => prev.map(p => 
          p.id === sharingProjectId ? { ...p, shareConfig: config } : p
      ));
      
      // Removed notification and close modal to keep user in modal context
  };

  const handleBackToHome = () => {
    setCurrentView('home');
  };

  const handleOpenModal = (modal: ModalType, cardId?: string, stageId?: string) => {
    if (isReadOnly && modal !== 'EXPORT' && modal !== 'CONFIG_CARDS') {
        showNotification("Modo somente leitura. Você não pode editar.");
        return;
    }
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
    setSharingProjectId(null);
    setAiActionState({ isLoading: false, target: null, targetType: null, parentStage: undefined, actionType: null, result: null });
  };
  
  const handleUpdateJourneyTitle = (newTitle: string) => {
    if (isReadOnly) return;
    setJourney(prev => ({ ...prev, title: newTitle }));
    
    // Update the project list as well if we are editing an existing project
    setProjects(prev => prev.map(p => 
        p.id === journey.id ? { ...p, title: newTitle, lastEdited: 'Agora mesmo' } : p
    ));
  };

  const handleAddStage = (stageTitle: string) => {
    if (isReadOnly) return;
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
    if (isReadOnly) return;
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
    if (isReadOnly) return;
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
    if (isReadOnly) return;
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
    } else if (deleteTarget.type === 'project') {
        // Soft delete for project
        setProjects(prev => prev.map(p => 
            p.id === deleteTarget.id 
            ? { 
                ...p, 
                isDeleted: true, 
                deletedAt: new Date().toLocaleDateString('pt-BR'), 
                deletedBy: currentUser?.firstName || 'Você' 
              } 
            : p
        ));
        showNotification('Projeto movido para a lixeira.');
    } else if (deleteTarget.type === 'trash-all') {
        // Permanently delete all items in trash for current user
        setProjects(prev => prev.filter(p => !(p.isDeleted && p.ownerId === currentUser?.id)));
        showNotification('Lixeira esvaziada com sucesso!');
    }
    handleCloseModal();
  };

  const handleSaveCard = (card: CardData, targetStageId: string) => {
    if (isReadOnly) return;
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
    if (isReadOnly) return;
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
  }, [isReadOnly]);

  const handleStageDragEnd = useCallback((sourceIndex: number, destIndex: number) => {
    if (isReadOnly) return;
    setJourney(prev => {
      const newStages = Array.from(prev.stages);
      const [movedStage] = newStages.splice(sourceIndex, 1);
      newStages.splice(destIndex, 0, movedStage);
      return { ...prev, stages: newStages };
    });
  }, [isReadOnly]);

  const handleOpenCardAiAction = async (cardId: string, actionType: AiActionType) => {
    if (isReadOnly) return;
    const card = journey.cards[cardId];
    const stage = journey.stages.find(s => s.cardIds.includes(cardId));

    if (!card || !stage) return;

    // Persist/Retrieve logic for Insight
    if (actionType === 'insight' && card.insight) {
        setActiveModal('AI_ACTION');
        setAiActionState({
            target: card,
            targetType: 'card',
            parentStage: stage,
            actionType,
            isLoading: false,
            result: card.insight,
        });
        return;
    }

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
        // Save insight persistence
        if (result) {
            setJourney(prev => ({
                ...prev,
                cards: {
                    ...prev.cards,
                    [card.id]: { ...prev.cards[card.id], insight: result }
                }
            }));
        }
    } else if (actionType === 'enhance') {
        result = await enhanceCardInfo(card, journey);
    } else if (actionType === 'compare') {
        result = await compareCardData(card, journey);
    }
    
    setAiActionState(prev => ({ ...prev, isLoading: false, result }));
  };

  const handleOpenStageAiAction = async (stageId: string, actionType: AiActionType) => {
    if (isReadOnly) return;
    const stage = journey.stages.find(s => s.id === stageId);
    if (!stage) return;

    // Persist/Retrieve logic for Insight
    if (actionType === 'insight' && stage.insight) {
        setActiveModal('AI_ACTION');
        setAiActionState({
            target: stage,
            targetType: 'stage',
            actionType,
            isLoading: false,
            result: stage.insight,
            parentStage: undefined,
        });
        return;
    }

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
      
      // Save insight persistence
      if (result) {
          setJourney(prev => ({
              ...prev,
              stages: prev.stages.map(s => s.id === stageId ? { ...s, insight: result } : s)
          }));
      }

    } else if (actionType === 'enhance') {
      result = await enhanceStageInfo(stage, journey);
    } else if (actionType === 'compare') {
      result = await compareStageData(stage, journey);
    }

    setAiActionState(prev => ({ ...prev, isLoading: false, result }));
  };
  
  const handleRegenerateAiAction = async () => {
      const { target, targetType, parentStage, actionType } = aiActionState;
      if (!target || !targetType || actionType !== 'insight') return;

      setAiActionState(prev => ({ ...prev, isLoading: true }));
      let result: any = null;

      if (targetType === 'card' && parentStage) {
          result = await getCardInsight(target as CardData, parentStage);
          if (result) {
              setJourney(prev => ({
                  ...prev,
                  cards: {
                      ...prev.cards,
                      [target.id]: { ...prev.cards[target.id], insight: result }
                  }
              }));
          }
      } else if (targetType === 'stage') {
          const stage = target as StageData;
          const cards = stage.cardIds.map(id => journey.cards[id]);
          result = await getStageInsight(stage, cards);
          if (result) {
              setJourney(prev => ({
                  ...prev,
                  stages: prev.stages.map(s => s.id === stage.id ? { ...s, insight: result } : s)
              }));
          }
      }

      setAiActionState(prev => ({ ...prev, isLoading: false, result }));
  };

  const handleSaveInsight = (newInsightText: string) => {
    const { target, targetType } = aiActionState;
    if (!target || !targetType || aiActionState.actionType !== 'insight') return;

    if (targetType === 'card') {
      setJourney(prev => ({
        ...prev,
        cards: {
          ...prev.cards,
          [target.id]: { ...prev.cards[target.id], insight: newInsightText }
        }
      }));
    } else if (targetType === 'stage') {
      setJourney(prev => ({
        ...prev,
        stages: prev.stages.map(s => s.id === target.id ? { ...s, insight: newInsightText } : s)
      }));
    }

    // Update the local modal state so it reflects the change immediately
    setAiActionState(prev => ({ ...prev, result: newInsightText }));
    showNotification('Insight atualizado com sucesso!');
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

  const handleGeneratePdfReport = async () => {
    setIsGeneratingReport(true);
    handleCloseModal();

    try {
        // Create a timeout promise
        const timeout = new Promise<null>((_, reject) => {
            setTimeout(() => reject(new Error("Timeout")), 180000); // 180s timeout
        });

        // Race the generation against the timeout
        const reportData = await Promise.race([
            generateJourneyReport(journey),
            timeout
        ]);

        if (!reportData) {
            throw new Error("Falha ao gerar dados");
        }

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        let y = margin;
        
        const checkPageBreak = (spaceNeeded: number) => {
            if (y + spaceNeeded > pageHeight - margin) {
                doc.addPage();
                y = margin;
            }
        };

        // 1. Header
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.text(reportData.header.title || journey.title, margin, y);
        y += 12;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
        const splitDescription = doc.splitTextToSize(reportData.header.description || '', pageWidth - (margin * 2));
        doc.text(splitDescription, margin, y);
        y += (splitDescription.length * 6) + 15;

        // 2. Stages
        if (reportData.stages) {
            reportData.stages.forEach((stage: any) => {
                checkPageBreak(40);

                // Stage Title
                doc.setFont("helvetica", "bold");
                doc.setFontSize(16);
                doc.setTextColor(74, 144, 226); // Blue color for stage
                doc.text(stage.name, margin, y);
                y += 8;

                // Stage Interpretation
                doc.setFont("helvetica", "italic");
                doc.setFontSize(11);
                doc.setTextColor(80, 80, 80);
                const splitStageInterp = doc.splitTextToSize(stage.interpretation || '', pageWidth - (margin * 2));
                doc.text(splitStageInterp, margin, y);
                y += (splitStageInterp.length * 6) + 10;
                
                // Actions
                if (stage.actions) {
                    stage.actions.forEach((action: any) => {
                        checkPageBreak(50);
                        
                        // Action Box Background (simulated with line)
                        doc.setDrawColor(220, 220, 220);
                        doc.line(margin, y - 2, pageWidth - margin, y - 2);
                        y += 5;

                        // Action Name
                        doc.setFont("helvetica", "bold");
                        doc.setFontSize(12);
                        doc.setTextColor(0, 0, 0);
                        doc.text(`• ${action.name}`, margin + 5, y);
                        y += 6;

                        // Action Description
                        doc.setFont("helvetica", "normal");
                        doc.setFontSize(10);
                        const splitActionDesc = doc.splitTextToSize(action.description || '', pageWidth - (margin * 2) - 10);
                        doc.text(splitActionDesc, margin + 5, y);
                        y += (splitActionDesc.length * 5) + 4;

                        // Insight
                        if (action.insight) {
                            doc.setFont("helvetica", "italic");
                            doc.setTextColor(100, 100, 100); // Grey for insight
                            doc.setFontSize(9);
                            const insightText = `Insight: ${action.insight}`;
                            const splitInsight = doc.splitTextToSize(insightText, pageWidth - (margin * 2) - 10);
                            doc.text(splitInsight, margin + 5, y);
                            y += (splitInsight.length * 5) + 4;
                        }
                        
                        y += 4; // Spacing between actions
                    });
                }
                y += 10; // Spacing between stages
            });
        }

        doc.save(`${journey.title.replace(/\s+/g, '_')}_Relatorio_AI.pdf`);
        showNotification('Relatório PDF gerado com sucesso!');

    } catch (error) {
        console.error("Erro na geração do relatório:", error);
        alert("Ocorreu um erro ao gerar o relatório ou o tempo limite foi excedido. Tente novamente.");
    } finally {
        setIsGeneratingReport(false);
    }
  };

  const handleExport = (format: string) => {
    if (format === 'png') {
      setShowBlueprint(true);
      handleCloseModal();
    } else if (format === 'pdf') {
        handleGeneratePdfReport();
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

  // Render Logic
  if (currentView === 'landing') {
      return (
        <>
          <LandingPage 
            onLoginClick={() => setIsLoginModalOpen(true)} 
            onSignupClick={() => setIsSignupModalOpen(true)} 
          />
          <LoginModal 
            isOpen={isLoginModalOpen} 
            onClose={() => setIsLoginModalOpen(false)}
            onLogin={handleLogin}
          />
          <SignupModal
            isOpen={isSignupModalOpen}
            onClose={() => setIsSignupModalOpen(false)}
            onSignup={handleSignup}
            onSwitchToLogin={() => {
                setIsSignupModalOpen(false);
                setIsLoginModalOpen(true);
            }}
          />
        </>
      );
  }
  
  return (
    <>
      {currentView === 'home' ? (
        <Home 
            projects={currentUserProjects}
            onSelectProject={handleSelectProject} 
            onCreateProject={handleCreateProject}
            onDeleteProject={handleRequestDeleteProject}
            onShareProject={handleOpenShareModal}
            onRestoreProject={handleRestoreProject}
            onEmptyTrash={handleRequestEmptyTrash}
            onLogout={handleLogout}
            user={currentUser}
        />
      ) : (
        <div className="flex flex-col h-screen font-sans text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900 relative overflow-hidden">
            {/* Infinite Canvas Dot Pattern Background */}
             <div className="absolute inset-0 z-0 pointer-events-none opacity-40 dark:opacity-20" 
                style={{
                    backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
                    backgroundSize: '24px 24px'
                }}>
            </div>

            <div className="relative z-10 flex flex-col h-full">
                <Header
                    journeyTitle={journey.title}
                    onUpdateTitle={handleUpdateJourneyTitle}
                    onOpenModal={handleOpenModal}
                    onBackToHome={handleBackToHome}
                    onShare={() => handleOpenShareModal(journey.id)}
                    isReadOnly={isReadOnly}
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
                    isReadOnly={isReadOnly}
                    />
                </main>
            </div>
        </div>
      )}

      {isGeneratingReport && <LoadingOverlay message="Gerando relatório de Design..." />}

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
            onRegenerate={handleRegenerateAiAction}
            onSaveInsight={handleSaveInsight}
        />
      )}
      {activeModal === 'SHARE_PROJECT' && sharingProjectId && (
          <ShareModal
            isOpen={true}
            onClose={handleCloseModal}
            projectTitle={projects.find(p => p.id === sharingProjectId)?.title || 'Projeto'}
            currentConfig={projects.find(p => p.id === sharingProjectId)?.shareConfig}
            onSave={handleSaveShareConfig}
            currentUser={currentUser}
          />
      )}
      
      {showBlueprint && <BlueprintView journey={journey} onClose={() => setShowBlueprint(false)} />}
    </>
  );
};

export default App;