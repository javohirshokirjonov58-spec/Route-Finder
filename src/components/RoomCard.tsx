import { useNavigate } from 'react-router-dom';
import {
  Star,
  Navigation,
  MapPin,
  Layers,
  DoorOpen,
  ArrowRight,
} from 'lucide-react';
import { LOCATION_TYPE_META } from '../data/floors';
import { useGraphStore } from '../store/graphStore';
import { UniversityLocation } from '../types/graph';

interface RoomCardProps {
  location: UniversityLocation;
  compact?: boolean;
}

export function RoomCard({ location, compact = false }: RoomCardProps) {
  const navigate = useNavigate();
  const {
    locations,
    favorites,
    toggleFavorite,
    setTargetId,
    setStartId,
    setSelectedFloor,
    setSelectedLocationId,
    computeRoute,
  } = useGraphStore();

  const meta = LOCATION_TYPE_META[location.type];
  const isFav = favorites.includes(location.id);

  const connectedNodes = location.connections
    .map((id) => locations.find((l) => l.id === id))
    .filter((l): l is UniversityLocation => Boolean(l));

  const connectedCorridors = connectedNodes.filter((n) => n.type === 'corridor');

  // Nearby rooms sharing the same corridor(s) on the same floor
  const nearbyRoomsMap = new Map<string, UniversityLocation>();
  for (const corr of connectedCorridors) {
    for (const cid of corr.connections) {
      if (cid === location.id) continue;
      const sibling = locations.find((l) => l.id === cid);
      if (sibling && sibling.type !== 'corridor') {
        nearbyRoomsMap.set(sibling.id, sibling);
      }
    }
  }
  const nearbyRooms = Array.from(nearbyRoomsMap.values());

  const handleNavigateHere = () => {
    setTargetId(location.id);
    computeRoute('BFS', { autoPlay: true, targetOverride: location.id });
    navigate('/route-finder');
  };

  const handleStartFromHere = () => {
    setStartId(location.id);
    setSelectedFloor(location.floor);
    navigate('/route-finder');
  };

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span style={{ color: meta.color }} className="font-medium">
              {meta.labelUz}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{location.floor}-qavat</span>
            {location.roomNumber && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-300">
                  № {location.roomNumber}
                </span>
              </>
            )}
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-50 mt-1 truncate">
            {location.name}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(location.id)}
          aria-label={
            isFav
              ? `${location.name} ni sevimlilardan olib tashlash`
              : `${location.name} ni sevimlilarga qo‘shish`
          }
          className={`p-2 rounded-lg border transition-colors shrink-0 ${
            isFav
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`} />
        </button>
      </div>

      {location.description && (
        <p className="text-sm text-slate-300 leading-relaxed">
          {location.description}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80 text-xs">
        <div>
          <span className="text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            Qavat
          </span>
          <p className="text-slate-100 font-medium mt-1 tabular-nums">
            {location.floor}-qavat
          </p>
        </div>
        <div>
          <span className="text-slate-400 flex items-center gap-1.5">
            <DoorOpen className="w-3.5 h-3.5 text-slate-500" />
            Xona turi
          </span>
          <p className="text-slate-100 font-medium mt-1">{meta.labelUz}</p>
        </div>
        {!compact && (
          <>
            <div className="col-span-2">
              <span className="text-slate-400">Bog‘langan koridor / tugunlar</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {connectedNodes.length > 0 ? (
                  connectedNodes.map((conn) => (
                    <button
                      key={conn.id}
                      type="button"
                      onClick={() => {
                        setSelectedLocationId(conn.id);
                        setSelectedFloor(conn.floor);
                      }}
                      className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-xs text-slate-200 transition-colors"
                    >
                      {conn.name}
                    </button>
                  ))
                ) : (
                  <span className="text-slate-500">Bog‘lanish mavjud emas</span>
                )}
              </div>
            </div>

            {nearbyRooms.length > 0 && (
              <div className="col-span-2">
                <span className="text-slate-400">Yaqin joylar</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {nearbyRooms.map((near) => (
                    <button
                      key={near.id}
                      type="button"
                      onClick={() => {
                        setSelectedLocationId(near.id);
                        setSelectedFloor(near.floor);
                      }}
                      className="px-2.5 py-1 rounded-md bg-slate-900/70 border border-slate-800/90 hover:border-slate-600 text-xs text-slate-300 transition-colors"
                    >
                      {near.roomNumber ? `${near.roomNumber} · ` : ''}
                      {near.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800/80">
        <button
          type="button"
          onClick={handleNavigateHere}
          className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Bu yerga borish</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={handleStartFromHere}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap"
        >
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <span>Boshlash nuqtasi</span>
        </button>
      </div>
    </div>
  );
}
