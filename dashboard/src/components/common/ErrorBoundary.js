import React, { memo } from 'react';
import { XCircle } from 'lucide-react';

const ErrorBoundary = ({ 
  error, 
  message = 'Erro ao carregar dados', 
  onRetry, 
  className = '' 
}) => {
  if (!error) return null;

  return (
    <div className={`flex items-center justify-center h-full ${className}`}>
      <div className="text-center">
        <XCircle className="w-12 h-12 text-red-500 mx-auto" />
        <p className="mt-4 text-red-600">{message}: {error}</p>
        {onRetry && (
          <button 
            onClick={onRetry}
            className="mt-4 btn-primary"
          >
            Tentar Novamente
          </button>
        )}
      </div>
    </div>
  );
};

export default memo(ErrorBoundary);
