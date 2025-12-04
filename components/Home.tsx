
import React, { useState, useRef, useEffect } from 'react';
import { ProjectSummary, User } from '../types';

interface HomeProps {
  projects: ProjectSummary[];
  onSelectProject: (projectId: string) => void;
  onCreateProject: () => void;
  onDeleteProject: (projectId: string) => void;
  onShareProject: (projectId: string) => void;
  onRestoreProject: (projectId: string) => void;
  onEmptyTrash: () => void;
  onLogout: () => void;
  user: User | null;
}

// Icons
const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const FolderIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>;
const FileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const MoreVerticalIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>;
const SharedStatusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
const RestoreIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M9 12l2 2 4-4"></path></svg>;
const LogOutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
const SettingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
const MoonIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>;
const SunIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>;
const MonitorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>;
const DefaultAvatar = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;

type Theme = 'light' | 'dark' | 'system';

const UserMenu: React.FC<{ onLogout: () => void; user: User | null }> = ({ onLogout, user }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [theme, setTheme] = useState<Theme>(() => {
        return (localStorage.getItem('theme') as Theme) || 'system';
    });
    const menuRef = useRef<HTMLDivElement>(null);

    const userName = user ? `${user.firstName} ${user.lastName}` : 'Usuário';
    const userEmail = user?.email || 'email@exemplo.com';

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');

        if (theme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            root.classList.add(systemTheme);
        } else {
            root.classList.add(theme);
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    return (
        <div className="relative" ref={menuRef}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900"
            >
                <div className="w-6 h-6">
                    <DefaultAvatar />
                </div>
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden ring-1 ring-black ring-opacity-5 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                    {/* Header */}
                    <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3 bg-gray-50 dark:bg-gray-800/50">
                         <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center shrink-0 border border-gray-200 dark:border-gray-600">
                             <div className="w-6 h-6">
                                <DefaultAvatar />
                             </div>
                         </div>
                         <div className="min-w-0">
                             <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{userName}</p>
                             <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{userEmail}</p>
                         </div>
                    </div>

                    {/* Theme Selector */}
                    <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase px-2 mb-2">Tema</p>
                        <div className="flex bg-gray-100 dark:bg-gray-900 p-1 rounded-lg">
                            <button 
                                onClick={() => setTheme('light')}
                                className={`flex-1 flex items-center justify-center py-1.5 rounded-md text-xs font-medium transition-all ${theme === 'light' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                                title="Claro"
                            >
                                <SunIcon />
                            </button>
                            <button 
                                onClick={() => setTheme('dark')}
                                className={`flex-1 flex items-center justify-center py-1.5 rounded-md text-xs font-medium transition-all ${theme === 'dark' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                                title="Escuro"
                            >
                                <MoonIcon />
                            </button>
                            <button 
                                onClick={() => setTheme('system')}
                                className={`flex-1 flex items-center justify-center py-1.5 rounded-md text-xs font-medium transition-all ${theme === 'system' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                                title="Sistema"
                            >
                                <MonitorIcon />
                            </button>
                        </div>
                    </div>

                    {/* Menu Items */}
                    <div className="p-2">
                        <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                            <SettingsIcon />
                            Configurações de conta
                        </button>
                         <button 
                            onClick={onLogout}
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors mt-1"
                        >
                            <LogOutIcon />
                            Sair
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const ProjectCard: React.FC<{ project: ProjectSummary; onSelect: () => void; onDelete: () => void; onShare: () => void }> = ({ project, onSelect, onDelete, onShare }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Logic to determine if project is shared
    const isShared = project.shareConfig && (project.shareConfig.accessLevel === 'public' || (project.shareConfig.invitedEmails && project.shareConfig.invitedEmails.length > 0));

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
        e.stopPropagation();
        setIsMenuOpen(!isMenuOpen);
    };

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsMenuOpen(false);
        onDelete();
    };

    const handleShareClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsMenuOpen(false);
        onShare();
    }

    return (
        <div 
            onClick={onSelect}
            className="group cursor-pointer flex flex-col"
        >
            {/* Thumbnail Card */}
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 group-hover:border-blue-500/50 transition-all shadow-sm relative mb-3">
                {/* Gradient Placeholder for visual preview */}
                <div className={`w-full h-full bg-gradient-to-br ${project.thumbnailGradient} opacity-30 group-hover:opacity-40 transition-opacity`} />
                
                {/* Mini "UI" elements simulation */}
                <div className="absolute top-4 left-4 right-4 space-y-2 opacity-50">
                    <div className="h-2 w-1/3 bg-white/40 rounded-full"></div>
                    <div className="flex gap-2">
                        <div className="h-16 w-16 bg-white/20 rounded-md"></div>
                        <div className="h-16 w-16 bg-white/20 rounded-md"></div>
                    </div>
                </div>

                {/* Shared Indicator */}
                {isShared && (
                    <div className="absolute bottom-2 right-2 bg-white/90 dark:bg-gray-900/80 p-1.5 rounded-full text-blue-500 dark:text-blue-400 shadow-sm" title="Compartilhado">
                        <SharedStatusIcon />
                    </div>
                )}
            </div>

            {/* Project Info */}
            <div className="flex justify-between items-start relative">
                <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate pr-2">
                        {project.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{project.lastEdited}</p>
                </div>
                <div className="relative" ref={menuRef}>
                     <button 
                        onClick={handleMenuClick}
                        className="text-gray-400 hover:text-gray-800 dark:text-gray-500 dark:hover:text-white opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    >
                        <MoreVerticalIcon />
                    </button>
                    {isMenuOpen && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-xl z-20">
                            <button 
                                onClick={handleShareClick}
                                className="w-full text-left px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white rounded-t-md"
                            >
                                Compartilhar
                            </button>
                            <button 
                                onClick={handleDeleteClick}
                                className="w-full text-left px-4 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-red-700 dark:hover:text-red-300 rounded-b-md"
                            >
                                Excluir
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const TrashRow: React.FC<{ project: ProjectSummary; onRestore: () => void }> = ({ project, onRestore }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition-colors">
        <div className="flex items-center gap-4 flex-1">
             <div className={`w-10 h-10 rounded bg-gradient-to-br ${project.thumbnailGradient} opacity-50`} />
             <div>
                 <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200">{project.title}</h3>
                 <p className="text-xs text-gray-500 dark:text-gray-400">Excluído em {project.deletedAt}</p>
             </div>
        </div>
        <div className="flex items-center gap-8 mr-4">
             <div className="text-xs text-gray-400 dark:text-gray-500">
                <span className="block text-gray-500 dark:text-gray-400 uppercase text-[10px] font-bold">Responsável</span>
                {project.deletedBy}
             </div>
             <button 
                onClick={onRestore}
                className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-all"
                title="Restaurar Arquivo"
            >
                <RestoreIcon />
             </button>
        </div>
    </div>
);

const Home: React.FC<HomeProps> = ({ projects, onSelectProject, onCreateProject, onDeleteProject, onShareProject, onRestoreProject, onEmptyTrash, onLogout, user }) => {
  const [activeNav, setActiveNav] = useState('Recentes');
  const [activeTab, setActiveTab] = useState('Visualizados Recentemente');

  const navItems = [
    { name: 'Recentes', icon: <ClockIcon /> },
    { name: 'Projetos', icon: <FolderIcon /> },
    { name: 'Lixeira', icon: <TrashIcon /> },
  ];
  
  // Filter logic
  const activeProjects = projects.filter(p => !p.isDeleted);
  const deletedProjects = projects.filter(p => p.isDeleted);

  const filteredProjects = activeTab === 'Visualizados Recentemente' 
    ? activeProjects
    : activeTab === 'Compartilhados' 
      ? activeProjects.filter(p => p.shareConfig && (p.shareConfig.accessLevel === 'public' || (p.shareConfig.invitedEmails && p.shareConfig.invitedEmails.length > 0))) 
      : activeProjects; // Todos os Arquivos

  const isTrashView = activeNav === 'Lixeira';

  return (
    <div className="flex h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-50 dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 flex flex-col flex-shrink-0 transition-colors duration-200">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
           <h1 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2">
             <span className="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center text-xs text-white">S</span>
             Symbio
           </h1>
           <div className="relative">
             <span className="absolute left-3 top-2.5">
               <SearchIcon />
             </span>
             <input 
               type="text" 
               placeholder="Pesquisar..." 
               className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-sm rounded-md py-2 pl-9 pr-3 text-gray-700 dark:text-gray-300 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
             />
           </div>
        </div>

        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveNav(item.name)}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeNav === item.name 
                  ? 'bg-blue-50 dark:bg-blue-900/10 text-blue-600 dark:text-blue-400' 
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              {item.icon}
              {item.name}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white dark:bg-gray-900 transition-colors duration-200">
        {/* Header */}
        <header className="flex items-center justify-between px-8 py-6 border-b border-gray-200 dark:border-gray-800">
          {!isTrashView ? (
              <div className="flex space-x-6">
                {['Visualizados Recentemente', 'Compartilhados', 'Todos os Arquivos'].map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab 
                        ? 'border-blue-500 text-gray-900 dark:text-white' 
                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                >
                    {tab}
                </button>
                ))}
            </div>
          ) : (
              <div className="flex flex-col">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Lixeira</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Arquivos excluídos recentemente.</p>
              </div>
          )}
          
          <div className="flex items-center gap-4">
              {!isTrashView ? (
                 <button 
                    onClick={onCreateProject}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
                >
                    <PlusIcon />
                    Novo Projeto
                </button>
              ) : (
                 <button 
                    onClick={onEmptyTrash}
                    disabled={deletedProjects.length === 0}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <TrashIcon />
                    Esvaziar Lixeira
                </button>
              )}
              
              <div className="h-6 w-px bg-gray-200 dark:bg-gray-800 mx-1"></div>
              
              {/* User Avatar Dropdown */}
              <UserMenu onLogout={onLogout} user={user} />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
            {!isTrashView ? (
                 filteredProjects.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
                        <FileIcon />
                        <p className="mt-2 text-sm">Nenhum projeto encontrado nesta visualização.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {filteredProjects.map((project) => (
                        <ProjectCard 
                            key={project.id} 
                            project={project} 
                            onSelect={() => onSelectProject(project.id)}
                            onDelete={() => onDeleteProject(project.id)}
                            onShare={() => onShareProject(project.id)}
                        />
                        ))}
                    </div>
                )
            ) : (
                <div className="space-y-4">
                    {deletedProjects.length === 0 ? (
                         <div className="flex flex-col items-center justify-center h-64 text-gray-400 dark:text-gray-500">
                            <TrashIcon />
                            <p className="mt-2 text-sm">A lixeira está vazia.</p>
                        </div>
                    ) : (
                        deletedProjects.map(project => (
                            <TrashRow key={project.id} project={project} onRestore={() => onRestoreProject(project.id)} />
                        ))
                    )}
                </div>
            )}
        </div>
      </main>
    </div>
  );
};

export default Home;
