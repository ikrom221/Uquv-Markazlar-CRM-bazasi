import React from 'react';
import { CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface ToastNotificationProps {
  toasts: Toast[];
  onClose: (id: number) => void;
}

export default function ToastNotification({ toasts, onClose }: ToastNotificationProps) {
  if (toasts.length === 0) return null;

  return (
    <div id="toast-root" className="fixed top-5 right-5 z-55 flex flex-col gap-2 max-w-sm w-full font-sans pointer-events-none">
      {toasts.map(toast => {
        let bgColor = '';
        let borderColor = '';
        let textColor = '';
        let Icon = Info;

        switch (toast.type) {
          case 'success':
            bgColor = 'bg-emerald-500/10 dark:bg-emerald-950/45 dark:border-emerald-800/60';
            borderColor = 'border-emerald-200 dark:border-emerald-800/80';
            textColor = 'text-emerald-800 dark:text-emerald-300';
            Icon = CheckCircle;
            break;
          case 'warning':
            bgColor = 'bg-amber-500/10 dark:bg-amber-950/45 dark:border-amber-805/65';
            borderColor = 'border-amber-205 dark:border-amber-805/80';
            textColor = 'text-amber-800 dark:text-amber-300';
            Icon = AlertTriangle;
            break;
          case 'error':
            bgColor = 'bg-rose-500/10 dark:bg-rose-950/45 dark:border-rose-900/60';
            borderColor = 'border-rose-200 dark:border-rose-900/80';
            textColor = 'text-rose-800 dark:text-rose-300';
            Icon = AlertTriangle;
            break;
          case 'info':
          default:
            bgColor = 'bg-blue-500/10 dark:bg-blue-950/45 dark:border-blue-900/65';
            borderColor = 'border-blue-200 dark:border-blue-900/80';
            textColor = 'text-blue-800 dark:text-blue-300';
            Icon = Info;
            break;
        }

        return (
          <div
            key={toast.id}
            id={`toast-item-${toast.id}`}
            className={`flex items-start gap-3 p-3.5 rounded-lg border shadow-xl backdrop-blur-md transition-all duration-300 animate-slide-in pointer-events-auto ${bgColor} ${borderColor} ${textColor}`}
          >
            <div className="shrink-0 mt-0.5">
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 text-xs font-medium leading-normal">
              {toast.message}
            </div>
            <button
              onClick={() => onClose(toast.id)}
              className="shrink-0 text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 transition p-0.5 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5 float-right" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
