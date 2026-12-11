import React from 'react';
import { Check, XCircle } from 'lucide-react';

const STAGES = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderStepper({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
        <XCircle className="w-3.5 h-3.5" />
        <span>Order Cancelled</span>
      </div>
    );
  }

  const currentIdx = Math.max(0, STAGES.indexOf(status));

  return (
    <div className="flex items-center w-full mt-3">
      {STAGES.map((stage, idx) => {
        const done = idx <= currentIdx;
        return (
          <React.Fragment key={stage}>
            <div className="flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                  done
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              <span
                className={`text-[11px] mt-1 font-semibold ${
                  done ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {stage}
              </span>
            </div>
            {idx < STAGES.length - 1 && (
              <div
                className={`flex-1 h-1 mx-2 rounded-full ${
                  idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
