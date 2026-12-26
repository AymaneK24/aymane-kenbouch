import type { Metadata, Viewport } from 'next';
import '@fontsource/schibsted-grotesk/latin-400.css';
import '@fontsource/schibsted-grotesk/latin-400-italic.css';
import '@fontsource/schibsted-grotesk/latin-600.css';
import '@fontsource/schibsted-grotesk/latin-700.css';
import '@fontsource/geist-mono/latin-400.css';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { PROFILE } from '@/content/site';

const title = `${PROFILE.name}, ${PROFILE.role}`;
export const metadata: Metadata = {
  title: { default: title, template: `%s | ${PROFILE.name}` },
  description: PROFILE.intro,
  openGraph: { title, description: PROFILE.intro, type: 'website' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#bab9cb' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
