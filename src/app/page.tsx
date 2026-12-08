import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import ActiveRoles from '@/components/ActiveRoles';
import Projects from '@/components/Projects';
import CapabilitiesStudio from '@/components/CapabilitiesStudio';
import About from '@/components/About';
import Blog from '@/components/Blog';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';
import ErrorBoundary from '@/components/ErrorBoundary';

export default function Home() {
  return (
    <>
      <a href="#main-content" className="skip-nav">Skip to main content</a>
      <Navbar />
      <main id="main-content">
        <ErrorBoundary><Hero id="hero" /></ErrorBoundary>
        <ErrorBoundary><ActiveRoles /></ErrorBoundary>
        <ErrorBoundary><Projects /></ErrorBoundary>
        <ErrorBoundary><CapabilitiesStudio /></ErrorBoundary>
        <ErrorBoundary><About /></ErrorBoundary>
        <ErrorBoundary><Blog /></ErrorBoundary>
        <ErrorBoundary><Contact /></ErrorBoundary>
      </main>
      <Footer />
      <ScrollToTop />
    </>
  );
}
