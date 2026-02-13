import React from 'react';

function Pulse({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`} />;
}

// ─── Calendar Skeleton ──────────────────────────────────────────────────────
export function CalendarSkeleton() {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2 space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Pulse className="h-6 w-44" />
          <div className="flex gap-1">
            <Pulse className="h-8 w-8 rounded-lg" />
            <Pulse className="h-8 w-14 rounded-lg" />
            <Pulse className="h-8 w-8 rounded-lg" />
          </div>
        </div>
        {/* View toggle */}
        <Pulse className="h-8 w-full rounded-lg" />
        {/* Week days */}
        <div className="flex gap-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <Pulse key={i} className="flex-1 h-16 rounded-xl" />
          ))}
        </div>
      </div>
      {/* Class cards */}
      <div className="px-4 space-y-3 mt-3">
        <div className="flex items-center gap-2">
          <Pulse className="h-5 w-16 rounded-md" />
          <div className="flex-1 h-px bg-gray-100" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <Pulse key={i} className="h-20 w-full rounded-xl" />
        ))}
        <div className="flex items-center gap-2 mt-4">
          <Pulse className="h-5 w-20 rounded-md" />
          <div className="flex-1 h-px bg-gray-100" />
        </div>
        {Array.from({ length: 2 }).map((_, i) => (
          <Pulse key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// ─── Assignment Skeleton ────────────────────────────────────────────────────
export function AssignmentsSkeleton() {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2 space-y-3">
        <Pulse className="h-6 w-32" />
        <div className="flex gap-1.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Pulse key={i} className="h-8 w-24 rounded-full" />
          ))}
        </div>
      </div>
      <div className="px-4 space-y-2 mt-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="p-3.5 rounded-xl border border-gray-100 bg-white">
            <div className="flex items-start gap-3">
              <Pulse className="w-9 h-9 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Pulse className="h-4 flex-1" />
                  <Pulse className="h-5 w-16 rounded-full" />
                </div>
                <Pulse className="h-3 w-24" />
                <Pulse className="h-3 w-40" />
                <div className="flex gap-3">
                  <Pulse className="h-3 w-16" />
                  <Pulse className="h-3 w-16" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard Skeleton ─────────────────────────────────────────────────────
export function DashboardSkeleton() {
  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24">
      <div className="px-4 pt-4 space-y-4">
        <div>
          <Pulse className="h-6 w-32 mb-1" />
          <Pulse className="h-3 w-48" />
        </div>
        {/* Hero card */}
        <Pulse className="h-28 w-full rounded-2xl" />
        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-xl p-3.5 space-y-2">
              <Pulse className="w-9 h-9 rounded-xl" />
              <Pulse className="h-6 w-12" />
              <Pulse className="h-3 w-20" />
            </div>
          ))}
        </div>
        {/* Chart */}
        <div className="bg-white border border-gray-100 rounded-xl p-4">
          <Pulse className="h-4 w-28 mb-3" />
          <Pulse className="h-40 w-full rounded-lg" />
        </div>
        {/* Feedback */}
        <div>
          <Pulse className="h-4 w-32 mb-2" />
          {Array.from({ length: 2 }).map((_, i) => (
            <Pulse key={i} className="h-16 w-full rounded-xl mb-2" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Profile Skeleton ───────────────────────────────────────────────────────
export function ProfileSkeleton() {
  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24">
      <div className="px-4 pt-4 space-y-4">
        {/* Header card */}
        <Pulse className="h-28 w-full rounded-2xl" />
        {/* Stat row */}
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white border border-gray-100 rounded-xl p-3 text-center space-y-1">
              <Pulse className="h-5 w-8 mx-auto" />
              <Pulse className="h-3 w-16 mx-auto" />
            </div>
          ))}
        </div>
        {/* Info rows */}
        <div className="bg-white border border-gray-100 rounded-xl p-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Pulse className="w-4 h-4 rounded" />
              <div className="flex-1 space-y-1">
                <Pulse className="h-2.5 w-12" />
                <Pulse className="h-4 w-40" />
              </div>
            </div>
          ))}
        </div>
        {/* Students / tutor */}
        <div>
          <Pulse className="h-4 w-28 mb-2" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Pulse key={i} className="h-14 w-full rounded-xl mb-1.5" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Class Detail Skeleton ──────────────────────────────────────────────────
export function ClassDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-gray-100">
        <div className="flex items-center gap-3 px-4 py-3">
          <Pulse className="w-9 h-9 rounded-xl" />
          <div className="flex-1 space-y-1">
            <Pulse className="h-5 w-40" />
            <Pulse className="h-3 w-20" />
          </div>
          <Pulse className="h-6 w-20 rounded-full" />
        </div>
        <div className="flex px-4 gap-2 pb-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Pulse key={i} className="h-8 w-20 rounded-md" />
          ))}
        </div>
      </div>
      <div className="px-4 py-4 space-y-4">
        <Pulse className="h-20 w-full rounded-xl" />
        <div className="grid grid-cols-2 gap-2">
          <Pulse className="h-12 rounded-xl" />
          <Pulse className="h-12 rounded-xl" />
        </div>
        <Pulse className="h-14 w-full rounded-xl" />
        <div>
          <Pulse className="h-4 w-24 mb-2" />
          {Array.from({ length: 2 }).map((_, i) => (
            <Pulse key={i} className="h-12 w-full rounded-xl mb-2" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Inline error with retry ────────────────────────────────────────────────
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-3">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-red-500">
          <circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
        </svg>
      </div>
      <p className="text-sm font-medium text-gray-700 mb-1">Something went wrong</p>
      <p className="text-xs text-gray-500 mb-4 max-w-xs">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-1.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>
          </svg>
          Try Again
        </button>
      )}
    </div>
  );
}
