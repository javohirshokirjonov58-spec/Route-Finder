import { FloorInfo, LocationType } from '../types/graph';

export const INITIAL_FLOORS: FloorInfo[] = [
  {
    id: 1,
    name: '1-qavat — Kirish, Kutubxona va Dekanat',
    shortName: '1-qavat',
    description: 'Asosiy kirish vestibyuli, talabalar xizmati, dekanat va markaziy kutubxona.',
  },
  {
    id: 2,
    name: '2-qavat — Kafedralar va Laboratoriyalar',
    shortName: '2-qavat',
    description: 'Dasturiy injiniring va amaliy matematika kafedralari, kompyuter laboratoriyalari.',
  },
  {
    id: 3,
    name: '3-qavat — Yuqori Auditoriyalar va IT Markaz',
    shortName: '3-qavat',
    description: 'Ma’ruza va amaliyot auditoriyalari (301–306) hamda sun’iy intellekt laboratoriyasi.',
  },
];

export const LOCATION_TYPE_META: Record<
  LocationType,
  {
    labelUz: string;
    labelEn: string;
    color: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
  }
> = {
  entrance: {
    labelUz: 'Kirish eshigi',
    labelEn: 'Entrance',
    color: '#22C55E',
    bgClass: 'bg-emerald-500/12',
    borderClass: 'border-emerald-500/35',
    textClass: 'text-emerald-300',
  },
  classroom: {
    labelUz: 'Auditoriya',
    labelEn: 'Classroom',
    color: '#6366F1',
    bgClass: 'bg-indigo-500/12',
    borderClass: 'border-indigo-500/35',
    textClass: 'text-indigo-300',
  },
  laboratory: {
    labelUz: 'Laboratoriya',
    labelEn: 'Laboratory',
    color: '#06B6D4',
    bgClass: 'bg-cyan-500/12',
    borderClass: 'border-cyan-500/35',
    textClass: 'text-cyan-300',
  },
  library: {
    labelUz: 'Kutubxona',
    labelEn: 'Library',
    color: '#F59E0B',
    bgClass: 'bg-amber-500/12',
    borderClass: 'border-amber-500/35',
    textClass: 'text-amber-300',
  },
  deans_office: {
    labelUz: 'Dekanat',
    labelEn: "Dean's Office",
    color: '#A855F7',
    bgClass: 'bg-purple-500/12',
    borderClass: 'border-purple-500/35',
    textClass: 'text-purple-300',
  },
  department: {
    labelUz: 'Kafedra',
    labelEn: 'Department',
    color: '#8B5CF6',
    bgClass: 'bg-violet-500/12',
    borderClass: 'border-violet-500/35',
    textClass: 'text-violet-300',
  },
  restroom: {
    labelUz: 'Hojatxona',
    labelEn: 'Restroom',
    color: '#64748B',
    bgClass: 'bg-slate-500/15',
    borderClass: 'border-slate-500/35',
    textClass: 'text-slate-300',
  },
  stairs: {
    labelUz: 'Zinapoya',
    labelEn: 'Stairs',
    color: '#F97316',
    bgClass: 'bg-orange-500/12',
    borderClass: 'border-orange-500/35',
    textClass: 'text-orange-300',
  },
  elevator: {
    labelUz: 'Lift',
    labelEn: 'Elevator',
    color: '#14B8A6',
    bgClass: 'bg-teal-500/12',
    borderClass: 'border-teal-500/35',
    textClass: 'text-teal-300',
  },
  corridor: {
    labelUz: 'Koridor',
    labelEn: 'Corridor',
    color: '#475569',
    bgClass: 'bg-slate-700/25',
    borderClass: 'border-slate-700',
    textClass: 'text-slate-300',
  },
};
