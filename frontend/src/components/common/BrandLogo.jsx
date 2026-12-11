export default function BrandLogo({ className = 'h-10 w-auto' }) {
  return (
    <picture className="inline-flex items-center shrink-0" aria-label="Swayam Cinematic">
      <source srcSet="/logo-swayam-dark.svg" media="(prefers-color-scheme: dark)" />
      <img
        src="/logo-swayam-light.svg"
        alt="Swayam Cinematic"
        className={`${className} block object-contain select-none dark:hidden`}
        draggable={false}
      />
      <img
        src="/logo-swayam-dark.svg"
        alt=""
        aria-hidden="true"
        className={`${className} hidden object-contain select-none dark:block`}
        draggable={false}
      />
    </picture>
  );
}