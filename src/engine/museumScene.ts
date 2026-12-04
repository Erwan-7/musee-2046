import * as THREE from 'three';
import type { Exhibit } from '../types/museum';
import {
  EYE_HEIGHT,
  GALLERY_END_Z,
  GALLERY_HALF_WIDTH,
  GALLERY_START_Z,
  HALL_HALF_WIDTH,
  HALL_MIN_Z,
  PORTALS_3D,
  ROOMS,
  ROOM_LENGTH,
  VAULT_TOP,
  WALL_HEIGHT,
  buildPaintingPlacements,
  clampPlayerPosition,
  createOrbPlacements,
  getZoneForZ,
} from './museum3d';
import type { PaintingPlacement } from './museum3d';

/**
 * Scène WebGL (Three.js) du Musée des Souvenirs de 2046, style Louvre :
 * Hall Napoléon + pyramide de verre, 4 galeries voûtées, parquet, colonnes, lustres,
 * tableaux dorés, statues, orbes de mémoire. Textures 100 % procédurales (0 fichier image).
 */

export interface HoverInfo {
  label: string;
  sublabel: string;
}

export interface ZoneInfo {
  id: string;
  label: string;
  accent: string;
}

export interface SceneCallbacks {
  onZoneChange: (zone: ZoneInfo) => void;
  onHover: (info: HoverInfo | null) => void;
  onSelectExhibit: (exhibit: Exhibit) => void;
  onPortal: (route: string) => void;
  onOrbCollected: (total: number) => void;
  onStep: () => void;
}

export interface SceneOptions {
  canvas: HTMLCanvasElement;
  exhibits: Exhibit[];
  restoredIds: string[];
  startZ: number;
  reducedMotion: boolean;
  callbacks: SceneCallbacks;
}

export interface MuseumSceneController {
  dispose: () => void;
  teleport: (z: number) => void;
  setRestored: (ids: string[]) => void;
  setKey: (key: string, pressed: boolean) => void;
  setReducedMotion: (value: boolean) => void;
  interactCenter: () => void;
}

type HitData =
  | { type: 'painting'; exhibitId: string; frame: THREE.MeshStandardMaterial }
  | { type: 'portal'; route: string; label: string; sublabel: string; glow: THREE.MeshBasicMaterial };

interface PaintingEntry {
  placement: PaintingPlacement;
  material: THREE.MeshBasicMaterial;
  restored: boolean;
}

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible');
  return { canvas, ctx };
}

function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = 4;
  return tex;
}

function marbleCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(512, 512);
  const rand = rng(7);
  for (let ty = 0; ty < 2; ty += 1) {
    for (let tx = 0; tx < 2; tx += 1) {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#F5EFE2' : '#CFC3AA';
      ctx.fillRect(tx * 256, ty * 256, 256, 256);
      ctx.strokeStyle = (tx + ty) % 2 === 0 ? 'rgba(150,135,105,0.28)' : 'rgba(255,255,255,0.26)';
      ctx.lineWidth = 1.2;
      for (let v = 0; v < 6; v += 1) {
        ctx.beginPath();
        let x = tx * 256 + rand() * 256;
        let y = ty * 256;
        ctx.moveTo(x, y);
        for (let s = 0; s < 6; s += 1) {
          x += (rand() - 0.5) * 60;
          y += 44;
          ctx.lineTo(Math.max(tx * 256, Math.min(tx * 256 + 256, x)), Math.min(ty * 256 + 256, y));
        }
        ctx.stroke();
      }
    }
  }
  ctx.strokeStyle = 'rgba(120,105,75,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();
  return canvas;
}

function parquetCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(512, 512);
  const rand = rng(21);
  const palette = ['#B98F5C', '#C49A66', '#AD834F', '#BE9461', '#B38956'];
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r += 1) {
    const plankW = 128;
    const offset = (r % 2) * 64;
    for (let x = -plankW; x < 512 + plankW; x += plankW) {
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.fillRect(x + offset, r * rowH, plankW, rowH);
      ctx.strokeStyle = 'rgba(70,45,20,0.38)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + offset, r * rowH, plankW, rowH);
      ctx.strokeStyle = 'rgba(80,50,20,0.12)';
      ctx.beginPath();
      ctx.moveTo(x + offset + 6, r * rowH + rowH * 0.35);
      ctx.lineTo(x + offset + plankW - 6, r * rowH + rowH * 0.45);
      ctx.moveTo(x + offset + 10, r * rowH + rowH * 0.7);
      ctx.lineTo(x + offset + plankW - 12, r * rowH + rowH * 0.66);
      ctx.stroke();
    }
  }
  return canvas;
}

function facadeCanvas(): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#E9DDC4';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(160,140,105,0.22)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 512; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let col = 0; col < 2; col += 1) {
    const cx = 128 + col * 256;
    for (let row = 0; row < 2; row += 1) {
      const top = 40 + row * 240;
      ctx.fillStyle = '#D6C7A6';
      ctx.fillRect(cx - 62, top - 6, 124, 188);
      ctx.fillStyle = '#44566A';
      ctx.beginPath();
      ctx.moveTo(cx - 46, top + 170);
      ctx.lineTo(cx - 46, top + 50);
      ctx.arc(cx, top + 50, 46, Math.PI, 0);
      ctx.lineTo(cx + 46, top + 170);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(cx - 40, top + 60, 34, 100);
      ctx.strokeStyle = '#B8842D';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, top + 4);
      ctx.lineTo(cx, top + 170);
      ctx.moveTo(cx - 46, top + 100);
      ctx.lineTo(cx + 46, top + 100);
      ctx.stroke();
    }
  }
  return canvas;
}

function skyTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(16, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#9CC7E6');
  g.addColorStop(0.55, '#D8E8EE');
  g.addColorStop(1, '#F7EFDD');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);
  return toTexture(canvas);
}

function glowTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,225,140,0.95)');
  g.addColorStop(0.4, 'rgba(240,190,80,0.35)');
  g.addColorStop(1, 'rgba(240,190,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(canvas);
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawMotif(ctx: CanvasRenderingContext2D, type: Exhibit['schematicType'], accent: string): void {
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  const cx = 256;
  const cy = 150;
  switch (type) {
    case 'network': {
      const nodes: [number, number][] = [[130, 150], [220, 85], [220, 215], [330, 120], [400, 200]];
      ctx.beginPath();
      ctx.moveTo(nodes[0][0], nodes[0][1]);
      ctx.lineTo(nodes[1][0], nodes[1][1]);
      ctx.lineTo(nodes[3][0], nodes[3][1]);
      ctx.lineTo(nodes[4][0], nodes[4][1]);
      ctx.moveTo(nodes[0][0], nodes[0][1]);
      ctx.lineTo(nodes[2][0], nodes[2][1]);
      ctx.lineTo(nodes[3][0], nodes[3][1]);
      ctx.stroke();
      for (const [x, y] of nodes) {
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'dna': {
      for (let k = 0; k < 2; k += 1) {
        ctx.beginPath();
        for (let x = 90; x <= 420; x += 6) {
          const y = cy + Math.sin((x - 90) / 34 + k * Math.PI) * 62;
          if (x === 90) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.lineWidth = 3;
      for (let x = 108; x <= 410; x += 26) {
        const y = Math.sin((x - 90) / 34) * 62;
        ctx.beginPath();
        ctx.moveTo(x, cy + y);
        ctx.lineTo(x, cy - y);
        ctx.stroke();
      }
      break;
    }
    case 'solar': {
      ctx.beginPath();
      ctx.arc(150, 110, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          ctx.strokeRect(235 + c * 50, 120 + r * 36, 44, 30);
        }
      }
      break;
    }
    case 'bio': {
      for (const [hx, hy] of [[190, 150], [300, 150], [245, 210], [245, 92]] as [number, number][]) {
        ctx.beginPath();
        for (let i = 0; i < 6; i += 1) {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          const px = hx + Math.cos(a) * 50;
          const py = hy + Math.sin(a) * 50;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      break;
    }
    case 'neural': {
      ctx.strokeRect(100, 110, 90, 90);
      ctx.beginPath();
      ctx.moveTo(190, 155);
      ctx.bezierCurveTo(260, 155, 270, 90, 340, 90);
      ctx.moveTo(190, 155);
      ctx.bezierCurveTo(260, 155, 270, 220, 340, 220);
      ctx.stroke();
      for (const [x, y] of [[345, 90], [345, 220], [145, 155]] as [number, number][]) {
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'quantum': {
      for (let i = 0; i < 3; i += 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, 130, 46, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
}

function artTexture(exhibit: Exhibit, restored: boolean, accent: string): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 360);
  const bg = ctx.createLinearGradient(0, 0, 512, 360);
  bg.addColorStop(0, '#FFFBF1');
  bg.addColorStop(1, '#EFE2C6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 360);
  ctx.save();
  ctx.globalAlpha = restored ? 1 : 0.55;
  if (!restored && 'filter' in ctx) {
    (ctx as CanvasRenderingContext2D & { filter: string }).filter = 'blur(5px)';
  }
  drawMotif(ctx, exhibit.schematicType, restored ? accent : '#8A7B66');
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = restored ? accent : '#6E6356';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText(String(exhibit.year), 256, 276);
  ctx.fillStyle = '#1F1B16';
  ctx.font = '600 24px Georgia, serif';
  const lines = wrapLines(ctx, exhibit.title, 460).slice(0, 2);
  lines.forEach((line, i) => ctx.fillText(line, 256, 312 + i * 28));

  if (!restored) {
    ctx.fillStyle = 'rgba(247,241,227,0.7)';
    ctx.fillRect(0, 0, 512, 360);
    ctx.fillStyle = '#9A6B27';
    ctx.font = '700 150px Georgia, serif';
    ctx.fillText('?', 256, 205);
    ctx.font = '700 26px Consolas, monospace';
    ctx.fillText(`Souvenir flouté • ${exhibit.tokenCost} jetons`, 256, 252);
  }
  return toTexture(canvas);
}

function plaqueTexture(exhibit: Exhibit): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 112);
  ctx.fillStyle = '#C8993F';
  ctx.fillRect(0, 0, 512, 112);
  ctx.fillStyle = '#FBF4E1';
  ctx.fillRect(6, 6, 500, 100);
  ctx.fillStyle = '#1F1B16';
  ctx.textAlign = 'center';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(`${exhibit.year} — ${exhibit.category}`, 256, 46);
  ctx.font = '500 22px Georgia, serif';
  ctx.fillStyle = '#6E6356';
  const sub = exhibit.origin.length > 46 ? `${exhibit.origin.slice(0, 45)}…` : exhibit.origin;
  ctx.fillText(sub, 256, 84);
  return toTexture(canvas);
}

function bannerTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(768, 192);
  ctx.fillStyle = '#FBF4E1';
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 758, 182);
  ctx.strokeStyle = '#B8842D';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 732, 156);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1F1B16';
  ctx.font = '700 62px Georgia, serif';
  ctx.fillText(title, 384, 95);
  ctx.fillStyle = accent;
  ctx.font = '700 32px Consolas, monospace';
  ctx.fillText(subtitle, 384, 140);
  return toTexture(canvas);
}

function doorTexture(label: string, sub: string, color: string): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 384);
  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, color);
  g.addColorStop(1, '#0E2A22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 384);
  ctx.fillStyle = 'rgba(255,230,150,0.18)';
  ctx.beginPath();
  ctx.arc(128, 150, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FAF6EE';
  ctx.font = '700 30px Georgia, serif';
  const lines = wrapLines(ctx, label, 220);
  lines.forEach((l, i) => ctx.fillText(l, 128, 140 + i * 36));
  ctx.fillStyle = '#F3D289';
  ctx.font = '600 20px Consolas, monospace';
  ctx.fillText(sub, 128, 250);
  ctx.font = '700 26px Consolas, monospace';
  ctx.fillText('▶ ENTRER', 128, 320);
  return toTexture(canvas);
}

export function createMuseumScene(options: SceneOptions): MuseumSceneController {
  const { canvas, exhibits, callbacks } = options;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'default' });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));

  const scene = new THREE.Scene();
  const skyTex = skyTexture();
  scene.background = skyTex;
  scene.fog = new THREE.Fog(0xf3ead8, 38, 120);

  const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 200);
  camera.rotation.order = 'YXZ';

  // ---------- Lumières ----------
  scene.add(new THREE.AmbientLight(0xfff4e0, 1.15));
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c7a4, 1.0));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.5);
  sun.position.set(-12, 24, -8);
  scene.add(sun);

  // ---------- Matériaux & textures partagés ----------
  const marbleTex = toTexture(marbleCanvas(), 13, 10, true);
  const parquetTex = toTexture(parquetCanvas(), 7, 48, true);
  const facadeBase = toTexture(facadeCanvas(), 1, 1, true);
  const glowTex = glowTexture();

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc49a3f, metalness: 0.7, roughness: 0.32 });
  const marbleWhite = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.45 });
  const woodDark = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.6 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x7a2430, roughness: 0.55 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfaf3e1, roughness: 0.9, side: THREE.DoubleSide });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcfe8f5,
    transparent: true,
    opacity: 0.3,
    roughness: 0.05,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const hitMeshes: THREE.Object3D[] = [];
  const paintingEntries: PaintingEntry[] = [];

  function facadeMaterial(repeatX: number, repeatY: number): THREE.MeshStandardMaterial {
    const tex = facadeBase.clone();
    tex.needsUpdate = true;
    tex.repeat.set(repeatX, repeatY);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
  }

  // ---------- Hall Napoléon (cour du Louvre) ----------
  const hallDepth = GALLERY_START_Z - HALL_MIN_Z;
  const hallFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(HALL_HALF_WIDTH * 2, hallDepth),
    new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.35 })
  );
  hallFloor.rotation.x = -Math.PI / 2;
  hallFloor.position.set(0, 0, HALL_MIN_Z + hallDepth / 2);
  scene.add(hallFloor);

  const facadeHeight = 12;
  const leftFacade = new THREE.Mesh(new THREE.PlaneGeometry(hallDepth, facadeHeight), facadeMaterial(hallDepth / 8, facadeHeight / 8));
  leftFacade.rotation.y = Math.PI / 2;
  leftFacade.position.set(-HALL_HALF_WIDTH, facadeHeight / 2, HALL_MIN_Z + hallDepth / 2);
  const rightFacade = new THREE.Mesh(new THREE.PlaneGeometry(hallDepth, facadeHeight), facadeMaterial(hallDepth / 8, facadeHeight / 8));
  rightFacade.rotation.y = -Math.PI / 2;
  rightFacade.position.set(HALL_HALF_WIDTH, facadeHeight / 2, HALL_MIN_Z + hallDepth / 2);
  const backFacade = new THREE.Mesh(
    new THREE.PlaneGeometry(HALL_HALF_WIDTH * 2, facadeHeight),
    facadeMaterial((HALL_HALF_WIDTH * 2) / 8, facadeHeight / 8)
  );
  backFacade.position.set(0, facadeHeight / 2, HALL_MIN_Z);
  scene.add(leftFacade, rightFacade, backFacade);

  // Mur d'entrée de la galerie : grande arche sculptée dans la façade
  const gateShape = new THREE.Shape();
  gateShape.moveTo(-HALL_HALF_WIDTH, 0);
  gateShape.lineTo(HALL_HALF_WIDTH, 0);
  gateShape.lineTo(HALL_HALF_WIDTH, facadeHeight);
  gateShape.lineTo(-HALL_HALF_WIDTH, facadeHeight);
  gateShape.closePath();
  const gateHole = new THREE.Path();
  gateHole.moveTo(-GALLERY_HALF_WIDTH, 0);
  gateHole.lineTo(-GALLERY_HALF_WIDTH, WALL_HEIGHT);
  gateHole.absarc(0, WALL_HEIGHT, GALLERY_HALF_WIDTH, Math.PI, 0, true);
  gateHole.lineTo(GALLERY_HALF_WIDTH, 0);
  gateHole.closePath();
  gateShape.holes.push(gateHole);
  const gateWall = new THREE.Mesh(new THREE.ShapeGeometry(gateShape, 32), facadeMaterial(1 / 8, 1 / 8));
  gateWall.position.set(0, 0, GALLERY_START_Z);
  scene.add(gateWall);

  const slateMat = new THREE.MeshStandardMaterial({ color: 0x6b7480, roughness: 0.8 });
  for (const [x, z, w, d] of [
    [-HALL_HALF_WIDTH, HALL_MIN_Z + hallDepth / 2, 1.6, hallDepth + 1.6],
    [HALL_HALF_WIDTH, HALL_MIN_Z + hallDepth / 2, 1.6, hallDepth + 1.6],
    [0, HALL_MIN_Z, HALL_HALF_WIDTH * 2 + 1.6, 1.6],
  ] as [number, number, number, number][]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w, 2, d), slateMat);
    roof.position.set(x, facadeHeight + 1, z);
    scene.add(roof);
  }

  // Pyramide de verre + résille métallique
  const pyramidCenter = new THREE.Vector3(0, 0, -6);
  const pyramidR = 8;
  const pyramidH = 7.5;
  const pyramid = new THREE.Mesh(new THREE.ConeGeometry(pyramidR, pyramidH, 4, 1, true), glassMat);
  pyramid.rotation.y = Math.PI / 4;
  pyramid.position.set(pyramidCenter.x, pyramidH / 2, pyramidCenter.z);
  scene.add(pyramid);

  const latticePts: number[] = [];
  const apex = new THREE.Vector3(0, pyramidH, 0);
  const half = pyramidR / Math.SQRT2;
  const squareCorners = [
    new THREE.Vector3(-half, 0, -half),
    new THREE.Vector3(half, 0, -half),
    new THREE.Vector3(half, 0, half),
    new THREE.Vector3(-half, 0, half),
  ];
  for (let i = 0; i < 4; i += 1) {
    const c0 = squareCorners[i];
    const c1 = squareCorners[(i + 1) % 4];
    latticePts.push(c0.x, 0, c0.z, apex.x, apex.y, apex.z);
    for (let t = 1; t <= 7; t += 1) {
      const k = t / 8;
      const p0 = c0.clone().lerp(apex, k);
      const p1 = c1.clone().lerp(apex, k);
      latticePts.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
    }
    for (let s = 1; s <= 5; s += 1) {
      const base = c0.clone().lerp(c1, s / 6);
      latticePts.push(base.x, 0, base.z, apex.x, apex.y, apex.z);
    }
  }
  const latticeGeo = new THREE.BufferGeometry();
  latticeGeo.setAttribute('position', new THREE.Float32BufferAttribute(latticePts, 3));
  const lattice = new THREE.LineSegments(latticeGeo, new THREE.LineBasicMaterial({ color: 0x5c6a78 }));
  lattice.position.copy(pyramidCenter);
  scene.add(lattice);

  const smallPyramidGeo = new THREE.ConeGeometry(1.7, 2, 4, 1, true);
  for (const [x, z] of [[-9.5, -12], [9.5, -12], [-9.5, -0.5], [9.5, -0.5]] as [number, number][]) {
    const small = new THREE.Mesh(smallPyramidGeo, glassMat);
    small.rotation.y = Math.PI / 4;
    small.position.set(x, 1, z);
    scene.add(small);
  }

  // ---------- Portails (Salon du Croupier & Aile Sport) ----------
  for (const portal of PORTALS_3D) {
    const dir = portal.side === 'left' ? 1 : -1;
    const x = portal.side === 'left' ? -HALL_HALF_WIDTH + 0.08 : HALL_HALF_WIDTH - 0.08;
    const group = new THREE.Group();
    group.position.set(x, 0, portal.z);
    group.rotation.y = dir * (Math.PI / 2);

    const doorMat = new THREE.MeshBasicMaterial({ map: doorTexture(portal.label, portal.sublabel, portal.color) });
    const door = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5), doorMat);
    door.position.set(0, 2.5, 0);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24, 0, Math.PI), doorMat);
    arch.position.set(0, 5, 0);
    const frameBar = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.22, 0.3), goldMat);
    frameBar.position.set(0, 0.1, 0.06);
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.3, 0.3), goldMat);
    frameL.position.set(-1.85, 2.65, 0.06);
    const frameR = frameL.clone();
    frameR.position.x = 1.85;
    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.13, 10, 28, Math.PI), goldMat);
    torus.position.set(0, 5.0, 0.06);
    group.add(door, arch, frameBar, frameL, frameR, torus);

    const data: HitData = {
      type: 'portal',
      route: portal.route,
      label: portal.label,
      sublabel: portal.sublabel,
      glow: doorMat,
    };
    door.userData.hit = data;
    arch.userData.hit = data;
    hitMeshes.push(door, arch);
    scene.add(group);
  }

  // ---------- Galeries voûtées ----------
  const galleryLength = GALLERY_END_Z - GALLERY_START_Z;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(GALLERY_HALF_WIDTH * 2, galleryLength),
    new THREE.MeshStandardMaterial({ map: parquetTex, roughness: 0.42 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, GALLERY_START_Z + galleryLength / 2);
  scene.add(floor);

  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(GALLERY_HALF_WIDTH * 2, WALL_HEIGHT + 2), creamMat);
  endWall.position.set(0, (WALL_HEIGHT + 2) / 2, GALLERY_END_Z);
  endWall.rotation.y = Math.PI;
  scene.add(endWall);

  const columnGeo = new THREE.CylinderGeometry(0.3, 0.36, WALL_HEIGHT - 0.5, 14);
  const columnBaseGeo = new THREE.BoxGeometry(0.9, 0.3, 0.9);
  const columnCapGeo = new THREE.BoxGeometry(1, 0.34, 1);
  const wainscotGeo = new THREE.BoxGeometry(0.16, 0.9, ROOM_LENGTH);
  const cornicheGeo = new THREE.BoxGeometry(0.3, 0.2, ROOM_LENGTH);
  const ribGeo = new THREE.TorusGeometry(GALLERY_HALF_WIDTH, 0.14, 8, 28, Math.PI);
  const benchSeatGeo = new THREE.BoxGeometry(2.4, 0.4, 0.85);
  const benchLegGeo = new THREE.BoxGeometry(0.12, 0.45, 0.7);
  const pedestalGeo = new THREE.BoxGeometry(0.95, 1.1, 0.95);
  const vaseGeo = new THREE.LatheGeometry(
    [
      [0.0, 0.0], [0.35, 0.02], [0.4, 0.2], [0.5, 0.55], [0.36, 0.95], [0.2, 1.1], [0.28, 1.3], [0.0, 1.32],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    24
  );
  const bustBodyGeo = new THREE.CylinderGeometry(0.32, 0.5, 0.8, 18);
  const bustHeadGeo = new THREE.SphereGeometry(0.28, 20, 16);
  const bulbGeo = new THREE.SphereGeometry(0.1, 10, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8 });
  const chandelierRingGeo = new THREE.TorusGeometry(0.9, 0.06, 8, 24);
  const chainGeo = new THREE.CylinderGeometry(0.02, 0.02, VAULT_TOP - 8.7, 6);
  const plaqueGeo = new THREE.PlaneGeometry(1.7, 0.37);
  const lampBarGeo = new THREE.BoxGeometry(1.5, 0.08, 0.08);

  ROOMS.forEach((room, roomIndex) => {
    const mid = room.zStart + ROOM_LENGTH / 2;
    const wallMat = new THREE.MeshStandardMaterial({ color: room.wall, roughness: 0.95, side: THREE.DoubleSide });

    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_LENGTH, WALL_HEIGHT), wallMat);
      wall.position.set(side * GALLERY_HALF_WIDTH, WALL_HEIGHT / 2, mid);
      wall.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(wall);

      const wainscot = new THREE.Mesh(wainscotGeo, woodDark);
      wainscot.position.set(side * (GALLERY_HALF_WIDTH - 0.08), 0.45, mid);
      scene.add(wainscot);
      const corniche = new THREE.Mesh(cornicheGeo, goldMat);
      corniche.position.set(side * (GALLERY_HALF_WIDTH - 0.15), WALL_HEIGHT - 0.1, mid);
      scene.add(corniche);

      for (const dz of [1, 8.5, 15.5, 23]) {
        const cx = side * (GALLERY_HALF_WIDTH - 0.45);
        const cz = room.zStart + dz;
        const col = new THREE.Mesh(columnGeo, marbleWhite);
        col.position.set(cx, (WALL_HEIGHT - 0.5) / 2 + 0.3, cz);
        const base = new THREE.Mesh(columnBaseGeo, goldMat);
        base.position.set(cx, 0.15, cz);
        const cap = new THREE.Mesh(columnCapGeo, goldMat);
        cap.position.set(cx, WALL_HEIGHT - 0.17, cz);
        scene.add(col, base, cap);
      }
    }

    // Voûte en berceau + nervures dorées + verrière
    const vault = new THREE.Mesh(
      new THREE.CylinderGeometry(GALLERY_HALF_WIDTH, GALLERY_HALF_WIDTH, ROOM_LENGTH, 28, 1, true, Math.PI / 2, Math.PI),
      creamMat
    );
    vault.rotation.x = Math.PI / 2;
    vault.position.set(0, WALL_HEIGHT, mid);
    scene.add(vault);
    for (let r = 0; r <= 4; r += 1) {
      const rib = new THREE.Mesh(ribGeo, goldMat);
      rib.position.set(0, WALL_HEIGHT, room.zStart + r * 6);
      scene.add(rib);
    }
    const skylight = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, ROOM_LENGTH - 2),
      new THREE.MeshBasicMaterial({ color: 0xfffbea })
    );
    skylight.rotation.x = Math.PI / 2;
    skylight.position.set(0, VAULT_TOP - 0.06, mid);
    scene.add(skylight);

    // Tapis de salle aux couleurs de l'époque
    const runner = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, ROOM_LENGTH - 1),
      new THREE.MeshStandardMaterial({ color: room.accent, roughness: 0.9, transparent: true, opacity: 0.55 })
    );
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.012, mid);
    scene.add(runner);

    // Bannière de salle suspendue
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 1.6),
      new THREE.MeshBasicMaterial({ map: bannerTexture(room.label.split(' • ')[0], room.label.split(' • ')[1], room.accent), side: THREE.DoubleSide })
    );
    banner.position.set(0, 7.4, room.zStart + 0.6);
    scene.add(banner);

    // Lustre doré + lumière chaude
    const chandelier = new THREE.Group();
    chandelier.position.set(0, 8.7, mid);
    const ring = new THREE.Mesh(chandelierRingGeo, goldMat);
    ring.rotation.x = Math.PI / 2;
    chandelier.add(ring);
    for (let b = 0; b < 8; b += 1) {
      const a = (b / 8) * Math.PI * 2;
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(Math.cos(a) * 0.9, -0.05, Math.sin(a) * 0.9);
      chandelier.add(bulb);
    }
    const chain = new THREE.Mesh(chainGeo, goldMat);
    chain.position.set(0, (VAULT_TOP - 8.7) / 2, 0);
    chandelier.add(chain);
    scene.add(chandelier);
    const light = new THREE.PointLight(0xffe2ae, 38, 26, 1.6);
    light.position.set(0, 7.2, mid);
    scene.add(light);

    // Banc de musée central
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(benchSeatGeo, leatherMat);
    seat.position.y = 0.55;
    bench.add(seat);
    for (const bx of [-1, 1]) {
      const leg = new THREE.Mesh(benchLegGeo, woodDark);
      leg.position.set(bx * 1.0, 0.22, 0);
      bench.add(leg);
    }
    bench.position.set(0, 0, mid);
    bench.rotation.y = Math.PI / 2;
    scene.add(bench);

    // Statues sur socle (vase / buste) en alternance
    const statueSpots: [number, number][] = [
      [3.9, room.zStart + 5],
      [-3.9, room.zStart + 19],
    ];
    statueSpots.forEach(([sx, sz], idx) => {
      const pedestal = new THREE.Mesh(pedestalGeo, marbleWhite);
      pedestal.position.set(sx, 0.55, sz);
      scene.add(pedestal);
      if ((roomIndex + idx) % 2 === 0) {
        const vase = new THREE.Mesh(vaseGeo, marbleWhite);
        vase.position.set(sx, 1.1, sz);
        scene.add(vase);
      } else {
        const body = new THREE.Mesh(bustBodyGeo, marbleWhite);
        body.position.set(sx, 1.5, sz);
        const head = new THREE.Mesh(bustHeadGeo, marbleWhite);
        head.position.set(sx, 2.1, sz);
        scene.add(body, head);
      }
    });
  });

  // ---------- Tableaux dorés ----------
  const restoredSet = new Set(options.restoredIds);
  const placements = buildPaintingPlacements(exhibits);
  for (const placement of placements) {
    const group = new THREE.Group();
    group.position.set(placement.x, placement.y, placement.z);
    group.rotation.y = placement.rotY;

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xc49a3f,
      metalness: 0.65,
      roughness: 0.34,
      emissive: 0x000000,
    });
    const outer = new THREE.Mesh(new THREE.BoxGeometry(placement.width + 0.55, placement.height + 0.55, 0.16), frameMat);
    const mat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const restored = restoredSet.has(placement.exhibit.id);
    mat.map = artTexture(placement.exhibit, restored, placement.accent);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(placement.width, placement.height), mat);
    inner.position.z = 0.09;
    const passe = new THREE.Mesh(
      new THREE.PlaneGeometry(placement.width + 0.2, placement.height + 0.2),
      new THREE.MeshBasicMaterial({ color: 0xf7f0de })
    );
    passe.position.z = 0.085;
    group.add(outer, passe, inner);

    const plaque = new THREE.Mesh(plaqueGeo, new THREE.MeshBasicMaterial({ map: plaqueTexture(placement.exhibit) }));
    plaque.position.set(0, -placement.height / 2 - 0.62, 0.05);
    group.add(plaque);
    const lamp = new THREE.Mesh(lampBarGeo, goldMat);
    lamp.position.set(0, placement.height / 2 + 0.45, 0.25);
    group.add(lamp);

    const data: HitData = { type: 'painting', exhibitId: placement.exhibit.id, frame: frameMat };
    outer.userData.hit = data;
    inner.userData.hit = data;
    passe.userData.hit = data;
    hitMeshes.push(outer, inner, passe);
    scene.add(group);
    paintingEntries.push({ placement, material: mat, restored });
  }

  // ---------- Monument de Quartz 2046 ----------
  const monument = new THREE.Group();
  monument.position.set(0, 2.2, GALLERY_END_Z - 3.2);
  const crystal = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x8fe0c4,
      transparent: true,
      opacity: 0.78,
      roughness: 0.08,
      metalness: 0.1,
      emissive: 0x1c6b53,
      emissiveIntensity: 0.55,
    })
  );
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.scale.set(6, 6, 1);
  monument.add(crystal, halo);
  scene.add(monument);
  const monPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, 1.3, 20), marbleWhite);
  monPedestal.position.set(0, 0.65, GALLERY_END_Z - 3.2);
  scene.add(monPedestal);
  const monLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 1.3),
    new THREE.MeshBasicMaterial({ map: bannerTexture('2046', 'MÉMORIAL OPTIQUE', '#1C6B53') })
  );
  monLabel.position.set(0, 6.4, GALLERY_END_Z - 0.1);
  monLabel.rotation.y = Math.PI;
  scene.add(monLabel);

  // ---------- Orbes de Mémoire ----------
  const orbGeo = new THREE.IcosahedronGeometry(0.3, 0);
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xf3c75a,
    emissive: 0xf0b030,
    emissiveIntensity: 0.9,
    metalness: 0.5,
    roughness: 0.25,
  });
  const orbs = createOrbPlacements().map((p) => {
    const group = new THREE.Group();
    group.position.set(p.x, p.y, p.z);
    const gem = new THREE.Mesh(orbGeo, orbMat);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.set(1.9, 1.9, 1);
    group.add(gem, glow);
    scene.add(group);
    return { placement: p, group, collected: false, baseY: p.y };
  });
  let orbsCollected = 0;

  // ---------- Poussières dorées ----------
  const DUST_COUNT = 160;
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  const dustRand = rng(99);
  for (let i = 0; i < DUST_COUNT; i += 1) {
    dustPositions[i * 3] = (dustRand() - 0.5) * 12;
    dustPositions[i * 3 + 1] = 0.5 + dustRand() * 7;
    dustPositions[i * 3 + 2] = GALLERY_START_Z + dustRand() * galleryLength;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xe8c274, size: 0.07, transparent: true, opacity: 0.65, depthWrite: false })
  );
  scene.add(dust);

  // ---------- Contrôles ----------
  const player = { x: 0, z: options.startZ, ry: Math.PI, pitch: 0, bob: 0 };
  const keys = new Set<string>();
  let reducedMotion = options.reducedMotion;
  let lastStep = 0;
  let lastZoneId = '';
  let disposed = false;

  const raycaster = new THREE.Raycaster();
  raycaster.far = 40;
  const pointer = { x: -1, y: -1, inside: false };
  const drag = { active: false, moved: false, lastX: 0, lastY: 0 };

  function pick(ndcX: number, ndcY: number): HitData | null {
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    for (const h of hits) {
      const data = h.object.userData.hit as HitData | undefined;
      if (data) return data;
    }
    return null;
  }

  function infoFor(data: HitData | null): HoverInfo | null {
    if (!data) return null;
    if (data.type === 'portal') return { label: data.label, sublabel: data.sublabel };
    const entry = paintingEntries.find((p) => p.placement.exhibit.id === data.exhibitId);
    if (!entry) return null;
    const ex = entry.placement.exhibit;
    return {
      label: `${ex.year} — ${ex.title}`,
      sublabel: entry.restored ? 'Cliquer pour lire l’histoire' : `Souvenir flouté (${ex.tokenCost} jetons) — cliquer pour approcher`,
    };
  }

  function activate(data: HitData | null): void {
    if (!data) return;
    if (data.type === 'portal') {
      callbacks.onPortal(data.route);
      return;
    }
    const entry = paintingEntries.find((p) => p.placement.exhibit.id === data.exhibitId);
    if (entry) callbacks.onSelectExhibit(entry.placement.exhibit);
  }

  const toNdc = (clientX: number, clientY: number): { x: number; y: number } => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 2 - 1,
      y: -((clientY - rect.top) / rect.height) * 2 + 1,
    };
  };

  const onPointerDown = (e: PointerEvent): void => {
    drag.active = true;
    drag.moved = false;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };
  const onPointerMove = (e: PointerEvent): void => {
    const ndc = toNdc(e.clientX, e.clientY);
    pointer.x = ndc.x;
    pointer.y = ndc.y;
    pointer.inside = true;
    if (!drag.active) return;
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    player.ry -= dx * 0.004;
    player.pitch = Math.max(-0.5, Math.min(0.5, player.pitch - dy * 0.003));
  };
  const onPointerUp = (e: PointerEvent): void => {
    const wasDrag = drag.moved;
    drag.active = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (wasDrag) return;
    const ndc = toNdc(e.clientX, e.clientY);
    activate(pick(ndc.x, ndc.y));
  };
  const onPointerLeave = (): void => {
    pointer.inside = false;
    drag.active = false;
  };
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);

  const MOVE_KEYS = new Set(['w', 'z', 'a', 'q', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift']);
  const onKeyDown = (e: KeyboardEvent): void => {
    const el = e.target as HTMLElement | null;
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
    const key = e.key.toLowerCase();
    if (MOVE_KEYS.has(key)) {
      keys.add(key);
      if (key.startsWith('arrow')) e.preventDefault();
    } else if (key === 'e' || key === 'enter') {
      activate(pick(0, 0));
    }
  };
  const onKeyUp = (e: KeyboardEvent): void => {
    keys.delete(e.key.toLowerCase());
  };
  const onBlur = (): void => keys.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  // ---------- Boucle de rendu ----------
  let rafId = 0;
  let last = performance.now();
  let frame = 0;
  let sizeW = 0;
  let sizeH = 0;

  const render = (now: number): void => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame += 1;

    const w = canvas.clientWidth || 900;
    const h = canvas.clientHeight || 500;
    if (w !== sizeW || h !== sizeH) {
      sizeW = w;
      sizeH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    const sprint = keys.has('shift') ? 1.8 : 1;
    const speed = 6.2 * sprint * dt;
    const turn = 1.7 * dt;
    let moving = false;
    const fx = -Math.sin(player.ry);
    const fz = -Math.cos(player.ry);
    const rx = Math.cos(player.ry);
    const rz = -Math.sin(player.ry);

    if (keys.has('arrowleft')) player.ry += turn;
    if (keys.has('arrowright')) player.ry -= turn;
    if (keys.has('w') || keys.has('z') || keys.has('arrowup')) {
      player.x += fx * speed;
      player.z += fz * speed;
      moving = true;
    }
    if (keys.has('s') || keys.has('arrowdown')) {
      player.x -= fx * speed;
      player.z -= fz * speed;
      moving = true;
    }
    if (keys.has('a') || keys.has('q')) {
      player.x -= rx * speed;
      player.z -= rz * speed;
      moving = true;
    }
    if (keys.has('d')) {
      player.x += rx * speed;
      player.z += rz * speed;
      moving = true;
    }
    const clamped = clampPlayerPosition(player.x, player.z);
    player.x = clamped.x;
    player.z = clamped.z;

    if (moving && !reducedMotion) {
      player.bob += dt * 9 * sprint;
    } else {
      player.bob *= 0.9;
    }
    if (moving && now - lastStep > 480 / sprint) {
      lastStep = now;
      callbacks.onStep();
    }

    camera.position.set(player.x, EYE_HEIGHT + (reducedMotion ? 0 : Math.sin(player.bob) * 0.05), player.z);
    camera.rotation.set(player.pitch, player.ry, 0);

    const t = now * 0.001;
    if (!reducedMotion) {
      crystal.rotation.y = t * 0.6;
      crystal.rotation.x = t * 0.25;
      monument.position.y = 2.4 + Math.sin(t * 1.4) * 0.12;
    }

    for (const orb of orbs) {
      if (orb.collected) continue;
      orb.group.rotation.y = t * 2;
      orb.group.position.y = orb.baseY + (reducedMotion ? 0 : Math.sin(t * 2.6 + orb.placement.z) * 0.15);
      const dx = player.x - orb.placement.x;
      const dz = player.z - orb.placement.z;
      if (dx * dx + dz * dz < 2.6) {
        orb.collected = true;
        orb.group.visible = false;
        orbsCollected += 1;
        callbacks.onOrbCollected(orbsCollected);
      }
    }

    if (!reducedMotion) {
      dust.visible = true;
      for (let i = 0; i < DUST_COUNT; i += 1) {
        let y = dustPositions[i * 3 + 1] + dt * 0.12;
        if (y > 7.5) y = 0.5;
        dustPositions[i * 3 + 1] = y;
      }
      dustGeo.attributes.position.needsUpdate = true;
    } else {
      dust.visible = false;
    }

    if (frame % 3 === 0) {
      const target = pointer.inside ? pick(pointer.x, pointer.y) : pick(0, 0);
      callbacks.onHover(infoFor(target));
      for (const m of hitMeshes) {
        const d = m.userData.hit as HitData | undefined;
        if (d && d.type === 'painting') {
          d.frame.emissive.setHex(d === target ? 0x7a5410 : 0x000000);
        } else if (d && d.type === 'portal') {
          d.glow.color.setHex(d === target ? 0xffffff : 0xdddddd);
        }
      }
    }
    if (frame % 12 === 0) {
      const zone = getZoneForZ(player.z);
      if (zone.id !== lastZoneId) {
        lastZoneId = zone.id;
        callbacks.onZoneChange(zone);
      }
    }

    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(render);
  };
  rafId = window.requestAnimationFrame(render);

  // ---------- API ----------
  function dispose(): void {
    disposed = true;
    window.cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
      for (const m of mats) {
        const withMap = m as THREE.Material & { map?: THREE.Texture | null };
        if (withMap.map) withMap.map.dispose();
        m.dispose();
      }
    });
    skyTex.dispose();
    marbleTex.dispose();
    parquetTex.dispose();
    facadeBase.dispose();
    glowTex.dispose();
    renderer.dispose();
  }

  return {
    dispose,
    teleport(z: number) {
      player.x = 0;
      player.z = z;
      player.ry = Math.PI;
      player.pitch = 0;
    },
    setRestored(ids: string[]) {
      const set = new Set(ids);
      for (const entry of paintingEntries) {
        const now = set.has(entry.placement.exhibit.id);
        if (now !== entry.restored) {
          entry.restored = now;
          entry.material.map?.dispose();
          entry.material.map = artTexture(entry.placement.exhibit, now, entry.placement.accent);
          entry.material.needsUpdate = true;
        }
      }
    },
    setKey(key: string, pressed: boolean) {
      if (pressed) keys.add(key);
      else keys.delete(key);
    },
    setReducedMotion(value: boolean) {
      reducedMotion = value;
    },
    interactCenter() {
      activate(pick(0, 0));
    },
  };
}
