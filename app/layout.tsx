import type { Metadata, Viewport } from 'next';
import '@fontsource/hanken-grotesk/latin-400.css';
import '@fontsource/hanken-grotesk/latin-400-italic.css';
import '@fontsource/hanken-grotesk/latin-500.css';
import '@fontsource/hanken-grotesk/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ResumeDialog from '@/components/ResumeDialog';
import { PROFILE } from '@/content/site';

const title = `${PROFILE.name}, ${PROFILE.role}`;
export const metadata: Metadata = {
  title: { default: title, template: `%s | ${PROFILE.name}` },
  description: PROFILE.description,
  openGraph: { title, description: PROFILE.description, type: 'website' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <ResumeDialog />
      </body>
    </html>
  );
}
