import image_7da84b5fd9027eb803db5258e7e18b2f8d268dc0 from 'figma:asset/7da84b5fd9027eb803db5258e7e18b2f8d268dc0.png';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function Header() {
  return (
    <header className="px-8 py-6 flex items-start justify-between">
      {/* Logo */}
      <div className="flex items-center">
        <ImageWithFallback
          src={image_7da84b5fd9027eb803db5258e7e18b2f8d268dc0}
          alt="NEXTGEN Logo"
          className="h-16 w-auto object-contain"
        />
      </div>

      {/* User Profile */}
      <div className="flex flex-col items-center">
        <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-[#5BA5A8] mb-1">
          <span>NV</span>
        </div>
      </div>
    </header>
  );
}