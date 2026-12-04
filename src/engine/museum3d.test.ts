import { describe, expect, it } from 'vitest';
import { EXHIBITS } from '../data/museumData';
import {
  GALLERY_END_Z,
  GALLERY_HALF_WIDTH,
  HALL_HALF_WIDTH,
  PORTALS_3D,
  ROOMS,
  TELEPORT_POINTS,
  buildPaintingPlacements,
  clampPlayerPosition,
  createOrbPlacements,
  getZoneForZ,
} from './museum3d';

describe('museum3d palace layout', () => {
  it('places 12 paintings (3 per room, alternating walls) and 6 orbs', () => {
    const placements = buildPaintingPlacements(EXHIBITS);
    expect(placements).toHaveLength(12);
    for (const room of ROOMS) {
      const inRoom = placements.filter((p) => p.exhibit.hallId === room.id);
      expect(inRoom).toHaveLength(3);
      expect(inRoom.map((p) => p.side)).toEqual(['left', 'right', 'left']);
      for (const p of inRoom) {
        expect(p.z).toBeGreaterThan(room.zStart);
        expect(p.z).toBeLessThan(room.zEnd);
      }
    }
    expect(createOrbPlacements()).toHaveLength(6);
    expect(PORTALS_3D.map((p) => p.route)).toEqual(['/table-souvenirs', '/galerie-sport']);
  });

  it('keeps the visitor inside the palace walls', () => {
    const inGallery = clampPlayerPosition(50, 5000);
    expect(inGallery.x).toBeLessThan(GALLERY_HALF_WIDTH);
    expect(inGallery.z).toBeLessThan(GALLERY_END_Z);

    const inHall = clampPlayerPosition(-50, -500);
    expect(inHall.x).toBeGreaterThan(-HALL_HALF_WIDTH);
    expect(inHall.z).toBeGreaterThan(-16);

    expect(clampPlayerPosition(0, 10)).toEqual({ x: 0, z: 10 });
  });

  it('identifies the zone for every teleport point', () => {
    expect(getZoneForZ(-5).id).toBe('entrance');
    for (const tp of TELEPORT_POINTS) {
      expect(getZoneForZ(tp.z).id).toBe(tp.id);
    }
    expect(getZoneForZ(9999).id).toBe('horizon');
  });
});
