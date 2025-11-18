
import React from 'react';
import Modal from '../ui/Modal';

interface StageInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  insights: string;
  stageTitle: string;
}

const StageInsightsModal: React.FC<StageInsightsModalProps> = ({ isOpen, onClose, isLoading, insights, stageTitle }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`AI Analysis for: ${stageTitle}`}
      size="lg"
      footer={
        <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
          Close
        </button>
      }
    >
      {isLoading ? (
        <div className="text-center py-10">
          <div className="text-gray-500 dark:text-gray-400">Generating AI insights for this stage...</div>
        </div>
      ) : (
        <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: insights.replace(/\n/g, '<br />') }} />
      )}
    </Modal>
  );
};

export default StageInsightsModal;
