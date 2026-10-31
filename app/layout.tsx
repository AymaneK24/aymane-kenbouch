import type { Metadata, Viewport } from 'next';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/400-italic.css';
import '@fontsource/source-sans-3/600.css';
import '@fontsource/source-sans-3/700.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/caveat/500.css';
import '@fontsource/caveat/600.css';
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
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Applies the saved light/dark choice before the page paints, so it never flashes the wrong theme.
const THEME = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Enhance />
      </body>
    </html>
  );
}
