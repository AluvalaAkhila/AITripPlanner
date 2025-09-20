import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';
import { Inter } from 'next/font/google';
import { getDictionary, type Locale } from '@/get-dictionary';
import { useLangStore } from '@/store/language';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'WanderWise',
  description: 'Your AI-powered personalized trip planner',
};

export default function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale };
}>) {
  const lang = useLangStore.getState().lang;
  const dictionary = getDictionary(lang);

  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {React.cloneElement(children as React.ReactElement, { dictionary })}
        <Toaster />
      </body>
    </html>
  );
}
