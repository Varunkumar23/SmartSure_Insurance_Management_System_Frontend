import React from 'react'

export default function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-600 shadow-glow mb-4 animate-float">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M16 4L28 10V22L16 28L4 22V10L16 4Z" stroke="white" strokeWidth="2" fill="none"/>
            <path d="M16 10L22 13V19L16 22L10 19V13L16 10Z" fill="white" opacity="0.8"/>
          </svg>
        </div>
        <div className="flex gap-1.5 justify-center">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{animationDelay:'0ms'}}/>
          <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" style={{animationDelay:'150ms'}}/>
          <span className="w-2 h-2 rounded-full bg-brand-600 animate-bounce" style={{animationDelay:'300ms'}}/>
        </div>
      </div>
    </div>
  )
}
