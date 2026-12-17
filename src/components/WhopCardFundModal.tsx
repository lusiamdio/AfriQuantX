import React from 'react';

export interface WhopCardFundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (fundedData: any) => void;
  defaultCardNumber?: string;
  defaultCardName?: string;
}

export function WhopCardFundModal({ isOpen, onClose }: WhopCardFundModalProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/80 backdrop-blur-md p-4" role="dialog" aria-modal="true" aria-labelledby="funding-title">
      <div className="w-full max-w-md rounded-lg bg-[#0B1A30] shadow-2xl p-3.5 text-white">
        
        <p className="mt-3 text-sm text-zinc-300">Card funding is not supported in this prototype. No payment will be made.</p>
        <button className="mt-6 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
