
'use client';

import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';
import { Inter } from 'next/font/google';
import { type Locale } from '@/get-dictionary';
import { useLangStore } from '@/store/language';
import React, { useEffect } from 'react';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export default function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Locale };
}>) {
  const { lang, setLang } = useLangStore();

  useEffect(() => {
    if (params.lang && params.lang !== lang) {
      setLang(params.lang);
    }
  }, [params.lang, lang, setLang]);

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
          <title>WanderWise</title>
          <meta name="description" content="Your AI-powered personalized trip planner" />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
