// Small decorative marks taken from the Rise & Shine logo: the green swoosh and the sparkles.

export const Swoosh = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 220 28" fill="none" aria-hidden="true" preserveAspectRatio="none" className={className}>
    <path d="M4 20C52 6 128 2 216 10" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

export const Sparkle = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      d="M12 0C12.9 6.6 17.4 11.1 24 12C17.4 12.9 12.9 17.4 12 24C11.1 17.4 6.6 12.9 0 12C6.6 11.1 11.1 6.6 12 0Z"
      fill="currentColor"
    />
  </svg>
);

export const SparkleCluster = ({ className = '' }: { className?: string }) => (
  <span aria-hidden="true" className={`block h-12 w-12 ${className}`}>
    <span className="relative block h-full w-full">
      <Sparkle className="absolute left-0 top-3 h-7 w-7" />
      <Sparkle className="absolute right-0 top-0 h-4 w-4" />
      <Sparkle className="absolute bottom-0 right-2 h-3 w-3" />
    </span>
  </span>
);
