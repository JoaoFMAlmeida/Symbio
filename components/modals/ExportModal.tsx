
import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { getExportSuggestion } from '../../services/geminiService';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  journeyTitle: string;
}

const LightbulbIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-yellow-400 mr-2"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg>;

const ExportOption: React.FC<{ format: string; description: string }> = ({ format, description }) => (
  <button
    onClick={() => alert(`Exporting as ${format}...`)}
    className="w-full text-left p-4 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all"
  >
    <div className="font-bold text-lg text-gray-800 dark:text-gray-200">{format}</div>
    <div className="text-sm text-gray-500 dark:text-gray-400">{description}</div>
  </button>
);

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, journeyTitle }) => {
    const [suggestions, setSuggestions] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if(isOpen) {
            const fetchSuggestions = async () => {
                setIsLoading(true);
                const result = await getExportSuggestion(journeyTitle);
                setSuggestions(result);
                setIsLoading(false);
            }
            fetchSuggestions();
        }
    }, [isOpen, journeyTitle]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Export Journey"
      footer={<button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">Close</button>}
    >
      <div className="space-y-4">
        {isLoading ? (
            <div>Loading AI suggestions...</div>
        ) : (
             <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 text-yellow-800 dark:text-yellow-300">
                <div className="flex">
                    <LightbulbIcon/>
                    <div>
                        <h4 className="font-bold">AI Suggestion</h4>
                        {suggestions && <p className="text-sm">For a <strong>presentation</strong>, use <strong>{suggestions.presentation.format}</strong>. {suggestions.presentation.reason}</p>}
                    </div>
                </div>
            </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ExportOption format="PDF" description="Best for sharing and printing." />
          <ExportOption format="PNG" description="High-quality image for presentations." />
          <ExportOption format="SVG" description="Scalable vector for web and editing." />
          <ExportOption format="Excel" description="Raw data for analysis." />
        </div>
      </div>
    </Modal>
  );
};

export default ExportModal;
