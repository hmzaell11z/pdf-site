export function DocuEditLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="DocuEdit"
    >
      <rect width="40" height="40" rx="10" fill="url(#de-grad)" />
      {/* Document */}
      <rect x="8" y="7" width="18" height="23" rx="2" fill="white" opacity="0.25" />
      <rect x="9" y="8" width="16" height="21" rx="1.5" fill="white" opacity="0.9" />
      {/* Lines on document */}
      <rect x="12" y="12" width="10" height="1.5" rx="0.75" fill="#6366f1" opacity="0.5" />
      <rect x="12" y="15.5" width="8" height="1.5" rx="0.75" fill="#6366f1" opacity="0.4" />
      <rect x="12" y="19" width="6" height="1.5" rx="0.75" fill="#6366f1" opacity="0.3" />
      {/* Pencil */}
      <g transform="rotate(-45 24 24)">
        <rect x="22" y="14" width="4" height="12" rx="1" fill="white" />
        <polygon points="22,26 26,26 24,30" fill="#fbbf24" />
        <rect x="22" y="14" width="4" height="2.5" rx="1" fill="#c7d2fe" />
      </g>
      <defs>
        <linearGradient id="de-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366f1" />
          <stop offset="1" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function DocuEditWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-bold tracking-tight ${className}`}>
      Docu<span className="text-indigo-400">Edit</span>
    </span>
  );
}
