export default function BrandLogo({ className = 'h-10 w-auto' }) {
  return (
    <img
      src="/logo-swayam.svg.svg"
      alt="Swayam Cinematic Videography"
      className={`${className} block object-contain select-none`}
      draggable={false}
    />
  );
}