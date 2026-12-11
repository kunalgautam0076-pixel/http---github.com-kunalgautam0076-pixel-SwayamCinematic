export default function BrandLogo({ className = 'h-10 w-auto' }) {
  return (
    <picture className="inline-flex h-full min-w-[176px] items-center" aria-label="Swayam Cinematic">
      <img
        src="/logo-swayam-light.svg"
        alt="Swayam Cinematic"
        className={`${className} block h-11 w-[176px] object-contain object-left select-none dark:hidden`}
        draggable={false}
      />
      <img
        src="/logo-swayam-dark.svg"
        alt=""
        aria-hidden="true"
        className={`${className} hidden h-11 w-[176px] object-contain object-left select-none dark:block`}
        draggable={false}
      />
    </picture>
  );
}