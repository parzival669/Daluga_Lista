/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  textSize?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function Logo({ className = '', showText = true, textSize = 'text-3xl', size = 'lg' }: LogoProps) {
  // Sizing styles
  const containerSize = size === 'sm' ? 'w-8 h-8' : size === 'md' ? 'w-14 h-14' : 'w-20 h-20';
  const glowBlur = size === 'sm' ? 'blur-[3px]' : 'blur-md';
  const roundedClass = size === 'sm' ? 'rounded-lg' : size === 'md' ? 'rounded-xl' : 'rounded-2xl';
  const svgSize = size === 'sm' ? '18' : size === 'md' ? '30' : '44';
  const marginClass = size === 'sm' ? 'mt-0' : 'mt-3';
  const borderWidth = size === 'sm' ? 'border' : 'border-2';

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      {/* Decorative Vector Logo */}
      <div className={`relative ${containerSize} group transition-all duration-500 flex-shrink-0`}>
        {/* Glow effect */}
        <div className={`absolute inset-0 bg-gradient-to-tr from-brand-purple to-brand-blue ${roundedClass} ${glowBlur} opacity-40 group-hover:opacity-75 transition-opacity`} />
        
        {/* Main Logo Card */}
        <div className={`relative w-full h-full bg-slate-50 dark:bg-slate-900 ${borderWidth} border-slate-200 dark:border-slate-800 ${roundedClass} flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-transform duration-300`}>
          <svg
            width={svgSize}
            height={svgSize}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-slate-800 dark:text-slate-100"
          >
            {/* Draw checklist layout */}
            <rect
              x="2"
              y="2"
              width="20"
              height="20"
              rx="4"
              className="stroke-brand-purple"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Horizontal progress lines with gradients or purple-blue colors */}
            <line
              x1="7"
              y1="8"
              x2="17"
              y2="8"
              className="stroke-brand-purple"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="7"
              y1="12"
              x2="14"
              y2="12"
              className="stroke-brand-blue"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="7"
              y1="16"
              x2="11"
              y2="16"
              className="stroke-teal-400"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {showText && (
        <h1 className={`font-display font-extrabold ${textSize} tracking-tight ${marginClass} bg-clip-text text-transparent bg-gradient-to-r from-brand-purple to-brand-blue`}>
          Daluga
        </h1>
      )}
    </div>
  );
}
export { Logo };
