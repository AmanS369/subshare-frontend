'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/utils/cn';
import { getInitials } from '@/utils/format';

export function MemberAvatar({
  name,
  src,
  size = 'md',
  className,
}: {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const sizes = {
    sm: 'h-7 w-7 text-[11px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-20 w-20 text-xl',
  };

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgError(true)}
        className={cn(
          'inline-block shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm bg-slate-100',
          sizes[size],
          className
        )}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-50 to-indigo-100/90 font-semibold text-indigo-700 ring-1 ring-indigo-200/70 select-none',
        sizes[size],
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
