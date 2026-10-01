import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Spills',
  description: 'A photographic canvas for visual discovery.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
