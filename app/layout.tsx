import type { Metadata } from 'next';
import { Frank_Ruhl_Libre, Heebo, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const frankRuhl = Frank_Ruhl_Libre({
  subsets: ['hebrew', 'latin'],
  weight: ['500', '700'],
  variable: '--font-frank-ruhl',
  display: 'swap',
});

const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heebo',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SofiPsico Journal — היומן הטיפולי השלם',
  description:
    'מרחב כתיבה טיפולית, ויסות רגשי ומעקב פסיכולוגי מבוסס מחקר בעברית: תיעוד מחשבות CBT, כתיבה אקספרסיבית, מצפן ערכים ACT וכלים סומטיים.',
  openGraph: {
    title: 'SofiPsico Journal — היומן הטיפולי השלם',
    description:
      'מרחב כתיבה טיפולית, ויסות רגשי ומעקב פסיכולוגי מבוסס מחקר בעברית.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SofiPsico Journal — היומן הטיפולי השלם',
    description:
      'מרחב כתיבה טיפולית, ויסות רגשי ומעקב פסיכולוגי מבוסס מחקר בעברית.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${frankRuhl.variable} ${heebo.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-[#FAF9F6] text-[#1C1917]">
        {children}
      </body>
    </html>
  );
}
