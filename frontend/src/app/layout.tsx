import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'MentorSpace | 1-on-1 Mentorship', description: 'Private mentorship with shared coding, chat and video.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
