'use client';

import { useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'loading';
  onClose: () => void;
}

export default function Toast({ message, type = 'success', onClose }: ToastProps) {
  useEffect(() => {
    if (type !== 'loading') {
      const timer = setTimeout(onClose, 2500);
      return () => clearTimeout(timer);
    }
  }, [type, onClose]);

  const bgClass =
    type === 'success'
      ? 'bg-green-500'
      : type === 'error'
        ? 'bg-red-500'
        : 'bg-gray-800';

  const icon =
    type === 'success' ? '✓' : type === 'error' ? '✕' : '⏳';

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] animate-[fadeIn_0.2s_ease-out]">
      <div
        className={`${bgClass} text-white px-5 py-3 rounded-full shadow-lg flex items-center gap-2 text-sm font-medium`}
      >
        <span className="text-base">{icon}</span>
        {message}
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translate(-50%, -10px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
    </div>
  );
}
