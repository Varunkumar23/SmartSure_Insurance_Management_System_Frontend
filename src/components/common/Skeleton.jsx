import React from 'react'

export function SkeletonLine({ className = '' }) {
  return <div className={`h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse ${className}`} />
}

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`card p-6 space-y-3 ${className}`}>
      <SkeletonLine className="w-1/3" />
      <SkeletonLine className="w-2/3" />
      <SkeletonLine className="w-1/2" />
    </div>
  )
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <SkeletonLine className="w-1/4" />
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-4 px-4 py-3">
            <SkeletonLine className="w-8 h-8 rounded-lg" />
            <div className="flex-1 space-y-2">
              <SkeletonLine className="w-1/3" />
              <SkeletonLine className="w-1/2" />
            </div>
            <SkeletonLine className="w-16 h-6 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
