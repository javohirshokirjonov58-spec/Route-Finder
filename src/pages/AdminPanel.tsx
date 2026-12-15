import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Link2,
  Unlink,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Save,
} from 'lucide-react';
import { LOCATION_TYPE_META } from '../data/floors';
import { useGraphStore } from '../store/graphStore';
import { LocationType, UniversityLocation } from '../types/graph';

export function AdminPanel() {
  const {
    floors,
    locations,
    addFloor,
    deleteFloor,
    addLocation,
    updateLocation,
    deleteLocation,
    addConnection,
    removeConnection,
    resetDemoData,
  } = useGraphStore();

  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Add Floor form
  const [newFloorName, setNewFloorName] = useState('');
  const [newFloorDesc, setNewFloorDesc] = useState('');

  // Add Room form
  const [roomName, setRoomName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [roomFloor, setRoomFloor] = useState<number>(floors[0]?.id ?? 1);
  const [roomType, setRoomType] = useState<LocationType>('classroom');
  const [roomConnectTo, setRoomConnectTo] = useState<string>('corridor_3_east');
  const [roomDesc, setRoomDesc] = useState('');

  // Edit Room state
  const [editingId, setEditingId] = useState<string>(locations[0]?.id ?? '');
  const selectedEditRoom = useMemo(
    () => locations.find((l) => l.id === editingId) ?? locations[0] ?? null,
    [locations, editingId]
  );

  // Connection builder
  const [connA, setConnA] = useState<string>(locations[0]?.id ?? '');
  const [connB, setConnB] = useState<string>(locations[1]?.id ?? '');

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatusMsg({ type, text });
  };

  const handleAddFloor = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFloorName.trim();
    if (!trimmed) {
      showStatus('error', 'Yangi qavat nomini kiriting.');
      return;
    }
    const nextId =
      floors.length > 0 ? Math.max(...floors.map((f) => f.id)) + 1 : 1;
    addFloor({
      id: nextId,
      name: `${nextId}-qavat — ${trimmed}`,
      shortName: `${nextId}-qavat`,
      description:
        newFloorDesc.trim() || `${nextId}-qavatdagi o‘quv va xizmat xonalari.`,
    });
    setNewFloorName('');
    setNewFloorDesc('');
    setRoomFloor(nextId);
    showStatus('success', `${nextId}-qavat muvaffaqiyatli qo‘shildi va saqlandi.`);
  };

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = roomName.trim();
    if (!trimmedName) {
      showStatus('error', 'Xona nomini kiriting.');
      return;
    }

    const slugBase = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const uniqueId = `${slugBase || 'room'}_${Date.now().toString(36).slice(-4)}`;

    const sameFloorCount = locations.filter((l) => l.floor === roomFloor).length;
    const col = sameFloorCount % 5;
    const row = Math.floor(sameFloorCount / 5);

    const newLoc: UniversityLocation = {
      id: uniqueId,
      name: trimmedName,
      floor: roomFloor,
      type: roomType,
      roomNumber: roomNumber.trim() || undefined,
      description: roomDesc.trim() || undefined,
      connections: roomConnectTo ? [roomConnectTo] : [],
      mapBounds: {
        x: 60 + col * 175,
        y: 80 + (row % 3) * 145,
        w: 145,
        h: 100,
      },
      flowPos: {
        x: 80 + col * 180,
        y: (4 - roomFloor) * 240 + row * 110,
      },
    };

    addLocation(newLoc);
    setRoomName('');
    setRoomNumber('');
    setRoomDesc('');
    setEditingId(uniqueId);
    showStatus(
      'success',
      `“${trimmedName}” qo‘shildi va LocalStorage ga saqlandi.`
    );
  };

  const handleCreateConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connA || !connB) {
      showStatus('error', 'Ikkita tugunni tanlang.');
      return;
    }
    if (connA === connB) {
      showStatus('error', 'Bir xil tugunni o‘ziga ulab bo‘lmaydi.');
      return;
    }
    addConnection(connA, connB);
    showStatus('success', 'Ikki tomonlama bog‘lanish yaratildi.');
  };

  const floorRoomsForConnect = locations.filter((l) => l.floor === roomFloor);

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-[1440px] mx-auto">
      {/* Header Banner */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-50">
            Universitet xaritasi va grafini boshqarish (Lokal rejim)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Barcha o‘zgarishlar brauzerning LocalStorage xotirasida saqlanadi va xarita hamda algoritmlarda darhol aks etadi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            showStatus('success', 'Boshlang‘ich demo universitet xaritasi tiklandi.');
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Demo xaritani tiklash</span>
        </button>
      </div>

      {statusMsg && (
        <div
          role="status"
          className={`px-4 py-3 rounded-xl border text-xs flex items-center gap-2.5 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-red-950/40 border-red-500/40 text-red-200'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* 1. Add New Room */}
        <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Yangi xona yoki joy qo‘shish
          </h3>

          <form onSubmit={handleAddRoom} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-room-name"
                  className="block text-slate-400 mb-1"
                >
                  Xona nomi *
                </label>
                <input
                  id="admin-room-name"
                  type="text"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="Masalan: 309-auditoriya"
                  className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-room-number"
                  className="block text-slate-400 mb-1"
                >
                  Xona raqami
                </label>
                <input
                  id="admin-room-number"
                  type="text"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="Masalan: 309"
                  className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-room-floor"
                  className="block text-slate-400 mb-1"
                >
                  Qavat
                </label>
                <select
                  id="admin-room-floor"
                  value={roomFloor}
                  onChange={(e) => {
                    const fId = Number(e.target.value);
                    setRoomFloor(fId);
                    const firstOnFloor = locations.find((l) => l.floor === fId);
                    setRoomConnectTo(firstOnFloor?.id ?? '');
                  }}
                  className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  {floors.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-room-type"
                  className="block text-slate-400 mb-1"
                >
                  Xona turi
                </label>
                <select
                  id="admin-room-type"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value as LocationType)}
                  className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  {(Object.keys(LOCATION_TYPE_META) as LocationType[]).map(
                    (t) => (
                      <option key={t} value={t}>
                        {LOCATION_TYPE_META[t].labelUz}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-room-connect"
                className="block text-slate-400 mb-1"
              >
                Bog‘lanadigan koridor / tugun
              </label>
              <select
                id="admin-room-connect"
                value={roomConnectTo}
                onChange={(e) => setRoomConnectTo(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="">Bog‘lanishsiz (alohida)</option>
                {(floorRoomsForConnect.length > 0
                  ? floorRoomsForConnect
                  : locations
                ).map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.floor}-qavat · {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-room-desc"
                className="block text-slate-400 mb-1"
              >
                Qisqacha tavsif
              </label>
              <input
                id="admin-room-desc"
                type="text"
                value={roomDesc}
                onChange={(e) => setRoomDesc(e.target.value)}
                placeholder="Xona vazifasi yoki sig‘imi..."
                className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Xona qo‘shish va saqlash</span>
            </button>
          </form>
        </section>

        {/* 2. Manage Connections (Edges) & Floors */}
        <div className="space-y-6">
          <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-100">
              Xonalar orasida bog‘lanish yaratish (Edge)
            </h3>
            <form
              onSubmit={handleCreateConnection}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs"
            >
              <div>
                <label htmlFor="conn-a" className="block text-slate-400 mb-1">
                  1-tugun
                </label>
                <select
                  id="conn-a"
                  value={connA}
                  onChange={(e) => setConnA(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#0B1120] border border-slate-700 text-slate-100"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.floor}-q · {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="conn-b" className="block text-slate-400 mb-1">
                  2-tugun
                </label>
                <select
                  id="conn-b"
                  value={connB}
                  onChange={(e) => setConnB(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-[#0B1120] border border-slate-700 text-slate-100"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.floor}-q · {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium transition-colors whitespace-nowrap"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Bog‘lash</span>
              </button>
            </form>
          </section>

          {/* Floor Management */}
          <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-slate-100">
              Qavatlarni boshqarish
            </h3>

            <form
              onSubmit={handleAddFloor}
              className="flex flex-col sm:flex-row gap-2.5 text-xs"
            >
              <label htmlFor="new-floor-name" className="sr-only">
                Yangi qavat nomi
              </label>
              <input
                id="new-floor-name"
                type="text"
                value={newFloorName}
                onChange={(e) => setNewFloorName(e.target.value)}
                placeholder="Yangi qavat nomi (masalan: Laboratoriyalar)"
                className="flex-1 h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Qavat qo‘shish</span>
              </button>
            </form>

            <div className="divide-y divide-slate-800/80 text-xs">
              {floors.map((floor) => {
                const count = locations.filter(
                  (l) => l.floor === floor.id
                ).length;
                return (
                  <div
                    key={floor.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-slate-200 font-medium">
                        {floor.name}
                      </div>
                      <div className="text-slate-500 tabular-nums">
                        {count} ta xona/tugun
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={floors.length <= 1}
                      onClick={() => {
                        deleteFloor(floor.id);
                        showStatus('success', `${floor.shortName} o‘chirildi.`);
                      }}
                      aria-label={`${floor.shortName} ni o‘chirish`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-950/30 disabled:opacity-30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* 3. Edit Existing Room & Remove Connections */}
      <section className="bg-[#111827] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-slate-100">
            Mavjud xonani tahrirlash va bog‘lanishlarni uzish
          </h3>
          <div className="sm:w-72">
            <label htmlFor="edit-room-select" className="sr-only">
              Tahrirlanadigan xonani tanlang
            </label>
            <select
              id="edit-room-select"
              value={selectedEditRoom?.id ?? ''}
              onChange={(e) => setEditingId(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-xs text-slate-100"
            >
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.floor}-qavat · {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedEditRoom && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-slate-800/80 text-xs">
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="edit-name-input"
                  className="block text-slate-400 mb-1"
                >
                  Xona nomi
                </label>
                <input
                  id="edit-name-input"
                  type="text"
                  value={selectedEditRoom.name}
                  onChange={(e) =>
                    updateLocation(selectedEditRoom.id, { name: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-sm text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-type-input"
                    className="block text-slate-400 mb-1"
                  >
                    Xona turi
                  </label>
                  <select
                    id="edit-type-input"
                    value={selectedEditRoom.type}
                    onChange={(e) =>
                      updateLocation(selectedEditRoom.id, {
                        type: e.target.value as LocationType,
                      })
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-slate-100"
                  >
                    {(Object.keys(LOCATION_TYPE_META) as LocationType[]).map(
                      (t) => (
                        <option key={t} value={t}>
                          {LOCATION_TYPE_META[t].labelUz}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-num-input"
                    className="block text-slate-400 mb-1"
                  >
                    Xona raqami
                  </label>
                  <input
                    id="edit-num-input"
                    type="text"
                    value={selectedEditRoom.roomNumber ?? ''}
                    onChange={(e) =>
                      updateLocation(selectedEditRoom.id, {
                        roomNumber: e.target.value,
                      })
                    }
                    className="w-full h-9 px-3 rounded-lg bg-[#0B1120] border border-slate-700 text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <Save className="w-3.5 h-3.5" />
                  O‘zgarishlar avtomatik saqlanmoqda
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const removedName = selectedEditRoom.name;
                    deleteLocation(selectedEditRoom.id);
                    showStatus('success', `“${removedName}” xaritadan o‘chirildi.`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/50 hover:bg-red-900/60 border border-red-500/40 text-red-200 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xonani o‘chirish</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-slate-400 font-medium">
                Joriy bog‘lanishlar ({selectedEditRoom.connections.length} ta)
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {selectedEditRoom.connections.length > 0 ? (
                  selectedEditRoom.connections.map((targetId) => {
                    const target = locations.find((l) => l.id === targetId);
                    if (!target) return null;
                    return (
                      <div
                        key={targetId}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0B1120] border border-slate-800"
                      >
                        <span className="text-slate-200">
                          {target.floor}-qavat · {target.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            removeConnection(selectedEditRoom.id, targetId);
                            showStatus('success', 'Bog‘lanish o‘chirildi.');
                          }}
                          aria-label={`${target.name} bilan bog‘lanishni uzish`}
                          className="inline-flex items-center gap-1 text-red-400 hover:text-red-300"
                        >
                          <Unlink className="w-3.5 h-3.5" />
                          <span>Uzish</span>
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-slate-500 py-3">
                    Bu xona hozircha boshqa tugunlarga ulanmagan.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
