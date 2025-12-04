
import React from 'react';

interface LandingPageProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

// Icons for the landing page content
const ZapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-500"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
const SparklesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-500"><path d="m12 3-1.9 1.9a2.5 2.5 0 0 0 0 3.54l6.1 6.1a2.5 2.5 0 0 0 3.54 0L21 12Z"/><path d="M5.1 16.9a2.5 2.5 0 0 0 0 3.54l1.9 1.9"/><path d="M3 21 21 3"/></svg>;
const LayoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><polyline points="20 6 9 17 4 12"></polyline></svg>;
const XIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick, onSignupClick }) => {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 relative overflow-hidden">
      {/* Background Dot Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40 fixed" 
           style={{
             backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
             backgroundSize: '24px 24px'
           }}>
      </div>

      {/* --- HEADER (UNCHANGED) --- */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">S</div>
            <span className="font-bold text-xl tracking-tight">Symbio</span>
          </div>

          {/* Nav Buttons */}
          <div className="flex items-center gap-4">
            <button 
                onClick={onLoginClick}
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors px-2"
            >
              Entrar
            </button>
            <button 
                onClick={onSignupClick}
                className="bg-gray-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition-transform transform hover:scale-105 shadow-sm"
            >
              Crie sua conta gratuita
            </button>
          </div>
        </div>
      </header>

      {/* --- HERO SECTION --- */}
      <section className="relative z-10 pt-32 pb-20 px-6 max-w-7xl mx-auto text-center">
        <div className="max-w-4xl mx-auto mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-semibold tracking-wide">
            ✨ Nova Geração de Mapeamento de Jornadas
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-6 leading-[1.1]">
            Do brainstorming à inovação com o <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Symbio</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            A plataforma visual inteligente que une Service Design e IA. Mapeie jornadas complexas, descubra insights automáticos e colabore em tempo real.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
                onClick={onSignupClick}
                className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-xl hover:bg-blue-700 shadow-xl shadow-blue-500/20 transition-all hover:-translate-y-1"
            >
              Comece Agora Grátis
            </button>
            <button className="w-full sm:w-auto px-8 py-4 bg-white text-gray-700 border border-gray-300 text-lg font-semibold rounded-xl hover:bg-gray-50 transition-colors">
              Ver Demonstração
            </button>
          </div>
        </div>

        {/* Visual Mockup Area */}
        <div className="mt-16 relative mx-auto w-full max-w-6xl">
            {/* Background Gradient Blob */}
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-20 blur-2xl"></div>
            
            <div className="aspect-[16/9] bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200 relative group z-10">
                {/* Fake Browser Bar */}
                <div className="h-10 bg-gray-50 border-b border-gray-200 flex items-center px-4 gap-2">
                    <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                        <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                        <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                    </div>
                    <div className="ml-4 h-5 w-64 bg-gray-200 rounded-md opacity-50"></div>
                </div>

                {/* Simulated App Interface */}
                <div className="p-0 h-full bg-gray-50 relative overflow-hidden">
                    {/* Sidebar */}
                    <div className="absolute left-0 top-0 bottom-0 w-16 bg-white border-r border-gray-200 z-20"></div>
                    
                    {/* Infinite Canvas Content Simulation */}
                    <div className="absolute inset-0 pl-16 pt-8 overflow-hidden bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px]">
                        <div className="absolute top-20 left-32 w-64 h-40 bg-white rounded-xl shadow-md border border-gray-200 p-4 transform rotate-1">
                            <div className="h-4 w-1/2 bg-blue-100 rounded mb-2"></div>
                            <div className="h-2 w-full bg-gray-100 rounded mb-1"></div>
                            <div className="h-2 w-3/4 bg-gray-100 rounded"></div>
                            <div className="mt-4 flex gap-2">
                                <div className="h-6 w-16 bg-orange-100 rounded-full"></div>
                                <div className="h-6 w-16 bg-blue-100 rounded-full"></div>
                            </div>
                        </div>
                        <div className="absolute top-24 left-[420px] w-64 h-40 bg-white rounded-xl shadow-md border border-gray-200 p-4 transform -rotate-1">
                             <div className="h-4 w-1/2 bg-purple-100 rounded mb-2"></div>
                             <div className="h-2 w-full bg-gray-100 rounded mb-1"></div>
                        </div>
                        {/* Connector Line */}
                         <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
                            <path d="M 390 140 C 400 140, 410 140, 420 140" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                        </svg>

                         {/* Floating AI Notification */}
                        <div className="absolute top-10 right-10 bg-white p-3 rounded-lg shadow-xl border border-blue-100 flex items-center gap-3 animate-bounce duration-[3000ms]">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white flex items-center justify-center">
                                <SparklesIcon />
                            </div>
                            <div className="text-sm font-medium text-gray-800">
                                Insight: Otimize a etapa de Onboarding!
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* --- COMMERCIAL SECTION: VALUE PROPS --- */}
      <section className="py-24 bg-white border-t border-gray-100 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Por que as melhores equipes escolhem o Symbio?</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Deixe para trás as planilhas e quadros brancos estáticos. O Symbio oferece inteligência e estrutura para escalar seu design.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Card 1 */}
                <div className="p-8 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-200 hover:shadow-xl transition-all duration-300 group">
                    <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <SparklesIcon />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Inteligência Artificial Nativa</h3>
                    <p className="text-gray-600 leading-relaxed">
                        Não apenas desenhe. Use a IA para gerar insights, sugerir etapas faltantes e analisar sentimentos automaticamente.
                    </p>
                </div>

                {/* Card 2 */}
                <div className="p-8 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-200 hover:shadow-xl transition-all duration-300 group">
                    <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <UsersIcon />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Colaboração em Tempo Real</h3>
                    <p className="text-gray-600 leading-relaxed">
                        Trabalhe com seu time, stakeholders e clientes no mesmo quadro. Comentários, edições e visualização sincronizada.
                    </p>
                </div>

                {/* Card 3 */}
                <div className="p-8 rounded-2xl bg-gray-50 hover:bg-white border border-transparent hover:border-gray-200 hover:shadow-xl transition-all duration-300 group">
                    <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        <LayoutIcon />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Service Blueprints Profissionais</h3>
                    <p className="text-gray-600 leading-relaxed">
                        Exporte relatórios PDF automáticos e layouts prontos para apresentação com um único clique.
                    </p>
                </div>
            </div>
        </div>
      </section>

      {/* --- COMPARISON TABLE --- */}
      <section className="py-24 bg-gray-50 relative z-10">
        <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Mais do que apenas quadros brancos</h2>
                <p className="text-gray-600">Veja como o Symbio se compara com ferramentas genéricas.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="grid grid-cols-5 bg-gray-50/50 border-b border-gray-200 p-4 font-semibold text-gray-700 text-sm">
                    <div className="col-span-2 pl-4">Funcionalidade</div>
                    <div className="text-center text-blue-600">Symbio</div>
                    <div className="text-center text-gray-400">Miro</div>
                    <div className="text-center text-gray-400">Trello</div>
                </div>

                {/* Row 1 */}
                <div className="grid grid-cols-5 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors items-center">
                    <div className="col-span-2 pl-4 font-medium text-gray-800">Insights de IA Contextual</div>
                    <div className="text-center flex justify-center bg-blue-50/50 py-2 rounded-lg"><CheckIcon /></div>
                    <div className="text-center flex justify-center"><XIcon /></div>
                    <div className="text-center flex justify-center"><XIcon /></div>
                </div>

                {/* Row 2 */}
                <div className="grid grid-cols-5 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors items-center">
                    <div className="col-span-2 pl-4 font-medium text-gray-800">Estrutura de Service Blueprint</div>
                    <div className="text-center flex justify-center bg-blue-50/50 py-2 rounded-lg"><CheckIcon /></div>
                    <div className="text-center flex justify-center"><span className="text-xs text-gray-400">Manual</span></div>
                    <div className="text-center flex justify-center"><XIcon /></div>
                </div>

                {/* Row 3 */}
                <div className="grid grid-cols-5 p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors items-center">
                    <div className="col-span-2 pl-4 font-medium text-gray-800">Relatórios PDF Automáticos</div>
                    <div className="text-center flex justify-center bg-blue-50/50 py-2 rounded-lg"><CheckIcon /></div>
                    <div className="text-center flex justify-center"><XIcon /></div>
                    <div className="text-center flex justify-center"><XIcon /></div>
                </div>

                 {/* Row 4 */}
                 <div className="grid grid-cols-5 p-4 hover:bg-gray-50 transition-colors items-center">
                    <div className="col-span-2 pl-4 font-medium text-gray-800">Análise de Sentimento</div>
                    <div className="text-center flex justify-center bg-blue-50/50 py-2 rounded-lg"><CheckIcon /></div>
                    <div className="text-center flex justify-center"><XIcon /></div>
                    <div className="text-center flex justify-center"><XIcon /></div>
                </div>
            </div>
        </div>
      </section>

      {/* --- FEATURES / STEPS SECTION --- */}
      <section className="py-24 bg-white relative z-10">
          <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-24">
                  <div className="order-2 md:order-1">
                      <div className="aspect-[4/3] bg-gray-100 rounded-2xl border border-gray-200 relative overflow-hidden shadow-lg group">
                          <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white"></div>
                          {/* Abstract UI representation */}
                          <div className="absolute top-8 left-8 right-8 bottom-0 bg-white shadow-xl rounded-t-xl border border-gray-200 p-6">
                                <div className="flex gap-4 mb-6">
                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                        <ZapIcon />
                                    </div>
                                    <div>
                                        <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
                                        <div className="h-3 w-24 bg-gray-100 rounded"></div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="h-3 w-full bg-gray-100 rounded"></div>
                                    <div className="h-3 w-full bg-gray-100 rounded"></div>
                                    <div className="h-3 w-2/3 bg-gray-100 rounded"></div>
                                </div>
                          </div>
                      </div>
                  </div>
                  <div className="order-1 md:order-2">
                      <div className="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-sm font-semibold mb-4">
                          Passo 1
                      </div>
                      <h3 className="text-3xl font-bold text-gray-900 mb-4">Comece com um rascunho ou importe dados</h3>
                      <p className="text-lg text-gray-600 leading-relaxed">
                          Não comece do zero. Use nossos templates de Service Design ou deixe a IA sugerir a estrutura inicial baseada no seu setor e tipo de usuário.
                      </p>
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                  <div>
                      <div className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold mb-4">
                          Passo 2
                      </div>
                      <h3 className="text-3xl font-bold text-gray-900 mb-4">Enriqueça com detalhes e análise</h3>
                      <p className="text-lg text-gray-600 leading-relaxed">
                          Adicione atores, pontos de contato e mídias. O Symbio analisa automaticamente a consistência da jornada e sugere melhorias para reduzir a fricção do usuário.
                      </p>
                  </div>
                  <div>
                      <div className="aspect-[4/3] bg-gray-100 rounded-2xl border border-gray-200 relative overflow-hidden shadow-lg">
                           <div className="absolute inset-0 bg-gradient-to-tl from-gray-50 to-white"></div>
                           {/* Abstract UI representation */}
                           <div className="absolute inset-0 flex items-center justify-center">
                               <div className="w-64 p-4 bg-white rounded-xl shadow-xl border border-gray-100 transform rotate-2">
                                   <div className="flex justify-between items-center mb-4">
                                       <div className="font-bold text-gray-800">Análise de Etapa</div>
                                       <div className="text-green-500 text-sm">Concluído</div>
                                   </div>
                                   <div className="space-y-2">
                                       <div className="h-2 w-full bg-gray-100 rounded"></div>
                                       <div className="h-2 w-5/6 bg-gray-100 rounded"></div>
                                       <div className="h-2 w-4/6 bg-gray-100 rounded"></div>
                                   </div>
                               </div>
                           </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* --- FINAL CTA --- */}
      <section className="py-24 bg-gray-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
          <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
                  Pronto para transformar a experiência do seu cliente?
              </h2>
              <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
                  Junte-se a milhares de designers e gerentes de produto que estão construindo o futuro com o Symbio.
              </p>
              <button 
                  onClick={onSignupClick}
                  className="bg-white text-gray-900 px-8 py-4 rounded-full text-lg font-bold hover:bg-gray-100 transition-transform transform hover:scale-105 shadow-xl"
              >
                  Criar conta gratuitamente
              </button>
              <p className="mt-6 text-sm text-gray-500">
                  Sem cartão de crédito necessário • 14 dias de teste Pro
              </p>
          </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-white border-t border-gray-200 py-12 relative z-10">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-2">
                 <div className="w-6 h-6 bg-gray-900 rounded flex items-center justify-center text-white font-bold text-xs">S</div>
                 <span className="font-bold text-lg text-gray-900">Symbio</span>
              </div>
              <p className="text-gray-500 text-sm">© 2024 Symbio Inc. Todos os direitos reservados.</p>
              <div className="flex gap-6 text-sm text-gray-600">
                  <a href="#" className="hover:text-gray-900 transition-colors">Privacidade</a>
                  <a href="#" className="hover:text-gray-900 transition-colors">Termos</a>
                  <a href="#" className="hover:text-gray-900 transition-colors">Suporte</a>
                  <a href="#" className="hover:text-gray-900 transition-colors">Twitter</a>
              </div>
          </div>
      </footer>
    </div>
  );
};

export default LandingPage;
