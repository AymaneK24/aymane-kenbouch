import type { Metadata, Viewport } from 'next';
import '@fontsource/geist-sans/400.css';
import '@fontsource/geist-sans/500.css';
import '@fontsource/geist-sans/600.css';
import '@fontsource/geist-sans/700.css';
import '@fontsource/geist-mono/400.css';
import '@fontsource/geist-mono/500.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/caveat/latin-500.css';
import '@fontsource/caveat/latin-600.css';
import 'devicon/devicon.min.css';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Enhance from '@/components/Enhance';
import { PROFILE } from '@/content/site';

export const metadata: Metadata = {
  title: { default: `${PROFILE.name} · ${PROFILE.role}`, template: `%s · ${PROFILE.name}` },
  description: `${PROFILE.name}, ${PROFILE.role}. Graduated from EMI with a ${PROFILE.degree}. Projects, blog, skills and certifications.`,
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#d8c5a5' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="sheet">
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </div>
        <Enhance />
      </body>
    </html>
  );
}
