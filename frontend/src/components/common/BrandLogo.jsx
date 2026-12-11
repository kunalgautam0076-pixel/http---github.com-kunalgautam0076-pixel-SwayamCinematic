export default function BrandLogo({ className = 'h-10 w-auto' }) {
  return (
    <div
      className={`${className} flex shrink-0 flex-col justify-center leading-none`}
      role="img"
      aria-label="Swayam Cinematic"
    >
      <span className="font-serif text-[20px] leading-[18px] tracking-[0.22em] text-ink-light dark:text-ink-dark">
        SWAYAM
      </span>
      <span className="mt-1 flex items-center gap-2 text-[8px] font-bold leading-[8px] tracking-[0.34em] text-gold-600 dark:text-gold-400">
        <span className="h-px w-7 bg-gold-600 dark:bg-gold-400" />
        CINEMATIC
      </span>
    </div>
  );
}