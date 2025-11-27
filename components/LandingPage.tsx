
import React from 'react';

interface LandingPageProps {
  onLoginClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick }) => {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 relative overflow-hidden">
      {/* Background Dot Pattern (CSS-based) */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40" 
           style={{
             backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
             backgroundSize: '24px 24px'
           }}>
      </div>

      {/* Navigation */}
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
            <button className="bg-gray-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition-transform transform hover:scale-105 shadow-sm">
              Crie sua conta gratuita
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 pt-32 pb-16 px-6 max-w-7xl mx-auto text-center">
        <div className="max-w-4xl mx-auto mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-6 leading-[1.1]">
            Do brainstorming à inovação com o <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Symbio</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Mapeie jornadas, descubra insights com IA e colabore em tempo real. A ferramenta visual definitiva para times de Produto e Design.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-1">
              Comece Agora
            </button>
            <button className="w-full sm:w-auto px-8 py-4 bg-white text-gray-700 border border-gray-300 text-lg font-semibold rounded-lg hover:bg-gray-50 transition-colors">
              Assista ao vídeo
            </button>
          </div>
        </div>

        {/* Visual Mockup Area */}
        <div className="mt-16 relative mx-auto w-full max-w-5xl">
            <div className="aspect-[16/9] bg-gray-900 rounded-xl shadow-2xl overflow-hidden border border-gray-800 relative group">
                {/* Fake UI Elements for visual interest */}
                <div className="absolute top-0 left-0 right-0 h-10 bg-gray-800 flex items-center px-4 gap-2 border-b border-gray-700">
                    <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    </div>
                </div>
                {/* Simulated Content */}
                <div className="absolute inset-0 mt-10 p-8 grid grid-cols-3 gap-6 opacity-80 group-hover:opacity-100 transition-opacity duration-500">
                    <div className="bg-gray-800 rounded-lg h-32 w-full animate-pulse"></div>
                    <div className="bg-gray-800 rounded-lg h-32 w-full animate-pulse delay-75"></div>
                    <div className="bg-gray-800 rounded-lg h-32 w-full animate-pulse delay-150"></div>
                    <div className="col-span-2 bg-gray-800 rounded-lg h-48 w-full animate-pulse delay-200"></div>
                    <div className="bg-gray-800 rounded-lg h-48 w-full animate-pulse delay-300"></div>
                </div>
                
                {/* Overlay Text */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="bg-black/50 backdrop-blur-sm px-6 py-3 rounded-full text-white/90 text-sm font-medium border border-white/10">
                        Visualização da Interface
                    </div>
                </div>
            </div>
            
            {/* Decorative Floating Elements */}
            <div className="absolute -left-12 top-1/4 bg-white p-4 rounded-lg shadow-xl border border-gray-100 transform -rotate-6 animate-bounce duration-[3000ms]">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold">JD</div>
                    <div className="text-sm font-medium">Insights gerados! 🚀</div>
                </div>
            </div>

             <div className="absolute -right-8 bottom-1/4 bg-white p-4 rounded-lg shadow-xl border border-gray-100 transform rotate-3 animate-pulse">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center">✓</div>
                    <div className="text-sm font-medium">Jornada aprovada</div>
                </div>
            </div>
        </div>
      </main>

      {/* Footer Simple */}
      <footer className="bg-white border-t border-gray-200 py-12 mt-20 relative z-10">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
              <p className="text-gray-500 text-sm">© 2024 Symbio Inc. Todos os direitos reservados.</p>
              <div className="flex gap-6 text-sm text-gray-600">
                  <a href="#" className="hover:text-gray-900">Privacidade</a>
                  <a href="#" className="hover:text-gray-900">Termos</a>
                  <a href="#" className="hover:text-gray-900">Suporte</a>
              </div>
          </div>
      </footer>
    </div>
  );
};

export default LandingPage;
