import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { PortalProvider, usePortal } from './context/PortalContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ObituaryDirectoryPage } from './pages/ObituaryDirectoryPage';
import { ObituaryDetailPage } from './pages/ObituaryDetailPage';
import { FuneralServicesPage } from './pages/FuneralServicesPage';
import { NriEmergencyPage } from './pages/NriEmergencyPage';
import { SubmitObituaryWizardPage } from './pages/SubmitObituaryWizardPage';
import { VerificationTrackerPage } from './pages/VerificationTrackerPage';
import { FamilyConsentPage } from './pages/FamilyConsentPage';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AgencyDashboardPage } from './pages/AgencyDashboardPage';
import { AccountDashboardPage } from './pages/AccountDashboardPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const HashSecretRouteHandler: React.FC = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash.startsWith('#/super-admin-console')) {
        navigate('/super-admin-console', { replace: true });
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [navigate]);
  return null;
};

const AppShell: React.FC = () => {
  const { language } = usePortal();
  const langClass = language === 'ml' ? 'lang-ml' : language === 'hi' ? 'lang-hi' : '';

  return (
    <div className={`min-h-screen flex flex-col bg-[#FAF9F6] text-[#1E293B] ${langClass}`}>
      <ScrollToTop />
      <HashSecretRouteHandler />
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Prompt 1 Public Pages (100% Locked) */}
          <Route path="/" element={<HomePage />} />
          <Route path="/obituaries" element={<ObituaryDirectoryPage />} />
          <Route path="/obituary/:slug" element={<ObituaryDetailPage defaultTab="overview" />} />
          <Route path="/memorial/:slug" element={<ObituaryDetailPage defaultTab="tributes" />} />
          <Route path="/live/:slug" element={<ObituaryDetailPage defaultTab="live" />} />
          <Route path="/funeral-services" element={<FuneralServicesPage />} />
          <Route path="/nri-emergency" element={<NriEmergencyPage />} />

          {/* Prompt 2 & 3: 7-Layer Verification Wizard, Tracker, Consent, Agency & Family Dashboards */}
          <Route path="/submit-obituary" element={<SubmitObituaryWizardPage />} />
          <Route path="/verification" element={<VerificationTrackerPage />} />
          <Route path="/consent/:refId" element={<FamilyConsentPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/agency" element={<AgencyDashboardPage />} />
          <Route path="/account" element={<AccountDashboardPage />} />

          {/* 100% Hidden Super Admin Operations Console (Zero public links anywhere) */}
          <Route path="/super-admin-console" element={<AdminDashboardPage />} />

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
