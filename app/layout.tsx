import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Work_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const workSans = Work_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Pathfinder — Job Search Assistant',
  description:
    'Plan career paths, manage your application pipeline, research companies, find work emails from LinkedIn, prepare for interviews, and compare job offers.',
  openGraph: {
    title: 'Pathfinder — Job Search Assistant',
    description:
      'Plan career paths, manage your application pipeline, research companies, find work emails from LinkedIn, prepare for interviews, and compare job offers.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pathfinder — Job Search Assistant',
    description:
      'Plan career paths, manage your application pipeline, research companies, find work emails from LinkedIn, prepare for interviews, and compare job offers.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${workSans.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-[#FBF9F7] text-black antialiased selection:bg-[#FFE166] selection:text-black"
      >
        {children}
      </body>
    </html>
  );
}
