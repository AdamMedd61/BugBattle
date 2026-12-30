import { motion } from 'framer-motion'

export function HappyRobotMascot() {
  return (
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      className="relative flex items-center justify-center"
    >
      {/* Green/Cyan ambient halo behind robot */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 h-24 w-36 rounded-full bg-emerald-400/30 blur-2xl"
      />
      <svg
        viewBox="0 0 220 220"
        className="relative h-44 w-44 drop-shadow-[0_14px_24px_rgba(16,185,129,0.28)] sm:h-48 sm:w-48"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="happyShell" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#DBEAFE" />
            <stop offset="100%" stopColor="#93C5FD" />
          </radialGradient>
          <radialGradient id="happyBody" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="65%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </radialGradient>
          <linearGradient id="visorDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id="earGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>

        {/* Ground glow disc */}
        <ellipse
          cx="110"
          cy="196"
          rx="48"
          ry="10"
          fill="#10B981"
          opacity="0.32"
        />

        {/* Left cheering arm */}
        <motion.g
          animate={{ rotate: [0, -8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '66px', originY: '132px' }}
        >
          <path
            d="M66 134 C42 126, 30 105, 34 86"
            fill="none"
            stroke="url(#happyShell)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="34" cy="83" r="10" fill="url(#happyShell)" />
        </motion.g>

        {/* Right cheering arm */}
        <motion.g
          animate={{ rotate: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '154px', originY: '132px' }}
        >
          <path
            d="M154 134 C178 126, 190 105, 186 86"
            fill="none"
            stroke="url(#happyShell)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="186" cy="83" r="10" fill="url(#happyShell)" />
        </motion.g>

        {/* Rounded floating torso */}
        <rect
          x="68"
          y="116"
          width="84"
          height="66"
          rx="32"
          fill="url(#happyBody)"
        />
        {/* Hover thruster base */}
        <ellipse cx="110" cy="182" rx="22" ry="7" fill="#1E293B" />
        <ellipse cx="110" cy="184" rx="14" ry="3.5" fill="#34D399" />

        {/* Chest </> badge */}
        <rect
          x="84"
          y="131"
          width="52"
          height="30"
          rx="10"
          fill="url(#visorDark)"
          stroke="#64748B"
          strokeWidth="1.5"
        />
        <path
          d="M101 141 L94 146 L101 151 M119 141 L126 146 L119 151 M112 139 L108 153"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Ear domes */}
        <rect x="44" y="64" width="16" height="30" rx="8" fill="url(#earGlow)" />
        <rect
          x="160"
          y="64"
          width="16"
          height="30"
          rx="8"
          fill="url(#earGlow)"
        />

        {/* Robot Head */}
        <rect
          x="54"
          y="38"
          width="112"
          height="82"
          rx="34"
          fill="url(#happyShell)"
        />
        {/* Specular highlight on forehead */}
        <ellipse
          cx="88"
          cy="50"
          rx="24"
          ry="7"
          fill="#FFFFFF"
          opacity="0.7"
        />

        {/* Dark Visor Screen */}
        <rect
          x="67"
          y="53"
          width="86"
          height="54"
          rx="20"
          fill="url(#visorDark)"
          stroke="#38BDF8"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />

        {/* Happy Glowing Cyan Crescent Eyes */}
        <path
          d="M82 77 C86 68, 96 68, 100 77"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M120 77 C124 68, 134 68, 138 77"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Happy Smile */}
        <path
          d="M99 88 C105 95, 115 95, 121 88"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  )
}

export function SadRobotMascot() {
  return (
    <motion.div
      animate={{ y: [0, 3, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      className="relative flex items-center justify-center"
    >
      {/* Red/Pink ambient halo */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 h-24 w-40 rounded-full bg-rose-500/25 blur-2xl"
      />

      {/* Animated squiggly frustration lines top-left */}
      <motion.svg
        viewBox="0 0 44 44"
        className="absolute top-3 left-2 h-9 w-9 text-violet-200/80"
        animate={{ rotate: [-6, 6, -6], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <path
          d="M14 28 C8 22, 16 12, 24 16 C32 20, 26 32, 18 28 C12 24, 18 10, 29 12 C35 14, 34 24, 28 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </motion.svg>

      <svg
        viewBox="0 0 220 220"
        className="relative h-44 w-44 drop-shadow-[0_14px_24px_rgba(244,63,94,0.24)] sm:h-48 sm:w-48"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="sadShell" cx="35%" cy="25%" r="75%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="60%" stopColor="#DDD6FE" />
            <stop offset="100%" stopColor="#818CF8" />
          </radialGradient>
          <radialGradient id="sadBody" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="65%" stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#6366F1" />
          </radialGradient>
          <linearGradient id="sadVisor" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse
          cx="110"
          cy="196"
          rx="58"
          ry="11"
          fill="#090814"
          opacity="0.65"
        />

        {/* Sitting legs */}
        <rect
          x="60"
          y="168"
          width="38"
          height="22"
          rx="11"
          fill="url(#sadBody)"
        />
        <rect
          x="122"
          y="168"
          width="38"
          height="22"
          rx="11"
          fill="url(#sadBody)"
        />
        <ellipse cx="66" cy="182" rx="10" ry="11" fill="#312E81" />
        <ellipse cx="154" cy="182" rx="10" ry="11" fill="#312E81" />

        {/* Slumped Torso */}
        <rect
          x="70"
          y="122"
          width="80"
          height="58"
          rx="26"
          fill="url(#sadBody)"
        />

        {/* Drooping arms resting on knees */}
        <path
          d="M72 136 C56 146, 56 168, 70 176"
          fill="none"
          stroke="url(#sadShell)"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M148 136 C164 146, 164 168, 150 176"
          fill="none"
          stroke="url(#sadShell)"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Chest </> badge */}
        <rect
          x="87"
          y="136"
          width="46"
          height="26"
          rx="9"
          fill="url(#sadVisor)"
          stroke="#6366F1"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
        <path
          d="M102 145 L96 149 L102 153 M118 145 L124 149 L118 153 M112 143 L108 155"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Ear domes */}
        <rect x="44" y="70" width="16" height="28" rx="8" fill="#6366F1" />
        <rect x="160" y="70" width="16" height="28" rx="8" fill="#6366F1" />

        {/* Slightly tilted sad head */}
        <g transform="rotate(3 110 86)">
          <rect
            x="54"
            y="44"
            width="112"
            height="80"
            rx="34"
            fill="url(#sadShell)"
          />
          <ellipse
            cx="88"
            cy="56"
            rx="22"
            ry="6"
            fill="#FFFFFF"
            opacity="0.55"
          />

          {/* Dark Visor */}
          <rect
            x="67"
            y="59"
            width="86"
            height="52"
            rx="19"
            fill="url(#sadVisor)"
            stroke="#818CF8"
            strokeOpacity="0.3"
            strokeWidth="1.4"
          />

          {/* Sad droopy cyan eyes */}
          <path
            d="M81 80 Q91 75 99 82"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M121 82 Q129 75 139 80"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Frown */}
          <path
            d="M99 97 C105 90, 115 90, 121 97"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </motion.div>
  )
}
