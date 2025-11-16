import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

export function AppLogo({ className }: { className?: string }) {
  const appLogo = PlaceHolderImages.find(img => img.id === 'app-logo');

  if (!appLogo) {
    // Fallback in case the logo is not found, though it should be.
    return (
       <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        className={cn('h-10 w-10 text-primary', className)}
        fill="currentColor"
      >
        <path d="M62.2,21.8c-6.2-3.8-13.7-3.8-19.9,0C30.9,28.7,23.5,41.2,23.5,55c0,8.3,3.4,15.9,8.9,21.2c-0.2-0.2-0.4-0.4-0.6-0.6 c-5.2-6.1-8.3-13.6-8.3-21.6c0-12.3,6.3-23.4,15.8-29.3C44.9,21,50,18,55.1,18c4.2,0,8.3,1.9,11.5,4.8 C76.5,31.7,82.5,42.8,82.5,55c0,8-3.1,15.5-8.3,21.6c-0.2,0.2-0.4,0.4-0.6,0.6c5.5-5.3,8.9-12.9,8.9-21.2 C86.5,41.2,79.1,28.7,62.2,21.8z" />
        <path d="M50,60c-8.3,0-15,6.7-15,15s6.7,15,15,15s15-6.7,15-15S58.3,60,50,60z" />
      </svg>
    );
  }

  return (
    <Image
      src={appLogo.imageUrl}
      alt="Suryasakshi FPC Logo"
      width={40}
      height={40}
      className={cn('h-10 w-10', className)}
      data-ai-hint={appLogo.imageHint}
    />
  );
}
