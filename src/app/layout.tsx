
'use client';

import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';
import { Inter } from 'next/font/google';
import { getDictionary, type Locale } from '@/get-dictionary';
import { useLangStore } from '@/store/language';
import React, { useEffect, useState } from 'react';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

function RootLayoutContent({
    children,
    lang,
} : {
    children: React.ReactNode,
    lang: Locale,
}) {
    const [dictionary, setDictionary] = useState<any>(null);

    useEffect(() => {
        getDictionary(lang).then((dict) => {
            setDictionary(dict);
        });
    }, [lang]);

    if (!dictionary) {
        return null; // Or a loading spinner
    }

    const childrenWithProps = React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
            return React.cloneElement(child, { dictionary } as {
                dictionary: any;
            });
        }
        return child;
    });

    return <>{childrenWithProps}</>;
}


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
        <RootLayoutContent lang={lang}>
            {children}
        </RootLayoutContent>
        <Toaster />
      </body>
    </html>
  );
}
