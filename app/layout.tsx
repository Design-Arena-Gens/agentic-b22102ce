import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Agentic YouTube Automation',
  description: 'One-click AI pipeline for YouTube content',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
