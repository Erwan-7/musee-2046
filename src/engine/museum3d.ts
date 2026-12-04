import type { Exhibit, HallId } from '../types/museum';

/**
 * Plan du Palais (module pur, testable sans WebGL).
 * Repère : +Z = avancer dans le musée. Le Hall Napoléon (pyramide de verre) est à z < 4,
 * puis 4 salles voûtées de 24 m (Salle I → IV) jusqu'à z = 100.
 */
export const GALLERY_HALF_WIDTH = 7;
export const GALLERY_START_Z = 4;
export const ROOM_LENGTH = 24;
export const GALLERY_END_Z = GALLERY_START_Z + ROOM_LENGTH * 4;
export const WALL_HEIGHT = 5;
export const VAULT_TOP = WALL_HEIGHT + GALLERY_HALF_WIDTH;
export const HALL_HALF_WIDTH = 13;
export const HALL_MIN_Z = -16;
export const EYE_HEIGHT = 1.7;

export interface RoomDef {
  id: HallId;
  label: string;
  zStart: number;
  zEnd: number;
  accent: string;
  wall: string;
}

export const ROOMS: RoomDef[] = [
  { id: 'communs', label: 'Salle I • 2006–2016', zStart: 4, zEnd: 28, accent: '#8C5E1A', wall: '#E8D3A8' },
  { id: 'resilience', label: 'Salle II • 2017–2026', zStart: 28, zEnd: 52, accent: '#1C6B53', wall: '#CFE3D5' },
  { id: 'symbiose', label: 'Salle III • 2027–2036', zStart: 52, zEnd: 76, accent: '#1D558C', wall: '#D2E1EE' },
  { id: 'horizon', label: 'Salle IV • 2037–2046', zStart: 76, zEnd: 100, accent: '#9E2A3B', wall: '#EBCFD2' },
];

export const TELEPORT_POINTS: { id: HallId | 'entrance'; label: string; z: number }[] = [
  { id: 'entrance', label: 'Entrée', z: -11 },
  { id: 'communs', label: 'Salle I (2006)', z: 6.5 },
  { id: 'resilience', label: 'Salle II (2017)', z: 30.5 },
  { id: 'symbiose', label: 'Salle III (2027)', z: 54.5 },
  { id: 'horizon', label: 'Salle IV (2046)', z: 78.5 },
];

export interface Portal3D {
  id: 'casino' | 'sport';
  label: string;
  sublabel: string;
  route: string;
  side: 'left' | 'right';
  z: number;
  color: string;
}

export const PORTALS_3D: Portal3D[] = [
  {
    id: 'casino',
    label: 'Salon du Croupier',
    sublabel: 'Jeu Casino IA (0 € réel)',
    route: '/table-souvenirs',
    side: 'left',
    z: -6,
    color: '#1B6B53',
  },
  {
    id: 'sport',
    label: 'Aile Sport Caméléon',
    sublabel: 'Decathlon Van Rysel',
    route: '/galerie-sport',
    side: 'right',
    z: -6,
    color: '#1D558C',
  },
];

export interface PaintingPlacement {
  exhibit: Exhibit;
  side: 'left' | 'right';
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  accent: string;
  rotY: number;
}

export function buildPaintingPlacements(exhibits: Exhibit[]): PaintingPlacement[] {
  const placements: PaintingPlacement[] = [];
  for (const room of ROOMS) {
    const inRoom = exhibits.filter((e) => e.hallId === room.id);
    inRoom.forEach((exhibit, k) => {
      const side: 'left' | 'right' = k % 2 === 0 ? 'left' : 'right';
      placements.push({
        exhibit,
        side,
        x: side === 'left' ? -GALLERY_HALF_WIDTH + 0.12 : GALLERY_HALF_WIDTH - 0.12,
        y: 2.9,
        z: room.zStart + 5 + k * 7,
        width: 3.6,
        height: 2.5,
        accent: room.accent,
        rotY: side === 'left' ? Math.PI / 2 : -Math.PI / 2,
      });
    });
  }
  return placements;
}

export interface OrbPlacement {
  id: string;
  x: number;
  y: number;
  z: number;
}

export function createOrbPlacements(): OrbPlacement[] {
  return [
    { id: 'orb-1', x: 0, y: 1.5, z: -3 },
    { id: 'orb-2', x: 1.5, y: 1.5, z: 20 },
    { id: 'orb-3', x: -1.5, y: 1.5, z: 42 },
    { id: 'orb-4', x: 1.5, y: 1.5, z: 62 },
    { id: 'orb-5', x: -1.5, y: 1.5, z: 80 },
    { id: 'orb-6', x: 0, y: 1.7, z: 94 },
  ];
}

export function clampPlayerPosition(x: number, z: number): { x: number; z: number } {
  const inGallery = z >= GALLERY_START_Z - 0.3;
  const limit = (inGallery ? GALLERY_HALF_WIDTH : HALL_HALF_WIDTH) - 1.1;
  return {
    x: Math.max(-limit, Math.min(limit, x)),
    z: Math.max(HALL_MIN_Z + 1.2, Math.min(GALLERY_END_Z - 1.6, z)),
  };
}

export function getZoneForZ(z: number): { id: HallId | 'entrance'; label: string; accent: string } {
  if (z < GALLERY_START_Z) {
    return { id: 'entrance', label: 'Hall Napoléon • Pyramide de Verre', accent: '#8C5E1A' };
  }
  const found = ROOMS.find((room) => z >= room.zStart && z < room.zEnd);
  const room = found ?? ROOMS[ROOMS.length - 1];
  return { id: room.id, label: room.label, accent: room.accent };
}
