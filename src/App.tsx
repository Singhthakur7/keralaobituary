import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { PortalProvider, usePortal } from './context/PortalContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ObituaryDirectoryPage } from './pages/ObituaryDirectoryPage';
import { ObituaryDetailPage } from './pages/ObituaryDetailPage';
import { FuneralServicesPage } from './pages/FuneralServicesPage';
import { NriEmergencyPage } from './pages/NriEmergencyPage';
import { PortalPlaceholderPage } from './pages/PortalPlaceholderPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { language } = usePortal();
  const langClass = language === 'ml' ? 'lang-ml' : language === 'hi' ? 'lang-hi' : '';

  return (
    <div className={`min-h-screen flex flex-col bg-[#FAF9F6] text-[#1E293B] ${langClass}`}>
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/obituaries" element={<ObituaryDirectoryPage />} />
          <Route path="/obituary/:slug" element={<ObituaryDetailPage defaultTab="overview" />} />
          <Route path="/memorial/:slug" element={<ObituaryDetailPage defaultTab="tributes" />} />
          <Route path="/live/:slug" element={<ObituaryDetailPage defaultTab="live" />} />
          <Route path="/funeral-services" element={<FuneralServicesPage />} />
          <Route path="/nri-emergency" element={<NriEmergencyPage />} />

          {/* Navigation placeholders wired to shared PortalContext for Prompt 2 */}
          <Route path="/submit-obituary" element={<PortalPlaceholderPage routeKey="submit-obituary" />} />
          <Route path="/login" element={<PortalPlaceholderPage routeKey="login" />} />
          <Route path="/admin" element={<PortalPlaceholderPage routeKey="admin" />} />
          <Route path="/agency" element={<PortalPlaceholderPage routeKey="agency" />} />
          <Route path="/account" element={<PortalPlaceholderPage routeKey="account" />} />

          {/* Graceful fallback */}
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <PortalProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </PortalProvider>
  );
}
