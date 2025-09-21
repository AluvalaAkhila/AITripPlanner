import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Github, Shield } from 'lucide-react';
import Link from 'next/link';
import { LanguageSelector } from './language-selector';
import type { Dictionary } from '@/get-dictionary';

export function PageHeader({ dictionary }: { dictionary: Dictionary['header'] }) {
  return (
    <header className="container mx-auto flex items-center justify-between py-6 px-4 md:px-6 relative z-10">
      <Logo />
      <div className="flex items-center gap-4">
        <LanguageSelector />
        <Button variant="ghost">{dictionary.login}</Button>
        <Button asChild variant="ghost" size="icon">
          <Link href="https://github.com/Firebase/studio-apps" target="_blank">
            <Github className="h-5 w-5" />
            <span className="sr-only">GitHub</span>
          </Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/admin" className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            <span>Admin</span>
          </Link>
        </Button>
      </div>
    </header>
  );
}
