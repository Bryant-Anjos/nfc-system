export default function PawLogo({
  className = "h-6 w-6",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <ellipse cx="7.1" cy="8.4" rx="2.05" ry="2.7" transform="rotate(-16 7.1 8.4)" />
      <ellipse cx="16.9" cy="8.4" rx="2.05" ry="2.7" transform="rotate(16 16.9 8.4)" />
      <ellipse cx="3.5" cy="13" rx="1.8" ry="2.35" transform="rotate(-31 3.5 13)" />
      <ellipse cx="20.5" cy="13" rx="1.8" ry="2.35" transform="rotate(31 20.5 13)" />
      <path d="M12 11.6c-3.25 0-6.1 2.7-6.1 5.65 0 2.15 1.7 3.55 3.75 3.55.95 0 1.6-.3 2.35-.3s1.4.3 2.35.3c2.05 0 3.75-1.4 3.75-3.55 0-2.95-2.85-5.65-6.1-5.65z" />
    </svg>
  );
}
