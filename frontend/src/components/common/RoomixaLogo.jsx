export function RoomixaLogo({
  size = 'md',
  showText = true,
  showTagline = false,
  centered = false,
  className = '',
}) {
  const sizes = {
    sm: { img: 'h-8 w-8', title: 'text-lg', tag: 'text-[10px]' },
    md: { img: 'h-9 w-9', title: 'text-xl', tag: 'text-[11px]' },
    lg: { img: 'h-16 w-16', title: 'text-2xl', tag: 'text-xs' },
    xl: { img: 'h-24 w-24', title: 'text-3xl', tag: 'text-sm' },
  };
  const s = sizes[size] || sizes.md;

  const wordmark = (
    <>
      ROOM<span className="text-[#137AE5]">IXA</span>
    </>
  );

  if (centered) {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <img
          src="/roomixa-logo.png"
          alt="ROOMIXA official logo"
          className={`${s.img} object-contain`}
        />
        {showText && (
          <span
            className={`mt-2 font-extrabold tracking-tight text-slate-900 dark:text-white ${s.title}`}
          >
            {wordmark}
          </span>
        )}
        {showTagline && (
          <span className={`mt-1 font-medium text-slate-600 dark:text-slate-400 ${s.tag}`}>
            Find &bull; Connect &bull; Share
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <img
        src="/roomixa-logo.png"
        alt="ROOMIXA official logo"
        className={`${s.img} shrink-0 object-contain`}
      />
      {(showText || showTagline) && (
        <div className="flex flex-col">
          {showText && (
            <span
              className={`font-extrabold leading-none tracking-tight text-slate-900 dark:text-white ${s.title}`}
            >
              {wordmark}
            </span>
          )}
          {showTagline && (
            <span className={`mt-0.5 font-semibold text-slate-500 dark:text-slate-400 ${s.tag}`}>
              Find &bull; Connect &bull; Share
            </span>
          )}
        </div>
      )}
    </div>
  );
}
