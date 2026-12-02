/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { RegistrationPage } from './pages/RegistrationPage';
import { DonationPage } from './pages/DonationPage';
import { MediaNewsPage } from './pages/MediaNewsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function RouterShell() {
  const { route } = useApp();

  const renderPage = () => {
    switch (route) {
      case '/about':
        return <AboutPage />;
      case '/event':
        return <EventDetailsPage />;
      case '/register':
        return <RegistrationPage />;
      case '/donate':
        return <DonationPage />;
      case '/media':
        return <MediaNewsPage />;
      case '/admin':
        return <AdminDashboardPage />;
      case '/':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EC] text-[#102B22]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      {route !== '/admin' && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <RouterShell />
    </AppProvider>
  );
}
