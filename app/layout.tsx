import type { Metadata, Viewport } from 'next';
import { Space_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import Experience from '@/components/Experience';
import { theme } from '@/lib/theme';
import './globals.css';
import '@/styles/pointer.css';

const sans = Space_Grotesk({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Manikanta · Portfolio',
  description: 'Manikanta: student, aspiring web developer and state-level handball player.',
};
export const viewport: Viewport = { themeColor: theme.void };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <a href="#intro" className="skip-link">Skip to content</a>
        <Experience>{children}</Experience>
      </body>
    </html>
  );
}
