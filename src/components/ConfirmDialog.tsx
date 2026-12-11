import { AlertTriangle, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export function ConfirmDialog() {
  const { confirmDialog, closeConfirm } = useRestaurant();

  if (!confirmDialog) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231712]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 p-5 border-b border-[#E5DBD0]">
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-lg shrink-0 ${
                confirmDialog.destructive
                  ? 'bg-[#FCECE8] text-[#B84A2C]'
                  : 'bg-[#F2EAE0] text-[#D97736]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="confirm-dialog-title" className="font-display text-lg font-semibold text-[#231712]">
                {confirmDialog.title}
              </h3>
              <p className="mt-1 text-sm text-[#6E5A4F] leading-relaxed">{confirmDialog.message}</p>
            </div>
          </div>
          <button
            onClick={closeConfirm}
            className="p-1.5 text-[#6E5A4F] hover:text-[#231712] rounded-lg hover:bg-[#F2EAE0] transition-colors"
            aria-label="Close confirmation dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-end gap-3 px-5 py-4 bg-[#FAF6F0]">
          <button
            onClick={closeConfirm}
            className="px-4 py-2 text-sm font-medium text-[#231712] bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg hover:bg-[#F2EAE0] transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              confirmDialog.onConfirm();
              closeConfirm();
            }}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors whitespace-nowrap ${
              confirmDialog.destructive
                ? 'bg-[#B84A2C] hover:bg-[#9E3D22]'
                : 'bg-[#231712] hover:bg-[#3A2820]'
            }`}
          >
            {confirmDialog.confirmLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
