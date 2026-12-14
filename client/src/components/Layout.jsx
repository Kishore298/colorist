import { useLocation } from 'react-router-dom';
import { useLenis } from '../hooks/useLenis.js';
import { useSiteSettings } from '../hooks/usePublicApi.js';
import MaintenancePage from '../pages/MaintenancePage.jsx';
import CustomCursor from './CustomCursor.jsx';
import Footer from './Footer.jsx';
import GrainOverlay from './GrainOverlay.jsx';
import Header from './Header.jsx';

export default function Layout({ children }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const { data: settings } = useSiteSettings();

  useLenis(!isAdminRoute);

  if (!isAdminRoute && settings?.maintenanceMode) {
    return (
      <div className="relative min-h-screen bg-suite-bg text-suite-text">
        <GrainOverlay />
        <MaintenancePage settings={settings} />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-suite-bg text-suite-text">
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>
      <GrainOverlay />
      {!isAdminRoute ? <CustomCursor /> : null}
      {!isAdminRoute ? <Header settings={settings} /> : null}
      <main id="main-content" className={`flex-1 ${!isAdminRoute ? 'pt-16' : ''}`}>
        {children}
      </main>
      {!isAdminRoute ? <Footer settings={settings} /> : null}
    </div>
  );
}
