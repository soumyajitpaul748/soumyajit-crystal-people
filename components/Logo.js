export default function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <polygon points="16,2 28,12 16,14" fill="#7C86F0" />
      <polygon points="16,2 4,12 16,14" fill="#6470E6" />
      <polygon points="4,12 16,14 16,30" fill="#3A45B8" />
      <polygon points="28,12 16,14 16,30" fill="#2E8F9B" />
    </svg>
  );
}