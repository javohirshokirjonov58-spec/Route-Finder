import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AdminPanel } from './pages/AdminPanel';
import { BFSPage } from './pages/BFSPage';
import { Comparison } from './pages/Comparison';
import { Dashboard } from './pages/Dashboard';
import { DFSPage } from './pages/DFSPage';
import { LocationDetails } from './pages/LocationDetails';
import { RouteFinder } from './pages/RouteFinder';
import { UniversityMap } from './pages/UniversityMap';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <div className="min-h-screen flex bg-[#0B1120] text-slate-100">
          <Sidebar
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
          <div className="flex-1 min-w-0 flex flex-col">
            <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
            <main className="flex-1 min-w-0">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/map" element={<UniversityMap />} />
                <Route path="/route-finder" element={<RouteFinder />} />
                <Route path="/bfs" element={<BFSPage />} />
                <Route path="/dfs" element={<DFSPage />} />
                <Route path="/comparison" element={<Comparison />} />
                <Route path="/locations" element={<LocationDetails />} />
                <Route path="/locations/:id" element={<LocationDetails />} />
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </MotionConfig>
  );
}
