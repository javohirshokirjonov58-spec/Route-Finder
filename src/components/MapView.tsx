import React, { useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  Position,
  Handle,
  NodeProps,
  MarkerType,
} from '@xyflow/react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  RotateCcw,
  Layers,
  Network,
} from 'lucide-react';
import { LOCATION_TYPE_META } from '../data/floors';
import { getNodeStateAtStep } from '../algorithms/graphUtils';
import { useGraphStore } from '../store/graphStore';
import { NodeVisualState, UniversityLocation } from '../types/graph';

interface UniNodeData extends Record<string, unknown> {
  location: UniversityLocation;
  visualState: NodeVisualState;
  isSelected: boolean;
  isStart: boolean;
  isTarget: boolean;
}

const VISUAL_COLORS: Record<
  NodeVisualState,
  { border: string; bg: string; text: string; badge: string }
> = {
  unvisited: {
    border: '#334155',
    bg: '#111827',
    text: '#CBD5E1',
    badge: 'Tekshirilmagan',
  },
  current: {
    border: '#F59E0B',
    bg: '#451A03',
    text: '#FDE68A',
    badge: 'Tekshirilmoqda',
  },
  queued: {
    border: '#3B82F6',
    bg: '#172554',
    text: '#BFDBFE',
    badge: 'Navbat/Stek',
  },
  visited: {
    border: '#22C55E',
    bg: '#052E16',
    text: '#BBF7D0',
    badge: 'Tekshirilgan',
  },
  path: {
    border: '#EF4444',
    bg: '#450A0A',
    text: '#FECACA',
    badge: 'Yakuniy yo‘l',
  },
};

function UniGraphNode({ data }: NodeProps<Node<UniNodeData>>) {
  const { location, visualState, isSelected, isStart, isTarget } = data;
  const style = VISUAL_COLORS[visualState];
  const typeMeta = LOCATION_TYPE_META[location.type];

  return (
    <div
      style={{
        borderColor: isSelected ? '#6366F1' : style.border,
        backgroundColor: style.bg,
      }}
      className={`px-3 py-2 rounded-lg border-2 min-w-[140px] max-w-[175px] shadow-md transition-colors ${
        isSelected ? 'ring-2 ring-indigo-500/50' : ''
      }`}
    >
      <Handle type="target" position={Position.Top} className="!opacity-0" />
      <div className="flex items-center justify-between gap-1 text-[10px]">
        <span style={{ color: typeMeta.color }} className="font-semibold">
          {location.floor}-qavat · {typeMeta.labelUz}
        </span>
        {(isStart || isTarget) && (
          <span className="font-mono font-bold text-slate-100">
            {isStart ? 'BOSHLASH' : 'MANZIL'}
          </span>
        )}
      </div>
      <div
        style={{ color: style.text }}
        className="text-xs font-semibold truncate mt-0.5"
      >
        {location.name}
      </div>
      <Handle type="source" position={Position.Bottom} className="!opacity-0" />
    </div>
  );
}

const nodeTypes = { uniNode: UniGraphNode };

interface MapViewProps {
  defaultMode?: '2d' | 'flow';
  heightClass?: string;
  showAllFloorsInFlow?: boolean;
}

export function MapView({
  defaultMode = '2d',
  heightClass = 'h-[300px] sm:h-[440px] lg:h-[540px]',
  showAllFloorsInFlow = true,
}: MapViewProps) {
  const {
    floors,
    locations,
    selectedFloor,
    selectedLocationId,
    startId,
    targetId,
    result,
    currentStepIndex,
    setSelectedFloor,
    setSelectedLocationId,
  } = useGraphStore();

  const [viewMode, setViewMode] = useState<'2d' | 'flow'>(defaultMode);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 2D SVG Pan & Zoom state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const activeStep =
    result && result.steps.length > 0
      ? result.steps[Math.min(currentStepIndex, result.steps.length - 1)]
      : null;

  const isCompleted =
    Boolean(result?.found) &&
    Boolean(result && currentStepIndex >= result.steps.length - 1);

  const finalPath = result?.path ?? [];

  const isPathEdge = (u: string, v: string) => {
    const pathToCheck = isCompleted
      ? finalPath
      : activeStep?.currentPath ?? [];
    for (let i = 0; i < pathToCheck.length - 1; i++) {
      if (
        (pathToCheck[i] === u && pathToCheck[i + 1] === v) ||
        (pathToCheck[i] === v && pathToCheck[i + 1] === u)
      ) {
        return true;
      }
    }
    return false;
  };

  // Nodes and edges for 2D Floorplan (current floor)
  const floorLocations = useMemo(
    () => locations.filter((l) => l.floor === selectedFloor),
    [locations, selectedFloor]
  );

  const floorEdges = useMemo(() => {
    const floorIds = new Set(floorLocations.map((l) => l.id));
    const seen = new Set<string>();
    const pairs: { a: UniversityLocation; b: UniversityLocation }[] = [];

    for (const loc of floorLocations) {
      for (const target of loc.connections) {
        if (!floorIds.has(target)) continue;
        const key = [loc.id, target].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);
        const targetLoc = floorLocations.find((l) => l.id === target);
        if (targetLoc) pairs.push({ a: loc, b: targetLoc });
      }
    }
    return pairs;
  }, [floorLocations]);

  // React Flow Nodes & Edges (All floors or selected floor)
  const { rfNodes, rfEdges } = useMemo(() => {
    const visibleLocs = showAllFloorsInFlow
      ? locations
      : locations.filter((l) => l.floor === selectedFloor);
    const visibleIds = new Set(visibleLocs.map((l) => l.id));

    const nodes: Node<UniNodeData>[] = visibleLocs.map((loc) => ({
      id: loc.id,
      type: 'uniNode',
      position: loc.flowPos,
      data: {
        location: loc,
        visualState: getNodeStateAtStep(
          loc.id,
          activeStep,
          finalPath,
          isCompleted
        ),
        isSelected: selectedLocationId === loc.id,
        isStart: startId === loc.id,
        isTarget: targetId === loc.id,
      },
    }));

    const seen = new Set<string>();
    const edges: Edge[] = [];
    for (const loc of visibleLocs) {
      for (const target of loc.connections) {
        if (!visibleIds.has(target)) continue;
        const key = [loc.id, target].sort().join('--');
        if (seen.has(key)) continue;
        seen.add(key);

        const onPath = isPathEdge(loc.id, target);
        const crossFloor =
          locations.find((l) => l.id === target)?.floor !== loc.floor;

        edges.push({
          id: key,
          source: loc.id,
          target,
          animated: onPath,
          markerEnd: onPath
            ? { type: MarkerType.ArrowClosed, color: '#EF4444' }
            : undefined,
          style: {
            stroke: onPath
              ? isCompleted
                ? '#EF4444'
                : '#F59E0B'
              : crossFloor
              ? '#6366F1'
              : '#334155',
            strokeWidth: onPath ? 3 : 1.5,
            strokeDasharray: crossFloor && !onPath ? '5 4' : undefined,
          },
        });
      }
    }

    return { rfNodes: nodes, rfEdges: edges };
  }, [
    locations,
    selectedFloor,
    showAllFloorsInFlow,
    activeStep,
    finalPath,
    isCompleted,
    selectedLocationId,
    startId,
    targetId,
  ]);

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-room-node="true"]')) return;
    setDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!dragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setDragging(false);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div
      data-testid="map-container"
      className={`${
        isFullscreen
          ? 'fixed inset-4 z-50 h-auto'
          : `relative ${heightClass}`
      } bg-[#0B1120] border border-slate-800 rounded-xl flex flex-col overflow-hidden`}
    >
      {/* Top Map Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#111827] border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          {floors.map((floor) => {
            const hasRouteNodes =
              result?.found &&
              result.path.some(
                (id) => locations.find((l) => l.id === id)?.floor === floor.id
              );
            return (
              <button
                key={floor.id}
                type="button"
                onClick={() => setSelectedFloor(floor.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedFloor === floor.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {floor.shortName}
                {hasRouteNodes ? ' · Yo‘l' : ''}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-0.5 rounded-lg bg-[#0B1120] border border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === '2d'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>2D Xarita</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('flow')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'flow'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Graf (React Flow)</span>
            </button>
          </div>

          {viewMode === '2d' && (
            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}
                aria-label="Xaritani kattalashtirish"
                className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
                aria-label="Xaritani kichraytirish"
                className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetView}
                aria-label="Xarita o‘lchamini tiklash"
                className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            aria-label={isFullscreen ? 'To‘liq ekrandan chiqish' : 'To‘liq ekran'}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="relative flex-1 min-h-0">
        {viewMode === '2d' ? (
          <svg
            data-testid="floorplan-svg"
            viewBox="0 0 1000 560"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className={`w-full h-full select-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <defs>
              <pattern
                id="grid-pattern"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#1E293B"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <rect width="1000" height="560" fill="#0B1120" />
            <rect width="1000" height="560" fill="url(#grid-pattern)" />

            <g
              transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
              style={{ transformOrigin: '500px 280px' }}
            >
              {/* Building Exterior Shell */}
              <rect
                x="24"
                y="40"
                width="952"
                height="492"
                rx="14"
                fill="#0F172A"
                fillOpacity="0.65"
                stroke="#1E293B"
                strokeWidth="2"
              />
              <text
                x="44"
                y="62"
                fill="#64748B"
                fontSize="12"
                fontWeight="600"
              >
                {floors.find((f) => f.id === selectedFloor)?.name ??
                  `${selectedFloor}-qavat`}
              </text>

              {/* Edges / Graph Connections on Active Floor */}
              {floorEdges.map(({ a, b }) => {
                const ax = a.mapBounds.x + a.mapBounds.w / 2;
                const ay = a.mapBounds.y + a.mapBounds.h / 2;
                const bx = b.mapBounds.x + b.mapBounds.w / 2;
                const by = b.mapBounds.y + b.mapBounds.h / 2;
                const onPath = isPathEdge(a.id, b.id);

                return (
                  <g key={`${a.id}-${b.id}`}>
                    <line
                      x1={ax}
                      y1={ay}
                      x2={bx}
                      y2={by}
                      stroke={
                        onPath
                          ? isCompleted
                            ? '#EF4444'
                            : '#F59E0B'
                          : '#334155'
                      }
                      strokeWidth={onPath ? 4.5 : 1.75}
                      strokeDasharray={onPath ? '8 5' : undefined}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* Rooms / Vertices */}
              {floorLocations.map((loc) => {
                const vState = getNodeStateAtStep(
                  loc.id,
                  activeStep,
                  finalPath,
                  isCompleted
                );
                const stateColors = VISUAL_COLORS[vState];
                const typeMeta = LOCATION_TYPE_META[loc.type];
                const isSelected = selectedLocationId === loc.id;
                const isStart = startId === loc.id;
                const isTarget = targetId === loc.id;

                const { x, y, w, h } = loc.mapBounds;

                return (
                  <g
                    key={loc.id}
                    data-room-node="true"
                    role="button"
                    tabIndex={0}
                    aria-label={`${loc.name}, ${typeMeta.labelUz}, ${loc.floor}-qavat`}
                    onClick={() => setSelectedLocationId(loc.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedLocationId(loc.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={loc.type === 'corridor' ? 6 : 10}
                      fill={
                        vState === 'unvisited'
                          ? loc.type === 'corridor'
                            ? '#1E293B'
                            : '#111827'
                          : stateColors.bg
                      }
                      stroke={
                        isSelected
                          ? '#6366F1'
                          : vState === 'unvisited'
                          ? typeMeta.color
                          : stateColors.border
                      }
                      strokeOpacity={
                        isSelected || vState !== 'unvisited' ? 1 : 0.45
                      }
                      strokeWidth={isSelected || vState !== 'unvisited' ? 2.5 : 1.5}
                    />

                    {/* Type accent bar at top of room */}
                    <rect
                      x={x + 10}
                      y={y + 8}
                      width={26}
                      height={3}
                      rx={1.5}
                      fill={typeMeta.color}
                    />

                    {/* Room number or start/target indicator */}
                    <text
                      x={x + w - 10}
                      y={y + 18}
                      textAnchor="end"
                      fill={
                        isStart
                          ? '#22C55E'
                          : isTarget
                          ? '#EF4444'
                          : '#94A3B8'
                      }
                      fontSize="10"
                      fontWeight="700"
                    >
                      {isStart
                        ? 'BOSHLASH'
                        : isTarget
                        ? 'MANZIL'
                        : loc.roomNumber ?? ''}
                    </text>

                    {/* Room Title (auto 2-line wrap for readability) */}
                    {(() => {
                      const maxChars = Math.max(12, Math.floor((w - 16) / 6.4));
                      if (loc.name.length <= maxChars) {
                        return (
                          <text
                            x={x + w / 2}
                            y={y + h / 2 + 4}
                            textAnchor="middle"
                            fill={stateColors.text}
                            fontSize={w < 130 ? '10.5' : '11.5'}
                            fontWeight="600"
                          >
                            {loc.name}
                          </text>
                        );
                      }
                      const words = loc.name.split(' ');
                      let line1 = '';
                      let line2 = '';
                      for (const word of words) {
                        if ((line1 + ' ' + word).trim().length <= maxChars && !line2) {
                          line1 = (line1 + ' ' + word).trim();
                        } else {
                          line2 = (line2 + ' ' + word).trim();
                        }
                      }
                      if (line2.length > maxChars + 2) {
                        line2 = `${line2.slice(0, maxChars)}…`;
                      }
                      return (
                        <>
                          <text
                            x={x + w / 2}
                            y={y + h / 2 - 2}
                            textAnchor="middle"
                            fill={stateColors.text}
                            fontSize={w < 130 ? '10' : '11'}
                            fontWeight="600"
                          >
                            {line1}
                          </text>
                          <text
                            x={x + w / 2}
                            y={y + h / 2 + 12}
                            textAnchor="middle"
                            fill={stateColors.text}
                            fontSize={w < 130 ? '10' : '11'}
                            fontWeight="600"
                          >
                            {line2}
                          </text>
                        </>
                      );
                    })()}

                    {/* Type label */}
                    <text
                      x={x + w / 2}
                      y={y + h - 8}
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="9.5"
                    >
                      {typeMeta.labelUz}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        ) : (
          <ReactFlow
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => {
              const loc = locations.find((l) => l.id === node.id);
              if (loc) {
                setSelectedLocationId(loc.id);
                setSelectedFloor(loc.floor);
              }
            }}
            fitView
            fitViewOptions={{ padding: 0.22 }}
            minZoom={0.25}
            maxZoom={1.8}
          >
            <Background color="#1E293B" gap={24} />
            <Controls />
            <MiniMap
              style={{ width: 115, height: 75 }}
              nodeColor={(n) => {
                const st = (n.data as UniNodeData)?.visualState ?? 'unvisited';
                return VISUAL_COLORS[st].border;
              }}
              maskColor="rgba(11, 17, 32, 0.78)"
            />
          </ReactFlow>
        )}
      </div>

      {/* Color Legend Footer (explicit text + color swatches, zero-pill) */}
      <div className="px-4 py-2 bg-[#111827] border-t border-slate-800 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-300 shrink-0">
        {(
          [
            { key: 'unvisited', color: '#64748B', label: 'Tekshirilmagan' },
            { key: 'current', color: '#F59E0B', label: 'Tekshirilmoqda' },
            { key: 'queued', color: '#3B82F6', label: 'Navbat / Stek' },
            { key: 'visited', color: '#22C55E', label: 'Tekshirilgan' },
            { key: 'path', color: '#EF4444', label: 'Yakuniy yo‘nalish' },
          ] as const
        ).map((item) => (
          <div key={item.key} className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-xs shrink-0"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
