export default function BrandLogo({ className = 'h-10 w-auto' }) {
  return (
    <img
      src="/logo-swayam.svg"
      alt="Swayam Cinematic Videography"
      className={`${className} object-contain select-none transition-[filter] duration-200 dark:brightness-0 dark:invert`}
      draggable={false}
    />
  );
}