// lucide-react no longer ships brand marks, so these two are drawn here.
export function WhatsAppIcon({ size = 24, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.16-1.5A9.93 9.93 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.13 15.1l-.35-.2-2.9.84.86-2.8-.23-.37A8.12 8.12 0 0 1 12.04 3.8ZM8.6 7.2c-.2 0-.5.07-.77.36-.26.3-1 .98-1 2.4s1.03 2.78 1.18 2.97c.14.2 2 3.18 4.94 4.33 2.44.96 2.94.77 3.47.72.53-.05 1.7-.7 1.95-1.37.24-.67.24-1.25.17-1.37-.07-.12-.27-.19-.56-.34-.3-.14-1.7-.84-1.97-.94-.26-.1-.45-.14-.65.15-.19.29-.74.93-.9 1.12-.17.2-.34.22-.62.07-.3-.14-1.22-.45-2.32-1.43a8.7 8.7 0 0 1-1.6-2c-.17-.3-.02-.45.12-.6l.44-.5c.14-.18.19-.3.28-.5.1-.19.05-.36-.02-.5-.07-.15-.64-1.57-.89-2.14-.23-.55-.47-.42-.65-.43h-.6Z" />
    </svg>
  )
}

export function InstagramIcon({ size = 24, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.7" fill="currentColor" />
    </svg>
  )
}
