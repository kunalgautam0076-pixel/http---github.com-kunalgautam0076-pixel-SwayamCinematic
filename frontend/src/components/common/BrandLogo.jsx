export default function BrandLogo({ className = 'h-10 w-auto' }) {
  return (
    <img
      src="/logo-swayam.svg"
      alt="Swayam Cinematic Videography"
      className={`${className} object-contain select-none`}
      draggable={false}
    />
  );
}