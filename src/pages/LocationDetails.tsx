import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, Star } from 'lucide-react';
import { RoomCard } from '../components/RoomCard';
import { LOCATION_TYPE_META } from '../data/floors';
import { useGraphStore } from '../store/graphStore';

export function LocationDetails() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const {
    floors,
    locations,
    favorites,
    selectedLocationId,
    setSelectedLocationId,
    setSelectedFloor,
  } = useGraphStore();

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (id && locations.some((l) => l.id === id)) {
      setSelectedLocationId(id);
    }
  }, [id, locations, setSelectedLocationId]);

  const activeLocation =
    locations.find((l) => l.id === (id ?? selectedLocationId)) ??
    locations.find((l) => l.id === 'room_305') ??
    locations[0] ??
    null;

  const filtered = locations.filter((l) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      (l.roomNumber && l.roomNumber.toLowerCase().includes(q)) ||
      LOCATION_TYPE_META[l.type].labelUz.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1440px] mx-auto">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Directory by Floor */}
        <div className="xl:col-span-5 bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="relative">
            <label htmlFor="loc-dir-search" className="sr-only">
              Xona ma’lumotlarini qidirish
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="loc-dir-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Xona yoki tur bo‘yicha qidirish..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="max-h-[560px] overflow-y-auto space-y-4 pr-1">
            {floors.map((floor) => {
              const items = filtered.filter((l) => l.floor === floor.id);
              if (items.length === 0) return null;
              return (
                <div key={floor.id} className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-400 px-2">
                    {floor.name}
                  </div>
                  <div className="space-y-1">
                    {items.map((loc) => {
                      const meta = LOCATION_TYPE_META[loc.type];
                      const isActive = activeLocation?.id === loc.id;
                      const isFav = favorites.includes(loc.id);
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => {
                            setSelectedLocationId(loc.id);
                            setSelectedFloor(loc.floor);
                            navigate(`/locations/${loc.id}`);
                          }}
                          className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 transition-colors ${
                            isActive
                              ? 'bg-indigo-600/15 border-indigo-500/40 text-white'
                              : 'bg-[#0B1120] border-slate-800/80 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-medium truncate">
                              {loc.name}
                            </div>
                            <div
                              style={{ color: meta.color }}
                              className="text-[11px] mt-0.5"
                            >
                              {meta.labelUz}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {isFav && (
                              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                            )}
                            {loc.roomNumber && (
                              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                                {loc.roomNumber}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-xs text-red-400 text-center py-6">
                Qidiruv bo‘yicha xona topilmadi.
              </p>
            )}
          </div>
        </div>

        {/* Active Room Inspector */}
        <div className="xl:col-span-7">
          {activeLocation ? (
            <RoomCard location={activeLocation} />
          ) : (
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 text-sm text-slate-400">
              Ma’lumot ko‘rsatish uchun chap ro‘yxatdan xonani tanlang.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
