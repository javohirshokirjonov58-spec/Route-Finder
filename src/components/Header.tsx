import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Navigation, AlertCircle } from 'lucide-react';
import { useGraphStore } from '../store/graphStore';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard · Umumiy ko‘rinish',
  '/map': 'University Map · Interaktiv xarita',
  '/route-finder': 'Route Finder · Yo‘nalish topish',
  '/bfs': 'BFS Navigation · Kenglik bo‘yicha qidirish',
  '/dfs': 'DFS Navigation · Chuqurlik bo‘yicha qidirish',
  '/comparison': 'Comparison · BFS va DFS taqqoslash',
  '/locations': 'Location Details · Xona ma’lumotlari',
  '/admin': 'Admin Panel · Xarita boshqaruvi',
};

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { locations, setSelectedLocationId, setSelectedFloor, setTargetId } =
    useGraphStore();

  const [query, setQuery] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);

  const pageTitle =
    ROUTE_TITLES[pathname] ??
    (pathname.startsWith('/locations')
      ? 'Location Details · Xona ma’lumotlari'
      : 'UniNavigate');

  const matchingLocations = query.trim()
    ? locations
        .filter((l) => {
          const q = query.trim().toLowerCase();
          return (
            l.name.toLowerCase().includes(q) ||
            (l.roomNumber && l.roomNumber.toLowerCase().includes(q)) ||
            l.id.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];

  const handleSelectLocation = (locId: string) => {
    const loc = locations.find((l) => l.id === locId);
    if (!loc) return;
    setSelectedLocationId(loc.id);
    setSelectedFloor(loc.floor);
    setTargetId(loc.id);
    setQuery('');
    setSearchError(null);
    if (pathname !== '/map' && !pathname.startsWith('/locations')) {
      navigate(`/locations/${loc.id}`);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchError('Qidirish uchun xona nomi yoki raqamini kiriting.');
      return;
    }
    if (matchingLocations.length === 0) {
      setSearchError(`“${trimmed}” bo‘yicha xona yoki joy topilmadi.`);
      return;
    }
    handleSelectLocation(matchingLocations[0].id);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-800/90 px-4 lg:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Navigatsiyani ochish"
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-display text-sm sm:text-base font-semibold text-slate-100 truncate">
          {pageTitle}
        </h1>
      </div>

      <div className="relative flex-1 max-w-md hidden sm:block">
        <form onSubmit={handleSearchSubmit} className="relative">
          <label htmlFor="global-room-search" className="sr-only">
            Xona yoki auditoriya qidirish
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="global-room-search"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (searchError) setSearchError(null);
            }}
            placeholder="Xona qidirish (masalan: 305, kutubxona)..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#111827] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </form>

        {query.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 bg-[#111827] border border-slate-800 rounded-lg shadow-xl overflow-hidden z-50">
            {matchingLocations.length > 0 ? (
              <ul role="listbox" aria-label="Qidiruv natijalari">
                {matchingLocations.map((loc) => (
                  <li key={loc.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectLocation(loc.id)}
                      className="w-full text-left px-3.5 py-2.5 text-sm hover:bg-slate-800/80 flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="text-slate-100 font-medium truncate">
                        {loc.name}
                      </span>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">
                        {loc.floor}-qavat
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-3.5 py-3 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Bunday xona yoki joy topilmadi.</span>
              </div>
            )}
          </div>
        )}

        {searchError && query.trim().length === 0 && (
          <div className="absolute left-0 right-0 mt-1.5 px-3 py-2 rounded-lg bg-red-950/90 border border-red-500/40 text-xs text-red-200 flex items-center gap-2 z-50">
            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span>{searchError}</span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => navigate('/route-finder')}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
      >
        <Navigation className="w-3.5 h-3.5" />
        <span>Yo‘nalish topish</span>
      </button>
    </header>
  );
}
