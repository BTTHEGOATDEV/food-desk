import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useRestaurant();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] shrink-0" />
          ) : toast.variant === 'warning' || toast.variant === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#B84A2C] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#D97736] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl px-4 py-3 shadow-lg"
          >
            <div className="mt-0.5">{icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#231712]">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#6E5A4F] mt-0.5">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-[#6E5A4F] hover:text-[#231712] rounded-md transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
