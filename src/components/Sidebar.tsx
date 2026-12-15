import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Route,
  GitBranch,
  Layers,
  Scale,
  Building2,
  Settings2,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', sublabel: 'Bosh sahifa', icon: LayoutDashboard, exact: true },
  { to: '/map', label: 'University Map', sublabel: 'Universitet xaritasi', icon: Map },
  { to: '/route-finder', label: 'Route Finder', sublabel: 'Yo‘nalish topish', icon: Route },
  { to: '/bfs', label: 'BFS Navigation', sublabel: 'Kenglik bo‘yicha', icon: GitBranch, accent: 'text-cyan-400' },
  { to: '/dfs', label: 'DFS Navigation', sublabel: 'Chuqurlik bo‘yicha', icon: Layers, accent: 'text-purple-400' },
  { to: '/comparison', label: 'Comparison', sublabel: 'BFS vs DFS', icon: Scale },
  { to: '/locations', label: 'Location Details', sublabel: 'Joy ma’lumotlari', icon: Building2 },
  { to: '/admin', label: 'Admin Panel', sublabel: 'Xarita boshqaruvi', icon: Settings2 },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-[#111827] border-r border-slate-800/90 text-slate-200">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800/80 shrink-0">
        <NavLink
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
        >
          <img
            src="/logo.svg"
            alt="UniNavigate logotipi"
            className="w-8 h-8 shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap">
            UniNavigate
          </span>
        </NavLink>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Menyuni yopish"
          className="lg:hidden p-2 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Asosiy navigatsiya" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-300 hover:text-slate-50 hover:bg-slate-800/70 border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? item.accent ?? 'text-indigo-400'
                        : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium leading-tight truncate whitespace-nowrap">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {item.sublabel}
                    </div>
                  </div>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-4 py-3.5 border-t border-slate-800/80 text-xs text-slate-400 leading-relaxed">
        <p className="font-medium text-slate-300">O‘quv prototipi</p>
        <p className="mt-0.5 text-[11px] text-slate-400">
          Demo bino ma’lumotlari graf algoritmlari namoyishi uchun mo‘ljallangan.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Orqa fonni yopish"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
