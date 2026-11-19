const common = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  focusable: false,
}

export function InstagramIcon() {
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LinkedInIcon() {
  return (
    <svg {...common} fill="currentColor">
      <path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm2.2 7.4V18h2.5v-7.6H6.2Zm1.25-3.9a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9ZM10.6 10.4V18h2.5v-4c0-1.1.4-1.9 1.5-1.9s1.4.9 1.4 1.9v4h2.5v-4.5c0-2.3-1.2-3.3-2.9-3.3-1.3 0-2 .7-2.4 1.3v-1.1h-2.6Z" />
    </svg>
  )
}

export function TikTokIcon() {
  return (
    <svg {...common} fill="currentColor">
      <circle cx="12" cy="12" r="10" />
      <path
        fill="var(--bg)"
        d="M13.4 6.5h1.8c.1.9.5 1.6 1.1 2.1.5.4 1.1.6 1.7.6v1.8c-1 0-1.9-.3-2.8-.8v3.9a3.3 3.3 0 1 1-3.3-3.3h.4v1.8a1.5 1.5 0 1 0 1.1 1.5V6.5Z"
      />
    </svg>
  )
}

export function ArrowIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  )
}

// Feature card icons. Coloured with currentColor; sized in CSS (.feature-icon).
const featureCommon = {
  className: 'feature-icon',
  viewBox: '0 0 48 48',
  'aria-hidden': true,
  focusable: false,
  fill: 'currentColor',
}

export function LocationIcon() {
  return (
    <svg {...featureCommon}>
      <path
        fillRule="evenodd"
        d="M24 3C15.7 3 9 9.6 9 17.8c0 5.4 3 10.6 6.6 15.2 2.8 3.6 5.8 6.6 7.3 8.5a1.4 1.4 0 0 0 2.2 0c1.5-1.9 4.5-4.9 7.3-8.5C36 28.4 39 23.2 39 17.8 39 9.6 32.3 3 24 3Zm0 10a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Z"
      />
    </svg>
  )
}

export function BeginnerIcon() {
  return (
    <svg {...featureCommon}>
      <path d="M24 22.5 17.6 16a5 5 0 0 1 0-7 4.7 4.7 0 0 1 6.4 0 4.7 4.7 0 0 1 6.4 0 5 5 0 0 1 0 7L24 22.5Z" />
      <path d="M4 33a2 2 0 0 1 2-2h4.6c1.4 0 2.8-.4 4-1.1l2.6-1.6c1.3-.8 2.8-1.3 4.3-1.3h6a3 3 0 0 1 0 6h-5.5a1 1 0 0 0 0 2h6.3c1 0 2-.3 2.8-.9l6.4-4.6a2.6 2.6 0 0 1 3.2 4.1l-7.8 7c-1.6 1.4-3.7 2.2-5.9 2.2H6a2 2 0 0 1-2-2v-7.8Z" />
    </svg>
  )
}

export function SpeakersIcon() {
  return (
    <svg {...featureCommon}>
      <circle cx="11" cy="9" r="3.6" />
      <path d="M20 6h20a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H23.5a2.2 2.2 0 0 1 0-4.4H38.6V10.4H22.4V14H20V6Z" />
      <path d="M8.2 15h6.3c1.2 0 2.3.5 3.1 1.3l1.7 1.7h5.4a2.3 2.3 0 0 1 0 4.6h-6.4c-.6 0-1.2-.2-1.6-.7L16 21.2V42a2.2 2.2 0 0 1-4.4 0V31.5h-1.2V42a2.2 2.2 0 0 1-4.4 0V26.6l-1.8 2.6a2.2 2.2 0 1 1-3.7-2.4l5-7.6c.6-2.4 1.6-4.2 2.7-4.2Z" />
    </svg>
  )
}

export const featureIcons = {
  location: LocationIcon,
  beginner: BeginnerIcon,
  speakers: SpeakersIcon,
}

export const socialIcons = {
  instagram: InstagramIcon,
  linkedin: LinkedInIcon,
  tiktok: TikTokIcon,
}
