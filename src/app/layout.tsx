import type { Metadata } from 'next';
import { Lexend, Oxanium, Russo_One, Space_Grotesk } from 'next/font/google';
import './globals.css';

const lexend = Lexend({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-lexend',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-space-grotesk',
});

const oxanium = Oxanium({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-oxanium',
});

const russoOne = Russo_One({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-russo',
});

export const metadata: Metadata = {
  title: 'SUSTAIN-IQ 2026 — National Level 24-Hour Hackathon',
  description:
    'SUSTAIN-IQ 2026 — National Level 24-Hour Hackathon real-time countdown at Sports Complex, VVCE.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${lexend.variable} ${spaceGrotesk.variable} ${oxanium.variable} ${russoOne.variable}`}
    >
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
