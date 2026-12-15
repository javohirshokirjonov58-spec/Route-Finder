import { useState } from 'react';
import { Search, AlertCircle } from 'lucide-react';
import { MapView } from '../components/MapView';
import { RoomCard } from '../components/RoomCard';
import { LOCATION_TYPE_META } from '../data/floors';
import { useGraphStore } from '../store/graphStore';
import { LocationType } from '../types/graph';

export function UniversityMap() {
  const {
    locations,
    selectedFloor,
    selectedLocationId,
    setSelectedFloor,
    setSelectedLocationId,
  } = useGraphStore();

  const [filterText, setFilterText] = useState('');
  const [typeFilter, setTypeFilter] = useState<LocationType | 'all'>('all');

  const selectedLocation =
    locations.find((l) => l.id === selectedLocationId) ?? locations[0] ?? null;

  const filteredRooms = locations.filter((l) => {
    const matchesText =
      !filterText.trim() ||
      l.name.toLowerCase().includes(filterText.trim().toLowerCase()) ||
      (l.roomNumber &&
        l.roomNumber.toLowerCase().includes(filterText.trim().toLowerCase()));
    const matchesType = typeFilter === 'all' || l.type === typeFilter;
    return matchesText && matchesType;
  });

  return (
    <div className="p-4 lg:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Search & Type Filter Strip */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="map-room-filter" className="sr-only">
            Xona nomi bo‘yicha qidirish
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="map-room-filter"
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Xona nomi yoki raqami (masalan: 305, kutubxona)..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <label htmlFor="map-type-filter" className="text-xs text-slate-400">
            Joy turi:
          </label>
          <select
            id="map-type-filter"
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as LocationType | 'all')
            }
            className="h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Barcha turlar ({locations.length})</option>
            {(Object.keys(LOCATION_TYPE_META) as LocationType[]).map((type) => (
              <option key={type} value={type}>
                {LOCATION_TYPE_META[type].labelUz} ({LOCATION_TYPE_META[type].labelEn})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Workspace: Interactive 2D Map / React Flow + Room Details */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-4">
          <MapView defaultMode="2d" />

          {/* All 10 Location Types Legend */}
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
            <h2 className="text-xs font-semibold text-slate-300 mb-2.5">
              Xarita shartli belgilari (10 ta joy turi)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
              {(Object.keys(LOCATION_TYPE_META) as LocationType[]).map((t) => {
                const meta = LOCATION_TYPE_META[t];
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      setTypeFilter((prev) => (prev === t ? 'all' : t))
                    }
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                      typeFilter === t
                        ? 'bg-slate-800 border-indigo-500/60 text-white'
                        : 'bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span className="truncate">{meta.labelUz}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-4">
          {selectedLocation ? (
            <RoomCard location={selectedLocation} />
          ) : (
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 text-sm text-slate-400">
              Ma’lumotlarini ko‘rish uchun xaritadagi istalgan xonani bosing.
            </div>
          )}

          {/* Filtered Room Directory */}
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-semibold text-slate-200">
                Xonalar ro‘yxati
              </h3>
              <span className="font-mono tabular-nums text-slate-400">
                {filteredRooms.length} ta joy
              </span>
            </div>

            {filteredRooms.length > 0 ? (
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70 pr-1">
                {filteredRooms.map((loc) => {
                  const meta = LOCATION_TYPE_META[loc.type];
                  const active = loc.id === selectedLocationId;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setSelectedLocationId(loc.id);
                        if (loc.floor !== selectedFloor) {
                          setSelectedFloor(loc.floor);
                        }
                      }}
                      className={`w-full text-left py-2.5 px-2.5 rounded-md flex items-center justify-between gap-2 text-xs transition-colors ${
                        active
                          ? 'bg-indigo-600/15 text-indigo-200'
                          : 'hover:bg-slate-800/60 text-slate-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate">{loc.name}</div>
                        <div className="text-[11px] text-slate-400">
                          <span style={{ color: meta.color }}>{meta.labelUz}</span>
                          <span className="mx-1">·</span>
                          <span className="tabular-nums">{loc.floor}-qavat</span>
                        </div>
                      </div>
                      {loc.roomNumber && (
                        <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                          {loc.roomNumber}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-red-300 flex flex-col items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span>Qidiruv shartiga mos xona topilmadi.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
