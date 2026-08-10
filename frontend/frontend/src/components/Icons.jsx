const base = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const BoldIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M6 4h7a4 4 0 0 1 0 8H6zM6 12h8a4 4 0 0 1 0 8H6z" />
  </svg>
)

export const ItalicIcon = (props) => (
  <svg {...base} {...props}>
    <line x1="10" y1="4" x2="18" y2="4" />
    <line x1="6" y1="20" x2="14" y2="20" />
    <line x1="14" y1="4" x2="10" y2="20" />
  </svg>
)

export const UnderlineIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M6 4v6a6 6 0 0 0 12 0V4" />
    <line x1="5" y1="20" x2="19" y2="20" />
  </svg>
)

export const H1Icon = (props) => (
  <svg {...base} {...props}>
    <path d="M4 6v12M12 6v12M4 12h8" />
    <path d="M16 10l3-2v8" />
  </svg>
)

export const H2Icon = (props) => (
  <svg {...base} {...props}>
    <path d="M4 6v12M12 6v12M4 12h8" />
    <path d="M16 9a2.5 2.5 0 0 1 5 0c0 1.5-2.2 2.5-3.4 3.5S16 15 16 15h5" />
  </svg>
)

export const BulletListIcon = (props) => (
  <svg {...base} {...props}>
    <line x1="9" y1="6" x2="20" y2="6" />
    <line x1="9" y1="12" x2="20" y2="12" />
    <line x1="9" y1="18" x2="20" y2="18" />
    <circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none" />
  </svg>
)

export const OrderedListIcon = (props) => (
  <svg {...base} {...props}>
    <line x1="10" y1="6" x2="20" y2="6" />
    <line x1="10" y1="12" x2="20" y2="12" />
    <line x1="10" y1="18" x2="20" y2="18" />
    <text x="2" y="8.5" fontSize="7" fill="currentColor" stroke="none">1</text>
    <text x="2" y="14.5" fontSize="7" fill="currentColor" stroke="none">2</text>
    <text x="2" y="20.5" fontSize="7" fill="currentColor" stroke="none">3</text>
  </svg>
)

export const PlusIcon = (props) => (
  <svg {...base} {...props}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

export const DocIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
    <path d="M14 3v5h5" />
  </svg>
)

export const TrashIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M4 7h16" />
    <path d="M9 7V4h6v3" />
    <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
)

export const SpinnerIcon = (props) => (
  <svg {...base} className="spin" {...props}>
    <path d="M12 3a9 9 0 1 0 9 9" />
  </svg>
)

export const AlertIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 3 2 20h20L12 3z" />
    <line x1="12" y1="9" x2="12" y2="14" />
    <circle cx="12" cy="17.3" r="0.6" fill="currentColor" stroke="none" />
  </svg>
)

export const ShareIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="18" cy="5" r="2.6" />
    <circle cx="6" cy="12" r="2.6" />
    <circle cx="18" cy="19" r="2.6" />
    <line x1="8.3" y1="10.7" x2="15.7" y2="6.3" />
    <line x1="8.3" y1="13.3" x2="15.7" y2="17.7" />
  </svg>
)

export const UsersIcon = (props) => (
  <svg {...base} {...props}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    <path d="M15.5 6.2a3 3 0 0 1 0 5.6" />
    <path d="M17 14.3c2.3.5 4 2.6 4 5.7" />
  </svg>
)

export const CheckIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M5 13l4 4L19 7" />
  </svg>
)

export const ImportIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 3v12" />
    <path d="M7.5 10.5 12 15l4.5-4.5" />
    <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </svg>
)

export const DownloadIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M12 3v10" />
    <path d="M8 9l4 4 4-4" />
    <path d="M5 19h14" />
  </svg>
)

export const RefreshIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M3.5 12a8.5 8.5 0 0 1 14.6-5.9M20.5 12a8.5 8.5 0 0 1-14.6 5.9" />
    <path d="M18 3v4h-4" />
    <path d="M6 21v-4h4" />
  </svg>
)
