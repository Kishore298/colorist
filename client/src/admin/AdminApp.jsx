import { Helmet } from 'react-helmet-async';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminProvider, useAdmin } from './AdminContext.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import AdminAboutPage from './pages/AdminAboutPage.jsx';
import AdminEnquiriesPage from './pages/AdminEnquiriesPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminLookLabPage from './pages/AdminLookLabPage.jsx';
import AdminMediaPage from './pages/AdminMediaPage.jsx';
import AdminOverviewPage from './pages/AdminOverviewPage.jsx';
import AdminPipelineTestimonialsPage from './pages/AdminPipelineTestimonialsPage.jsx';
import AdminProjectsPage from './pages/AdminProjectsPage.jsx';
import AdminSettingsPage from './pages/AdminSettingsPage.jsx';
import AdminShowreelsHomePage from './pages/AdminShowreelsHomePage.jsx';

function AdminRoutesGate() {
  const { user, authLoading } = useAdmin();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-suite-bg font-mono text-xs uppercase tracking-[0.2em] text-suite-muted">
        Verifying suite session...
      </div>
    );
  }

  if (!user || user.mustChangePassword) {
    return <AdminLoginPage />;
  }

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<AdminOverviewPage />} />
        <Route path="projects" element={<AdminProjectsPage />} />
        <Route path="look-lab" element={<AdminLookLabPage />} />
        <Route path="showreels" element={<AdminShowreelsHomePage />} />
        <Route path="about" element={<AdminAboutPage />} />
        <Route path="pipeline" element={<AdminPipelineTestimonialsPage />} />
        <Route path="enquiries" element={<AdminEnquiriesPage />} />
        <Route path="media" element={<AdminMediaPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}

export default function AdminApp() {
  return (
    <AdminProvider>
      <Helmet>
        <title>Suite Admin | Chittacang Vijayadas</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <AdminRoutesGate />
    </AdminProvider>
  );
}
