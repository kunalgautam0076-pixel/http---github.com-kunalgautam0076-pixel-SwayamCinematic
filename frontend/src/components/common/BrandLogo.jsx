export default function BrandLogo({ className = 'h-10 w-auto' }) {
  return (
    <svg
      className={`${className} shrink-0 select-none`}
      viewBox="0 0 240 64"
      role="img"
      aria-label="Swayam Cinematic"
    >
      <text
        x="2"
        y="31"
        className="fill-ink-light dark:fill-ink-dark"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="27"
        letterSpacing="2.5"
      >
        SWAYAM
      </text>
      <line
        x1="3"
        y1="43"
        x2="38"
        y2="43"
        className="stroke-gold-600 dark:stroke-gold-400"
        strokeWidth="2"
      />
      <text
        x="48"
        y="48"
        className="fill-gold-600 dark:fill-gold-400"
        fontFamily="Arial, sans-serif"
        fontSize="10"
        fontWeight="700"
        letterSpacing="3.2"
      >
        CINEMATIC
      </text>
    </svg>
  );
}