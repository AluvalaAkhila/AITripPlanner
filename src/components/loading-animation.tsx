
import { Logo } from '@/components/logo';

export function LoadingAnimation() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 text-center">
        <Logo />
        <p className="font-headline text-2xl text-foreground">
          Crafting your perfect adventure...
        </p>
        <div className="flex items-center justify-center gap-2">
          <span className="h-3 w-3 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]"></span>
          <span className="h-3 w-3 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]"></span>
          <span className="h-3 w-3 animate-bounce rounded-full bg-primary"></span>
        </div>
      </div>
    </div>
  );
}
