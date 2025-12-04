

import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { ShareConfig, User, InvitedUser } from '../../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectTitle: string;
  currentConfig?: ShareConfig;
  onSave: (config: ShareConfig) => void;
  currentUser: User | null;
}

// Icons
const LinkIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>;
const LockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
const GlobeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>;
const ChevronRight = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>;
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, projectTitle, currentConfig, onSave, currentUser }) => {
  const [view, setView] = useState<'main' | 'settings'>('main');
  const [email, setEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'viewer' | 'editor'>('viewer');
  
  // State for config
  const [accessLevel, setAccessLevel] = useState<'restricted' | 'public'>('restricted');
  const [permission, setPermission] = useState<'viewer' | 'editor'>('viewer');
  const [passwordProtected, setPasswordProtected] = useState(false);
  const [password, setPassword] = useState('');
  const [invitedEmails, setInvitedEmails] = useState<InvitedUser[]>([]);

  // Initialize state from currentConfig
  useEffect(() => {
    if (isOpen) {
      setView('main');
      if (currentConfig) {
        setAccessLevel(currentConfig.accessLevel);
        setPermission(currentConfig.permission);
        setPasswordProtected(currentConfig.passwordProtected);
        setPassword(currentConfig.password || '');
        setInvitedEmails(currentConfig.invitedEmails || []);
      } else {
        // Defaults
        setAccessLevel('restricted');
        setPermission('viewer');
        setPasswordProtected(false);
        setPassword('');
        setInvitedEmails([]);
      }
    }
  }, [isOpen, currentConfig]);

  const handleInvite = () => {
    if (email.trim()) {
      const newUser: InvitedUser = { email: email.trim(), role: inviteRole };
      const updatedInvitedEmails = [...invitedEmails, newUser];
      
      // 1. Update local state immediately
      setInvitedEmails(updatedInvitedEmails);
      
      // 2. Prepare full config object to save immediately
      const newConfig: ShareConfig = {
        accessLevel, // use current state
        permission, // use current state
        passwordProtected, // use current state
        password: passwordProtected ? password : undefined, // use current state
        invitedEmails: updatedInvitedEmails
      };

      // 3. Persist immediately via parent handler
      onSave(newConfig);
      
      // 4. Simulate Email Sending with explicit feedback
      const link = `https://symbio.app/project/${projectTitle.replace(/\s+/g, '-').toLowerCase()}`;
      alert(
        `✉️ E-MAIL ENVIADO COM SUCESSO (SIMULAÇÃO)\n\n` +
        `Para: ${email}\n` +
        `Assunto: Convite para colaborar em "${projectTitle}"\n\n` +
        `---\n` +
        `Olá,\n\n` +
        `Você foi convidado para acessar o projeto "${projectTitle}" no Symbio.\n` +
        `Nível de acesso: ${inviteRole === 'editor' ? 'Editor' : 'Visualizador'}\n\n` +
        `Acesse pelo link:\n${link}\n` +
        `---\n`
      );
      
      setEmail('');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://symbio.app/project/${projectTitle.replace(/\s+/g, '-').toLowerCase()}`);
    // Ideally show a toast here
  };

  const handleSaveSettings = () => {
    const newConfig: ShareConfig = {
      accessLevel,
      permission,
      passwordProtected,
      password: passwordProtected ? password : undefined,
      invitedEmails
    };
    onSave(newConfig);
    setView('main'); 
  };

  const userInitials = currentUser ? (currentUser.firstName[0] + (currentUser.lastName[0] || '')).toUpperCase() : 'EU';
  const ownerName = currentUser ? `${currentUser.firstName} ${currentUser.lastName} (Você)` : 'Você (Proprietário)';
  const ownerEmail = currentUser ? currentUser.email : '';

  const renderMainView = () => (
    <div className="space-y-6">
      {/* Invite Section */}
      <div>
        <div className="flex gap-2">
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Adicionar e-mails" 
            className="flex-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select 
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as 'viewer' | 'editor')}
            className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
              <option value="viewer">Visualizar</option>
              <option value="editor">Editar</option>
          </select>
          <button 
            onClick={handleInvite}
            disabled={!email.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Convidar
          </button>
        </div>
      </div>

      {/* Access List */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Pessoas com acesso</h3>
        
        {/* Owner */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300">
               <span className="font-bold text-xs">{userInitials}</span>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{ownerName}</div>
              <div className="text-xs text-gray-500">{ownerEmail}</div>
            </div>
          </div>
          <span className="text-xs text-gray-500 italic">Owner</span>
        </div>

        {/* Invited People */}
        {invitedEmails.map((invited, idx) => (
             <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500">
                        <UserIcon />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{invited.email}</div>
                    </div>
                </div>
                <span className="text-xs text-gray-500">{invited.role === 'editor' ? 'Editor' : 'Leitor'}</span>
             </div>
        ))}

        {/* Access Config Item */}
        <div 
          onClick={() => setView('settings')}
          className="flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 p-2 -mx-2 rounded-md transition-colors"
        >
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300">
               {accessLevel === 'public' ? <GlobeIcon /> : <LockIcon />}
             </div>
             <div>
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {accessLevel === 'public' ? 'Qualquer pessoa com o link' : 'Acesso Restrito'}
                </div>
                <div className="text-xs text-gray-500">
                    {accessLevel === 'public' 
                        ? `Qualquer pessoa na internet pode ${permission === 'editor' ? 'editar' : 'visualizar'}` 
                        : 'Somente pessoas adicionadas podem abrir este link'}
                </div>
             </div>
           </div>
           <ChevronRight />
        </div>
      </div>
    </div>
  );

  const renderSettingsView = () => (
    <div className="space-y-6">
      {/* Access Level */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Acesso Geral</label>
        
        <div 
            onClick={() => setAccessLevel('restricted')}
            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${accessLevel === 'restricted' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700'}`}
        >
            <div className={`mt-0.5 ${accessLevel === 'restricted' ? 'text-blue-600' : 'text-gray-400'}`}><LockIcon/></div>
            <div>
                <div className={`text-sm font-medium ${accessLevel === 'restricted' ? 'text-blue-800 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'}`}>Restrito</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Somente pessoas convidadas podem acessar.</div>
            </div>
            <div className="ml-auto">
                <input type="radio" checked={accessLevel === 'restricted'} onChange={() => setAccessLevel('restricted')} className="text-blue-600" />
            </div>
        </div>

        <div 
            onClick={() => setAccessLevel('public')}
            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${accessLevel === 'public' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700'}`}
        >
            <div className={`mt-0.5 ${accessLevel === 'public' ? 'text-blue-600' : 'text-gray-400'}`}><GlobeIcon/></div>
            <div>
                <div className={`text-sm font-medium ${accessLevel === 'public' ? 'text-blue-800 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'}`}>Qualquer pessoa com o link</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Qualquer pessoa na internet com este link pode ver.</div>
            </div>
             <div className="ml-auto">
                <input type="radio" checked={accessLevel === 'public'} onChange={() => setAccessLevel('public')} className="text-blue-600" />
            </div>
        </div>
      </div>

      {/* Permissions (Only if public usually, but kept generally here for simplicity) */}
      <div className="space-y-3">
          <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Permissões Padrão</label>
          <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="permission" checked={permission === 'viewer'} onChange={() => setPermission('viewer')} className="text-blue-600 focus:ring-blue-500" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Leitor (Visualizar)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="permission" checked={permission === 'editor'} onChange={() => setPermission('editor')} className="text-blue-600 focus:ring-blue-500" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Editor (Editar)</span>
              </label>
          </div>
      </div>

      {/* Security */}
      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-start gap-2">
              <div className="flex h-5 items-center">
                <input
                    id="password-protected"
                    type="checkbox"
                    checked={passwordProtected}
                    onChange={(e) => setPasswordProtected(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 bg-transparent"
                />
              </div>
              <div className="ml-2 w-full">
                  <label htmlFor="password-protected" className="text-sm font-medium text-gray-900 dark:text-gray-100 cursor-pointer">Proteger com senha</label>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Exige uma senha para acessar o link compartilhado.</p>
                  
                  {passwordProtected && (
                      <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Digite a senha..."
                        className="mt-2 w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                  )}
              </div>
          </div>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={view === 'main' ? `Compartilhar "${projectTitle}"` : "Configurações de Acesso"}
      size="lg"
      footer={
          view === 'main' ? (
            <div className="flex justify-between w-full">
                <button 
                    onClick={handleCopyLink}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md border border-transparent transition-colors"
                >
                    <LinkIcon />
                    Copiar link
                </button>
                <button 
                    onClick={onClose} 
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                >
                    Concluído
                </button>
            </div>
          ) : (
            <div className="flex justify-end w-full gap-3">
                 <button 
                    onClick={() => setView('main')} 
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                >
                    Cancelar
                </button>
                <button 
                    onClick={handleSaveSettings} 
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                >
                    Salvar
                </button>
            </div>
          )
      }
    >
      {view === 'main' ? renderMainView() : renderSettingsView()}
    </Modal>
  );
};

export default ShareModal;
