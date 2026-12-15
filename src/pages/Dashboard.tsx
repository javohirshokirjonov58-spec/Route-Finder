import { useNavigate } from 'react-router-dom';
import {
  Map,
  Route,
  GitBranch,
  Layers,
  ArrowRight,
  Star,
  Clock,
  Trash2,
} from 'lucide-react';
import { countUniqueEdges, getLocationMap } from '../algorithms/graphUtils';
import { LOCATION_TYPE_META } from '../data/floors';
import { useGraphStore } from '../store/graphStore';

export function Dashboard() {
  const navigate = useNavigate();
  const {
    floors,
    locations,
    history,
    favorites,
    setSelectedFloor,
    setSelectedLocationId,
    computeRoute,
    clearHistory,
  } = useGraphStore();

  const locMap = getLocationMap(locations);

  const totalFloors = floors.length;
  const totalRooms = locations.filter((l) => l.type !== 'corridor').length;
  const totalCorridors = locations.filter((l) => l.type === 'corridor').length;
  const totalClassrooms = locations.filter((l) => l.type === 'classroom').length;
  const totalEdges = countUniqueEdges(locations);

  const popularIds =
    favorites.length > 0
      ? favorites
      : ['room_305', 'library', 'deans_office', 'lab_302'];
  const popularLocations = popularIds
    .map((id) => locMap[id])
    .filter(Boolean)
    .slice(0, 6);

  const stats = [
    {
      label: 'Jami qavatlar soni',
      value: totalFloors,
      sub: 'Ko‘p qavatli bino',
      accent: 'text-indigo-400',
    },
    {
      label: 'Jami xonalar soni',
      value: totalRooms,
      sub: `${locations.length} ta graf tuguni`,
      accent: 'text-emerald-400',
    },
    {
      label: 'Jami koridorlar soni',
      value: totalCorridors,
      sub: `${totalEdges} ta bog‘lanish qirrasi`,
      accent: 'text-cyan-400',
    },
    {
      label: 'Mavjud auditoriyalar',
      value: totalClassrooms,
      sub: 'O‘quv va ma’ruza xonalari',
      accent: 'text-purple-400',
    },
  ];

  const quickActions = [
    {
      title: 'Xarita ochish',
      desc: 'Qavatlar bo‘ylab 2D xarita va grafni ko‘rish',
      icon: Map,
      accent: 'text-indigo-400',
      onClick: () => navigate('/map'),
    },
    {
      title: 'Yo‘nalish topish',
      desc: 'Xonadan xonaga eng qulay marshrut tuzish',
      icon: Route,
      accent: 'text-emerald-400',
      onClick: () => navigate('/route-finder'),
    },
    {
      title: 'BFS algoritmini sinash',
      desc: 'Queue asosida kenglik bo‘yicha qidirish',
      icon: GitBranch,
      accent: 'text-cyan-400',
      onClick: () => {
        computeRoute('BFS', {
          autoPlay: true,
          startOverride: 'entrance',
          targetOverride: 'room_305',
        });
        navigate('/bfs');
      },
    },
    {
      title: 'DFS algoritmini sinash',
      desc: 'Stack asosida chuqurlik bo‘yicha qidirish',
      icon: Layers,
      accent: 'text-purple-400',
      onClick: () => {
        computeRoute('DFS', {
          autoPlay: true,
          startOverride: 'entrance',
          targetOverride: 'room_305',
        });
        navigate('/dfs');
      },
    },
  ];

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1440px] mx-auto">
      {/* Intro Hero Strip */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 lg:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs text-indigo-400 font-medium">
            Graf ma’lumotlar tuzilmasi · BFS & DFS navigatsiya tizimi
          </p>
          <h2 className="font-display text-xl lg:text-2xl font-bold text-slate-50 [text-wrap:balance]">
            Universitet binosi ichida xonalar va auditoriyalarni tezkor toping
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Har bir xona grafning tuguni (Vertex), koridorlar va zinapoyalar esa qirralari (Edge) sifatida modellashtirilgan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              computeRoute('BFS', {
                autoPlay: true,
                startOverride: 'entrance',
                targetOverride: 'room_305',
              });
              navigate('/route-finder');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <span>Kirish → 305-auditoriya</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/comparison')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium transition-colors whitespace-nowrap"
          >
            <span>Algoritmlarni taqqoslash</span>
          </button>
        </div>
      </section>

      {/* 4 Statistics Cards */}
      <section aria-label="Bino statistikasi" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col justify-between"
          >
            <span className="text-xs font-medium text-slate-400">
              {stat.label}
            </span>
            <div className={`font-display text-3xl font-bold tabular-nums mt-2 ${stat.accent}`}>
              {stat.value}
            </div>
            <span className="text-xs text-slate-500 mt-1.5">{stat.sub}</span>
          </div>
        ))}
      </section>

      {/* Quick Actions */}
      <section aria-label="Tezkor amallar" className="space-y-3">
        <h3 className="font-display text-base font-semibold text-slate-100">
          Tezkor amallar
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.title}
                type="button"
                onClick={act.onClick}
                className="text-left bg-[#111827] hover:bg-slate-800/70 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-4 transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <Icon className={`w-5 h-5 ${act.accent}`} />
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-slate-200 transition-colors" />
                </div>
                <div className="font-display text-sm font-semibold text-slate-100 mt-3">
                  {act.title}
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {act.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Building Overview + Popular & Recent Routes */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Building Floor Overview */}
        <section className="xl:col-span-2 bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-100">
              Universitet binosining umumiy ko‘rinishi
            </h3>
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium whitespace-nowrap"
            >
              Xaritada ko‘rish →
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {floors.map((floor) => {
              const floorNodes = locations.filter((l) => l.floor === floor.id);
              const classrooms = floorNodes.filter((l) => l.type === 'classroom').length;
              const labs = floorNodes.filter((l) => l.type === 'laboratory').length;

              return (
                <div
                  key={floor.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="font-medium text-sm text-slate-100">
                      {floor.name}
                    </div>
                    <p className="text-xs text-slate-400">{floor.description}</p>
                    <div className="text-xs text-slate-500 tabular-nums pt-0.5">
                      <span>{floorNodes.length} ta tugun</span>
                      <span className="mx-1.5">·</span>
                      <span>{classrooms} ta auditoriya</span>
                      <span className="mx-1.5">·</span>
                      <span>{labs} ta laboratoriya</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFloor(floor.id);
                      navigate('/map');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap self-start sm:self-center transition-colors"
                  >
                    {floor.shortName}ni ochish
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Popular / Favorite Locations */}
        <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-100 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              <span>Mashhur va sevimli joylar</span>
            </h3>
          </div>
          <div className="space-y-2">
            {popularLocations.map((loc) => {
              const meta = LOCATION_TYPE_META[loc.type];
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    setSelectedLocationId(loc.id);
                    setSelectedFloor(loc.floor);
                    navigate(`/locations/${loc.id}`);
                  }}
                  className="w-full text-left p-3 rounded-lg bg-[#0B1120] hover:bg-slate-800/80 border border-slate-800 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-100 truncate">
                      {loc.name}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      <span style={{ color: meta.color }}>{meta.labelUz}</span>
                      <span className="mx-1.5">·</span>
                      <span className="tabular-nums">{loc.floor}-qavat</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Route History + Algorithm Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>Oxirgi qidirilgan yo‘nalishlar</span>
            </h3>
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Tozalash</span>
              </button>
            )}
          </div>

          {history.length > 0 ? (
            <div className="divide-y divide-slate-800/80">
              {history.slice(0, 5).map((item) => {
                const startName = locMap[item.startId]?.name ?? item.startId;
                const targetName = locMap[item.targetId]?.name ?? item.targetId;
                return (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="text-slate-200 font-medium truncate">
                        {startName} → {targetName}
                      </div>
                      <div className="text-slate-400 mt-0.5 tabular-nums">
                        <span
                          className={
                            item.algorithm === 'BFS'
                              ? 'text-cyan-400 font-medium'
                              : 'text-purple-400 font-medium'
                          }
                        >
                          {item.algorithm}
                        </span>
                        <span className="mx-1.5">·</span>
                        <span>
                          {item.found
                            ? `${item.pathLength} qirra`
                            : 'Yo‘l topilmadi'}
                        </span>
                        <span className="mx-1.5">·</span>
                        <span>{item.visitedCount} tugun tekshirildi</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        computeRoute(item.algorithm, {
                          autoPlay: true,
                          startOverride: item.startId,
                          targetOverride: item.targetId,
                        });
                        navigate('/route-finder');
                      }}
                      className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 shrink-0 transition-colors"
                    >
                      Qayta ko‘rish
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4">
              Hali yo‘nalish qidirilmagan. Route Finder orqali birinchi marshrutni hisoblang.
            </p>
          )}
        </section>

        <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Algoritmlar haqida qisqacha ma’lumot
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
            <div className="p-4 rounded-lg bg-[#0B1120] border border-cyan-500/25 space-y-1.5">
              <div className="font-display text-sm font-semibold text-cyan-400">
                BFS (Breadth-First Search)
              </div>
              <p className="text-slate-300">
                Queue (FIFO) tuzilmasidan foydalanib tugunlarni darajama-daraja tekshiradi.
                Vaznsiz grafda eng kam qirrali yo‘lni kafolatlaydi.
              </p>
              <p className="font-mono text-slate-400 pt-1">Vaqt: O(V + E)</p>
            </div>

            <div className="p-4 rounded-lg bg-[#0B1120] border border-purple-500/25 space-y-1.5">
              <div className="font-display text-sm font-semibold text-purple-400">
                DFS (Depth-First Search)
              </div>
              <p className="text-slate-300">
                Stack (LIFO) yordamida bir yo‘nalishda oxirigacha kirib boradi va berk
                ko‘chaga kirganda orqaga qaytadi. Eng qisqa yo‘lni kafolatlamaydi.
              </p>
              <p className="font-mono text-slate-400 pt-1">Vaqt: O(V + E)</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
