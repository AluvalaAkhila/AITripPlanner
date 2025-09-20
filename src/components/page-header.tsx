import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Github, Shield } from 'lucide-react';
import Link from 'next/link';

export function PageHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="container mx-auto flex items-center justify-between py-6 px-4 md:px-6 relative z-10">
      <Logo />
      <div className="flex items-center gap-4">
        {children}
        <Button variant="ghost" size="icon">
          <Github className="h-5 w-5" />
          <span className="sr-only">GitHub</span>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/admin">
            <Shield className="h-6 w-6" />
            <span className="sr-only">Admin</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
