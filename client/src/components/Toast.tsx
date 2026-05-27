import React, { useEffect } from 'react';
import { CheckCircle, Info, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'info';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl backdrop-blur-md border border-white/10 animate-slide-in text-sm font-semibold max-w-sm bg-zinc-900/90 text-zinc-100">
      {type === 'success' ? (
        <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
      ) : (
        <Info className="w-5 h-5 text-violet-500 shrink-0" />
      )}
      <p className="flex-1">{message}</p>
      <button onClick={onClose} className="p-0.5 hover:bg-zinc-800 rounded transition-colors">
        <X className="w-4 h-4 text-zinc-400" />
      </button>
    </div>
  );
};
