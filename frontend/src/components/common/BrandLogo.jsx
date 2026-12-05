import { Link } from 'react-router-dom';

export default function BrandLogo({ variant = 'dark', size = 'md' }) {
  const isLight = variant === 'light';
  const boxSize =
    size === 'sm'
      ? 'h-12 w-28'
      : 'h-16 w-36 sm:h-20 sm:w-44';

  return (
    <Link to="/" className="inline-flex items-center group">
      {isLight ? (
        <div
          className={`flex items-center justify-center overflow-hidden rounded-xl bg-ivory/95 px-2 shadow-sm transition-transform duration-300 group-hover:scale-[1.02] ${boxSize}`}
        >
          <img
            src="/images/olivecris-logo.jpg"
            alt="OliveCris — Skincare & Hair Care — Nature Meets Luxury"
            className="h-full w-full object-contain scale-[1.42] mix-blend-multiply"
          />
        </div>
      ) : (
        <div className={`flex items-center justify-center overflow-hidden ${boxSize}`}>
          <img
            src="/images/olivecris-logo.jpg"
            alt="OliveCris — Skincare & Hair Care — Nature Meets Luxury"
            className="h-full w-full object-contain scale-[1.42] mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.46]"
          />
        </div>
      )}
    </Link>
  );
}
