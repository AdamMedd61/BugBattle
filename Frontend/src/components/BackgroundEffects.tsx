export function BackgroundEffects() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080B20]"
    >
      {/* Top-left & top-right ambient purple/blue neon radial glows */}
      <div
        className="animate-pulse-glow absolute -top-36 -left-32 h-[480px] w-[480px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(124, 58, 237, 0.34) 0%, rgba(79, 70, 229, 0.12) 55%, transparent 75%)',
        }}
      />
      <div
        className="animate-pulse-glow absolute -top-24 right-0 h-[440px] w-[560px] rounded-full blur-[130px]"
        style={{
          animationDelay: '1.5s',
          background:
            'radial-gradient(circle, rgba(99, 102, 241, 0.28) 0%, rgba(56, 189, 248, 0.1) 50%, transparent 75%)',
        }}
      />
      <div
        className="absolute -bottom-36 left-1/3 h-[460px] w-[620px] rounded-full blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(109, 40, 217, 0.24) 0%, rgba(30, 58, 138, 0.12) 55%, transparent 78%)',
        }}
      />

      {/* Smooth layered wave ribbons */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[320px] w-full opacity-45"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="bgWaveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#4F46E5" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id="bgWaveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path
          fill="url(#bgWaveGrad1)"
          d="M0,224L80,208C160,192,320,160,480,170.7C640,181,800,235,960,240C1120,245,1280,203,1360,181.3L1440,160L1440,320L0,320Z"
        />
        <path
          fill="url(#bgWaveGrad2)"
          d="M0,272L96,245.3C192,219,384,165,576,165.3C768,165,960,219,1152,229.3C1344,240,1440,208,1440,208L1440,320L0,320Z"
        />
      </svg>

      {/* Subtle grid texture */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(165, 180, 252, 0.8) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
    </div>
  )
}
