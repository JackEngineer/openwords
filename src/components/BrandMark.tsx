interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="100" height="100" rx="18" fill="var(--accent-brand, #C84B31)" />
      <path
        fill="#F7F6F2"
        d="M50 15.5 C51.4 20.8 53.2 22.6 58.5 24 C53.2 25.4 51.4 27.2 50 32.5 C48.6 27.2 46.8 25.4 41.5 24 C46.8 22.6 48.6 20.8 50 15.5 Z"
      />
      <path
        fill="#F7F6F2"
        d="M26.5 29.0 L31.2 24.4 C39.2 28.4 45.8 34.6 50 43.4 C54.2 34.6 60.8 28.4 68.8 24.4 L73.5 29.0 C63.8 33.4 56.2 39.8 50 49.4 C43.8 39.8 36.2 33.4 26.5 29.0 Z"
      />
      <path
        fill="#F7F6F2"
        d="M23.0 30.8 L33.0 35.6 C30.4 40.6 29.0 46.8 29.0 53.6 C29.0 68.6 37.2 79.8 50 79.8 C62.8 79.8 71.0 68.6 71.0 53.6 C71.0 46.8 69.6 40.6 67.0 35.6 L77.0 30.8 C81.6 37.2 84.2 45.0 84.2 53.8 C84.2 71.8 70.0 84.5 50 84.5 C30.0 84.5 15.8 71.8 15.8 53.8 C15.8 45.0 18.4 37.2 23.0 30.8 Z"
      />
    </svg>
  );
}
