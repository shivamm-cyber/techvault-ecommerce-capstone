import React from 'react';
import { AlertOctagon } from 'lucide-react';

export default function NotFoundPage({ onHome }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto my-8 shadow-xs">
      <AlertOctagon className="w-12 h-12 text-sky-600 mx-auto mb-3" />
      <h1 className="text-3xl font-extrabold text-slate-900">404 — Page Not Found</h1>
      <p className="text-sm text-slate-500 mt-2">
        The TechVault route you tried to open does not exist.
      </p>
      <button
        onClick={onHome}
        className="mt-5 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold"
      >
        Return to Store Catalogue
      </button>
    </div>
  );
}
