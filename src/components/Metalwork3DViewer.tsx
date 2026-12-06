import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Box, Layers, Pause, Play, RotateCcw} from 'lucide-react';
import {useTheme} from '../context/ThemeContext.tsx';
import type {
  ConfigCategory,
  ConfigFinish,
  ConfigMaterial,
  ConfigThickness,
} from './ConfiguratorSection.tsx';

export type ViewerCategory =
  | ConfigCategory
  | 'Metal Fabrication'
  | 'Repair & Restoration';

export type CameraPreset = 'iso' | 'front' | 'side';

export interface Metalwork3DProps {
  category: ViewerCategory;
  material: ConfigMaterial;
  thickness: ConfigThickness;
  finish: ConfigFinish;
  width: number;
  height: number;
  surfaceTone?: 'auto' | 'alabaster' | 'charcoal';
  className?: string;
}

interface ExplodeTarget {
  obj: THREE.Object3D;
  base: THREE.Vector3;
  offset: THREE.Vector3;
}

interface AnimationTargets {
  gateLeaf: THREE.Group | null;
  gateWheels: THREE.Mesh[];
  doorLeftPivot: THREE.Group | null;
  doorRightPivot: THREE.Group | null;
  windowVentPivot: THREE.Group | null;
  trussRoofGroup: THREE.Group | null;
  trussRoofBaseY: number;
  fabShaft: THREE.Mesh | null;
  repairPlates: Array<{mesh: THREE.Mesh; dir: THREE.Vector3; base: THREE.Vector3}>;
  slideSpan: number;
  explodeParts: ExplodeTarget[];
  inspectables: THREE.Mesh[];
}

interface CameraGoal {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  active: boolean;
}

const _rayMouse = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 122);
    grad.addColorStop(0, 'rgba(17, 17, 17, 0.44)');
    grad.addColorStop(0.55, 'rgba(17, 17, 17, 0.16)');
    grad.addColorStop(1, 'rgba(17, 17, 17, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedSteelMaps(maxAnisotropy: number): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  if (rCtx && bCtx) {
    rCtx.fillStyle = '#585858';
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 650; i += 1) {
      const y = rand() * size;
      const len = 30 + rand() * 190;
      const x = rand() * size;
      const shadeR = Math.floor(64 + rand() * 78);
      const shadeB = Math.floor(110 + rand() * 36);
      rCtx.strokeStyle = `rgb(${shadeR},${shadeR},${shadeR})`;
      rCtx.lineWidth = 0.6 + rand() * 1.1;
      rCtx.beginPath();
      rCtx.moveTo(x, y);
      rCtx.lineTo(x + len, y);
      rCtx.stroke();

      bCtx.strokeStyle = `rgb(${shadeB},${shadeB},${shadeB})`;
      bCtx.lineWidth = 0.6;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x + len, y);
      bCtx.stroke();
    }
  }

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;

  return {roughnessMap, bumpMap};
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

function buildMetalworkAssembly(
  params: Pick<Metalwork3DProps, 'category' | 'material' | 'thickness' | 'finish' | 'width' | 'height'>,
  maps: {roughnessMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture},
  wireframeOverlay: boolean,
): {group: THREE.Group; targets: AnimationTargets} {
  const {category, material, thickness, finish, width, height} = params;
  const group = new THREE.Group();
  const targets: AnimationTargets = {
    gateLeaf: null,
    gateWheels: [],
    doorLeftPivot: null,
    doorRightPivot: null,
    windowVentPivot: null,
    trussRoofGroup: null,
    trussRoofBaseY: 0,
    fabShaft: null,
    repairPlates: [],
    slideSpan: width * 0.62,
    explodeParts: [],
    inspectables: [],
  };

  const finishMap: Record<
    ConfigFinish,
    {color: number; roughness: number; metalness: number; clearcoat: number}
  > = {
    'Red Oxide Primer': {color: 0x563228, roughness: 0.56, metalness: 0.42, clearcoat: 0.08},
    'Zinc Epoxy + Enamel': {color: 0x222325, roughness: 0.32, metalness: 0.84, clearcoat: 0.28},
    'Powder Coat Matte': {color: 0x131313, roughness: 0.44, metalness: 0.66, clearcoat: 0.14},
  };

  const fSpec = finishMap[finish];

  const frameMat = new THREE.MeshPhysicalMaterial({
    color: fSpec.color,
    roughness: fSpec.roughness,
    metalness: fSpec.metalness,
    clearcoat: fSpec.clearcoat,
    clearcoatRoughness: 0.25,
    bumpMap: maps.bumpMap,
    bumpScale: 0.004,
    wireframe: wireframeOverlay,
    transparent: wireframeOverlay,
    opacity: wireframeOverlay ? 0.22 : 1,
  });

  const infillColor =
    material === 'Wrought Iron Bar'
      ? 0x1a1a18
      : material === 'Sheet Metal & Plate'
        ? 0x3b3d40
        : 0x4b4e52;

  const infillMat = new THREE.MeshPhysicalMaterial({
    color: infillColor,
    roughness: Math.min(0.86, fSpec.roughness + 0.26),
    metalness: material === 'Wrought Iron Bar' ? 0.72 : 0.6,
    roughnessMap: maps.roughnessMap,
    wireframe: wireframeOverlay,
    transparent: wireframeOverlay,
    opacity: wireframeOverlay ? 0.18 : 1,
  });

  const brushedSteelMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4d4ce,
    roughness: 0.2,
    metalness: 0.94,
    anisotropy: 0.82,
    anisotropyRotation: Math.PI / 2,
    roughnessMap: maps.roughnessMap,
    bumpMap: maps.bumpMap,
    bumpScale: 0.003,
    wireframe: wireframeOverlay,
    transparent: wireframeOverlay,
    opacity: wireframeOverlay ? 0.28 : 1,
  });

  const brassAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0xc85a17,
    roughness: 0.26,
    metalness: 0.88,
    anisotropy: 0.65,
    clearcoat: 0.22,
    wireframe: wireframeOverlay,
    transparent: wireframeOverlay,
    opacity: wireframeOverlay ? 0.45 : 1,
  });

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x8e8e86,
    roughness: 0.9,
    metalness: 0.04,
    wireframe: wireframeOverlay,
    transparent: wireframeOverlay,
    opacity: wireframeOverlay ? 0.12 : 1,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8d8d2,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1,
    transparent: true,
    opacity: wireframeOverlay ? 0.08 : 0.26,
    wireframe: wireframeOverlay,
  });

  const cadEdgeMat = new THREE.LineBasicMaterial({
    color: 0xc85a17,
    transparent: true,
    opacity: 0.92,
  });

  const gaugeScale =
    thickness === '4.5 mm' ? 1.35 : thickness === '3.0 mm' ? 1.15 : thickness === '2.0 mm' ? 1.0 : 0.85;
  const barThickness = 0.055 * gaugeScale;

  const prepMesh = (
    mesh: THREE.Mesh,
    partSpec?: string,
    explodeVec?: [number, number, number],
  ) => {
    mesh.castShadow = !wireframeOverlay;
    mesh.receiveShadow = !wireframeOverlay;
    if (partSpec) {
      mesh.userData.partSpec = partSpec;
      targets.inspectables.push(mesh);
    }
    if (explodeVec) {
      targets.explodeParts.push({
        obj: mesh,
        base: mesh.position.clone(),
        offset: new THREE.Vector3(explodeVec[0], explodeVec[1], explodeVec[2]),
      });
    }
    if (wireframeOverlay) {
      const edges = new THREE.EdgesGeometry(mesh.geometry, 18);
      const line = new THREE.LineSegments(edges, cadEdgeMat);
      mesh.add(line);
    }
    return mesh;
  };

  if (category === 'Sliding Gate') {
    const postSize = 0.14;
    const track = new THREE.Mesh(new THREE.BoxGeometry(width * 1.75, 0.035, 0.08), brushedSteelMat);
    track.position.set(width * 0.25, 0.0175, 0);
    prepMesh(track, 'Cold-Rolled Steel V-Track Rail', [0, -0.18, 0]);
    group.add(track);

    const curb = new THREE.Mesh(new THREE.BoxGeometry(width * 1.8, 0.02, 0.26), concreteMat);
    curb.position.set(width * 0.25, 0.01, 0);
    prepMesh(curb, 'Anchored Concrete Track Bed', [0, -0.26, 0]);
    group.add(curb);

    [-width / 2 - postSize * 0.6, width / 2 + postSize * 0.6].forEach((px, idx) => {
      const sign = idx === 0 ? -1 : 1;
      const col = new THREE.Mesh(new THREE.BoxGeometry(postSize, height + 0.14, postSize), frameMat);
      col.position.set(px, (height + 0.14) / 2, 0);
      prepMesh(col, `140×140×${thickness} Structural Guide Column`, [sign * 0.35, 0, 0]);
      group.add(col);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, postSize * 0.72, 0.06, 4), brushedSteelMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.set(px, height + 0.17, 0);
      prepMesh(cap, 'Welded Pyramid Post Cap', [sign * 0.35, 0.24, 0]);
      group.add(cap);
    });

    const leafGroup = new THREE.Group();
    const leafY = 0.06;
    const frameDepth = 0.065;

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(width, barThickness, frameDepth), frameMat);
    topRail.position.set(0, leafY + height - barThickness / 2, 0);
    prepMesh(topRail, `60×40×${thickness} RHS Top Header Rail`, [0, 0.28, 0]);
    leafGroup.add(topRail);

    const botRail = new THREE.Mesh(new THREE.BoxGeometry(width, barThickness * 1.2, frameDepth), frameMat);
    botRail.position.set(0, leafY + barThickness * 0.6, 0);
    prepMesh(botRail, `60×40×${thickness} Reinforced Bottom Carriage`, [0, -0.1, 0]);
    leafGroup.add(botRail);

    const midRail = new THREE.Mesh(new THREE.BoxGeometry(width, barThickness * 0.85, frameDepth * 0.9), frameMat);
    midRail.position.set(0, leafY + height * 0.32, 0);
    prepMesh(midRail, 'Intermediate Lock & Bracing Rail', [0, 0, 0.18]);
    leafGroup.add(midRail);

    [-width / 2 + barThickness / 2, width / 2 - barThickness / 2].forEach((sx, idx) => {
      const sign = idx === 0 ? -1 : 1;
      const stile = new THREE.Mesh(new THREE.BoxGeometry(barThickness, height, frameDepth), frameMat);
      stile.position.set(sx, leafY + height / 2, 0);
      prepMesh(stile, `Mitered ${thickness} Perimeter Stile`, [sign * 0.2, 0, 0]);
      leafGroup.add(stile);
    });

    const skirtHeight = height * 0.3;
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(width - barThickness * 2, skirtHeight, 0.02),
      infillMat,
    );
    skirt.position.set(0, leafY + skirtHeight / 2 + barThickness * 0.5, 0);
    prepMesh(skirt, 'Lower Privacy Steel Plate Skirt', [0, 0, -0.28]);
    leafGroup.add(skirt);

    const upperHeight = height - skirtHeight - barThickness * 1.8;
    const upperCenterY = leafY + skirtHeight + barThickness + upperHeight / 2;

    if (material === 'Sheet Metal & Plate') {
      const slats = Math.max(4, Math.floor(upperHeight / 0.16));
      for (let i = 0; i < slats; i += 1) {
        const slat = new THREE.Mesh(
          new THREE.BoxGeometry(width - barThickness * 2.2, 0.11, 0.018),
          infillMat,
        );
        const y = leafY + skirtHeight + barThickness + ((i + 0.5) * upperHeight) / slats;
        slat.position.set(0, y, 0);
        slat.rotation.x = 0.18;
        prepMesh(slat, 'Bent Sheet Metal Louver Slat', [0, 0, 0.24]);
        leafGroup.add(slat);
      }
    } else {
      const pickets = Math.max(6, Math.min(26, Math.round(width * 5)));
      const picketSize = material === 'Wrought Iron Bar' ? 0.024 * gaugeScale : 0.02 * gaugeScale;
      for (let i = 1; i < pickets; i += 1) {
        const px = -width / 2 + (i * width) / pickets;
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(picketSize, upperHeight, picketSize),
          infillMat,
        );
        bar.position.set(px, upperCenterY, 0);
        prepMesh(
          bar,
          material === 'Wrought Iron Bar' ? 'Solid Forged Square Picket' : `${thickness} Vertical Tube Infill`,
          [0, 0, 0.22],
        );
        leafGroup.add(bar);

        if (material === 'Wrought Iron Bar') {
          const spear = new THREE.Mesh(new THREE.ConeGeometry(picketSize * 0.85, 0.08, 4), brushedSteelMat);
          spear.position.set(px, leafY + height + 0.03, 0);
          prepMesh(spear, 'Forged Security Finial', [0, 0.34, 0.22]);
          leafGroup.add(spear);
        }
      }
    }

    [-width * 0.36, width * 0.36].forEach((rx) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.04, 16),
        brushedSteelMat,
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(rx, 0.042, 0);
      prepMesh(wheel, 'Sealed Bearing Steel V-Roller', [0, -0.1, 0.15]);
      targets.gateWheels.push(wheel);
      leafGroup.add(wheel);
    });

    const gearRack = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 0.024, 0.024), brassAccentMat);
    gearRack.position.set(0, leafY + 0.12, frameDepth * 0.6);
    prepMesh(gearRack, 'Machined Automation Gear Rack', [0, 0, 0.34]);
    leafGroup.add(gearRack);

    targets.gateLeaf = leafGroup;
    group.add(leafGroup);
  } else if (category === 'Security Door') {
    const jambThick = 0.07;
    const frameDepth = 0.12;

    const topJamb = new THREE.Mesh(
      new THREE.BoxGeometry(width + jambThick * 2, jambThick, frameDepth),
      frameMat,
    );
    topJamb.position.set(0, height + jambThick / 2, 0);
    prepMesh(topJamb, 'Reinforced Steel Head Jamb', [0, 0.26, 0]);
    group.add(topJamb);

    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(width + jambThick * 2, 0.03, frameDepth + 0.04),
      brushedSteelMat,
    );
    sill.position.set(0, 0.015, 0);
    prepMesh(sill, 'Brushed Stainless Threshold Sill', [0, -0.15, 0]);
    group.add(sill);

    [-width / 2 - jambThick / 2, width / 2 + jambThick / 2].forEach((jx, idx) => {
      const sign = idx === 0 ? -1 : 1;
      const post = new THREE.Mesh(new THREE.BoxGeometry(jambThick, height, frameDepth), frameMat);
      post.position.set(jx, height / 2, 0);
      prepMesh(post, `50×50×${thickness} Anchored Door Jamb`, [sign * 0.28, 0, 0]);
      group.add(post);
    });

    const isDouble = width >= 1.4;
    const buildDoorLeaf = (leafW: number, hingeSide: 'left' | 'right') => {
      const pivot = new THREE.Group();
      const sign = hingeSide === 'left' ? 1 : -1;

      [0.2, 0.5, 0.8].forEach((hy) => {
        const hinge = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 0.11, 12),
          brushedSteelMat,
        );
        hinge.position.set(0, hy * height, frameDepth * 0.45);
        prepMesh(hinge, 'Heavy Grease-Nipple Barrel Hinge', [-sign * 0.16, 0, 0.2]);
        pivot.add(hinge);
      });

      const leafMeshGroup = new THREE.Group();
      leafMeshGroup.position.set(sign * (leafW / 2), height / 2 + 0.015, 0);

      const doorPlate = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.01, height - 0.03, 0.055), frameMat);
      prepMesh(doorPlate, `Double-Skin ${thickness} Reinforced Leaf`, [0, 0, 0]);
      leafMeshGroup.add(doorPlate);

      const winW = leafW * 0.56;
      const winH = height * 0.32;
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.062), glassMat);
      glassPane.position.set(0, height * 0.18, 0);
      prepMesh(glassPane, 'Laminated Glazing Vision Lite', [0, 0, -0.26]);
      leafMeshGroup.add(glassPane);

      const barCount = Math.max(2, Math.round(winW * 6));
      for (let i = 0; i < barCount; i += 1) {
        const bx = -winW / 2 + ((i + 0.5) * winW) / barCount;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.018 * gaugeScale, winH, 0.072), infillMat);
        bar.position.set(bx, height * 0.18, 0);
        prepMesh(bar, 'Integrated Security Grille Bar', [0, 0, 0.22]);
        leafMeshGroup.add(bar);
      }

      const lowerPanel = new THREE.Mesh(
        new THREE.BoxGeometry(leafW * 0.64, height * 0.28, 0.07),
        infillMat,
      );
      lowerPanel.position.set(0, -height * 0.22, 0);
      prepMesh(lowerPanel, 'Internal Ribbed Kick Plate', [0, 0, 0.18]);
      leafMeshGroup.add(lowerPanel);

      const handleX = sign * (leafW / 2 - 0.1);
      const escutcheon = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.075), brushedSteelMat);
      escutcheon.position.set(handleX, -0.04, 0);
      prepMesh(escutcheon, 'Anti-Drill Mortise Lock Plate', [0, 0, 0.28]);
      leafMeshGroup.add(escutcheon);

      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.12), brassAccentMat);
      lever.position.set(handleX - sign * 0.03, -0.02, 0);
      prepMesh(lever, 'Solid Forged Lever Handle', [0, 0, 0.38]);
      leafMeshGroup.add(lever);

      pivot.add(leafMeshGroup);
      return pivot;
    };

    if (isDouble) {
      const leftPivot = buildDoorLeaf(width / 2, 'left');
      leftPivot.position.set(-width / 2, 0, 0);
      group.add(leftPivot);
      targets.doorLeftPivot = leftPivot;

      const rightPivot = buildDoorLeaf(width / 2, 'right');
      rightPivot.position.set(width / 2, 0, 0);
      group.add(rightPivot);
      targets.doorRightPivot = rightPivot;
    } else {
      const leftPivot = buildDoorLeaf(width, 'left');
      leftPivot.position.set(-width / 2, 0, 0);
      group.add(leftPivot);
      targets.doorLeftPivot = leftPivot;
    }
  } else if (category === 'Window Grille') {
    const sillHeight = 0.55;
    const wallSill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, sillHeight, 0.22), concreteMat);
    wallSill.position.set(0, sillHeight / 2, 0);
    prepMesh(wallSill, 'Masonry Opening Sill Base', [0, -0.2, 0]);
    group.add(wallSill);

    const winGroup = new THREE.Group();
    winGroup.position.set(0, sillHeight, 0);

    const frameThick = 0.045 * gaugeScale;
    const frameDepth = 0.075;

    const topF = new THREE.Mesh(new THREE.BoxGeometry(width, frameThick, frameDepth), frameMat);
    topF.position.set(0, height - frameThick / 2, 0);
    prepMesh(topF, `40×20×${thickness} Steel Perimeter Frame`, [0, 0.22, 0]);
    winGroup.add(topF);

    const botF = new THREE.Mesh(new THREE.BoxGeometry(width, frameThick, frameDepth), frameMat);
    botF.position.set(0, frameThick / 2, 0);
    prepMesh(botF, 'Weep-Slotted Bottom Frame Sill', [0, -0.08, 0]);
    winGroup.add(botF);

    [-width / 2 + frameThick / 2, width / 2 - frameThick / 2].forEach((fx, idx) => {
      const sign = idx === 0 ? -1 : 1;
      const sideF = new THREE.Mesh(new THREE.BoxGeometry(frameThick, height, frameDepth), frameMat);
      sideF.position.set(fx, height / 2, 0);
      prepMesh(sideF, 'Anchored Masonry Side Jamb', [sign * 0.22, 0, 0]);
      winGroup.add(sideF);
    });

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(width - frameThick * 2, height - frameThick * 2, 0.012),
      glassMat,
    );
    glass.position.set(0, height / 2, -0.01);
    prepMesh(glass, 'EPDM Gasketed Glass Panes', [0, 0, -0.28]);
    winGroup.add(glass);

    const vCount = Math.max(2, Math.round(width * 2.4));
    for (let i = 1; i < vCount; i += 1) {
      const mx = -width / 2 + (i * width) / vCount;
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.022 * gaugeScale, height - frameThick * 2, frameDepth * 0.72),
        infillMat,
      );
      mullion.position.set(mx, height / 2, 0.008);
      prepMesh(mullion, 'Cold-Rolled Steel Vertical Mullion', [0, 0, 0.16]);
      winGroup.add(mullion);
    }

    // Animated pivoting casement vent panel
    const ventW = Math.min(0.65, (width - frameThick * 2) * 0.42);
    const ventH = height * 0.62;
    const ventPivot = new THREE.Group();
    ventPivot.position.set(-width / 2 + frameThick + 0.02, height * 0.5, 0.025);

    const ventFrame = new THREE.Mesh(new THREE.BoxGeometry(ventW, ventH, 0.028), brushedSteelMat);
    ventFrame.position.set(ventW / 2, 0, 0);
    prepMesh(ventFrame, 'Operable Casement Vent Leaf', [0, 0, 0.26]);
    ventPivot.add(ventFrame);

    const ventLatch = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.09, 0.05), brassAccentMat);
    ventLatch.position.set(ventW - 0.04, 0, 0.02);
    prepMesh(ventLatch, 'Brass Casement Cremone Handle', [0, 0, 0.34]);
    ventPivot.add(ventLatch);

    winGroup.add(ventPivot);
    targets.windowVentPivot = ventPivot;

    const hCount = Math.max(1, Math.round(height * 1.6));
    for (let j = 1; j < hCount; j += 1) {
      const my = (j * height) / hCount;
      const transom = new THREE.Mesh(
        new THREE.BoxGeometry(width - frameThick * 2, 0.022 * gaugeScale, frameDepth * 0.72),
        infillMat,
      );
      transom.position.set(0, my, 0.008);
      prepMesh(transom, 'Horizontal Security Transom Bar', [0, 0, 0.18]);
      winGroup.add(transom);
    }

    if (material === 'Wrought Iron Bar') {
      for (let i = 1; i < vCount; i += 1) {
        const mx = -width / 2 + (i * width) / vCount;
        const collar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.04), brassAccentMat);
        collar.rotation.z = Math.PI / 4;
        collar.position.set(mx, height / 2, 0.02);
        prepMesh(collar, 'Forged Diamond Collar Node', [0, 0, 0.28]);
        winGroup.add(collar);
      }
    }

    group.add(winGroup);
  } else if (category === 'Metal Fabrication') {
    const baseW = 2.4;
    const baseD = 1.6;
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(baseW, 0.06, baseD), frameMat);
    basePlate.position.set(0, 0.03, 0);
    prepMesh(basePlate, '12mm CNC-Sheared Steel Baseplate', [0, -0.18, 0]);
    group.add(basePlate);

    [
      [-baseW / 2 + 0.16, -baseD / 2 + 0.16],
      [baseW / 2 - 0.16, -baseD / 2 + 0.16],
      [-baseW / 2 + 0.16, baseD / 2 - 0.16],
      [baseW / 2 - 0.16, baseD / 2 - 0.16],
    ].forEach(([bx, bz]) => {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.08, 6),
        brushedSteelMat,
      );
      bolt.position.set(bx, 0.07, bz);
      prepMesh(bolt, 'M20 Grade-8.8 Hex Anchor Bolt', [0, 0.18, 0]);
      group.add(bolt);
    });

    [-0.45, 0.45].forEach((rx) => {
      const sign = rx < 0 ? -1 : 1;
      const upright = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 0.22), frameMat);
      upright.position.set(rx, 0.82, -0.2);
      prepMesh(upright, 'TIG-Welded Structural C-Channel Rib', [sign * 0.26, 0, 0]);
      group.add(upright);

      const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.65, 0.65), brassAccentMat);
      gusset.rotation.x = Math.PI / 4;
      gusset.position.set(rx, 0.38, 0.22);
      prepMesh(gusset, '45° Laser-Cut Structural Gusset', [sign * 0.26, 0, 0.34]);
      group.add(gusset);
    });

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.4, 24), brushedSteelMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0, 1.25, -0.2);
    prepMesh(shaft, 'Lathe-Turned Stainless Cross-Shaft', [0, 0.32, 0]);
    targets.fabShaft = shaft;
    group.add(shaft);

    const topCrossbar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.34), infillMat);
    topCrossbar.position.set(0, 1.62, -0.2);
    prepMesh(topCrossbar, 'Milled Upper Load-Bearing Bridge', [0, 0.48, 0]);
    group.add(topCrossbar);
  } else if (category === 'Repair & Restoration') {
    const footing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 1.8), concreteMat);
    footing.position.set(0, 0.04, 0);
    prepMesh(footing, 'Restored Concrete Pier Footing', [0, -0.2, 0]);
    group.add(footing);

    const baseFlange = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.95), brushedSteelMat);
    baseFlange.position.set(0, 0.105, 0);
    prepMesh(baseFlange, '10mm Replacement Anchor Flange', [0, -0.06, 0]);
    group.add(baseFlange);

    const lowerCol = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.1, 0.32), frameMat);
    lowerCol.position.set(0, 0.68, 0);
    prepMesh(lowerCol, 'Existing Structural H-Column Base', [0, 0, 0]);
    group.add(lowerCol);

    const upperCol = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.32), infillMat);
    upperCol.position.set(0, 1.78, 0);
    prepMesh(upperCol, 'Splice-Matched Replacement Section', [0, 0.3, 0]);
    group.add(upperCol);

    const weldCollar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.38), brushedSteelMat);
    weldCollar.position.set(0, 1.24, 0);
    prepMesh(weldCollar, 'Full-Penetration E7018 Weld Collar', [0, 0.12, 0]);
    group.add(weldCollar);

    [
      [0, 0.19, 0, 1],
      [0, -0.19, 0, -1],
    ].forEach(([px, pz, dx, dz]) => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.04), brassAccentMat);
      plate.position.set(px, 1.24, pz);
      prepMesh(plate, '8mm Bolted Splice Reinforcement Plate', [dx * 0.32, 0.12, dz * 0.32]);
      targets.repairPlates.push({
        mesh: plate,
        dir: new THREE.Vector3(dx, 0, dz),
        base: plate.position.clone(),
      });
      group.add(plate);
    });
    [
      [0.19, 0, 1, 0],
      [-0.19, 0, -1, 0],
    ].forEach(([px, pz, dx, dz]) => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, 0.28), brassAccentMat);
      plate.position.set(px, 1.24, pz);
      prepMesh(plate, '8mm Lateral Shear Gusset Plate', [dx * 0.32, 0.12, dz * 0.32]);
      targets.repairPlates.push({
        mesh: plate,
        dir: new THREE.Vector3(dx, 0, dz),
        base: plate.position.clone(),
      });
      group.add(plate);
    });

    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.35, 0.09), brushedSteelMat);
    brace.rotation.z = -Math.PI / 5;
    brace.position.set(0.55, 0.68, 0);
    prepMesh(brace, 'Diagonal Knee-Brace Compression Strut', [0.32, 0.1, 0]);
    group.add(brace);
  } else {
    const clearHeight = 2.6;
    const span = height;
    const colSize = 0.1 * gaugeScale;

    const colPositions: Array<[number, number]> = [
      [-width / 2 + 0.15, -span / 2 + 0.15],
      [width / 2 - 0.15, -span / 2 + 0.15],
      [-width / 2 + 0.15, span / 2 - 0.15],
      [width / 2 - 0.15, span / 2 - 0.15],
    ];

    colPositions.forEach(([cx, cz]) => {
      const sx = cx < 0 ? -1 : 1;
      const sz = cz < 0 ? -1 : 1;
      const basePlate = new THREE.Mesh(
        new THREE.BoxGeometry(colSize * 2.2, 0.025, colSize * 2.2),
        brushedSteelMat,
      );
      basePlate.position.set(cx, 0.0125, cz);
      prepMesh(basePlate, 'Anchor-Bolted Base Shoe Plate', [sx * 0.15, -0.14, sz * 0.15]);
      group.add(basePlate);

      const post = new THREE.Mesh(new THREE.BoxGeometry(colSize, clearHeight, colSize), frameMat);
      post.position.set(cx, clearHeight / 2, cz);
      prepMesh(post, `100×100×${thickness} Vertical Support Column`, [sx * 0.15, 0, sz * 0.15]);
      group.add(post);
    });

    [-span / 2 + 0.15, span / 2 - 0.15].forEach((bz) => {
      const sz = bz < 0 ? -1 : 1;
      const eave = new THREE.Mesh(new THREE.BoxGeometry(width, 0.11, 0.07), frameMat);
      eave.position.set(0, clearHeight, bz);
      prepMesh(eave, 'Longitudinal Steel Eave Beam', [0, 0.18, sz * 0.22]);
      group.add(eave);
    });

    const trussCount = Math.max(2, Math.min(5, Math.round(width / 1.8) + 1));
    const ridgeRise = 0.36;
    for (let t = 0; t < trussCount; t += 1) {
      const tx = -width / 2 + 0.15 + (t * (width - 0.3)) / Math.max(1, trussCount - 1);
      const botChord = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, span), frameMat);
      botChord.position.set(tx, clearHeight + 0.05, 0);
      prepMesh(botChord, 'Clear-Span Truss Bottom Chord', [0, 0.28, 0]);
      group.add(botChord);

      const topChord = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.065, span + 0.25), frameMat);
      topChord.position.set(tx, clearHeight + 0.05 + ridgeRise / 2, 0);
      topChord.rotation.x = Math.atan2(ridgeRise, span);
      prepMesh(topChord, 'Sloped Truss Top Rafter Chord', [0, 0.38, 0]);
      group.add(topChord);

      const webStruts = 4;
      for (let w = 0; w < webStruts; w += 1) {
        const wz = -span / 2 + ((w + 0.5) * span) / webStruts;
        const strutH = ((w + 0.5) / webStruts) * ridgeRise;
        const strut = new THREE.Mesh(
          new THREE.BoxGeometry(0.035, Math.max(0.06, strutH), 0.035),
          brushedSteelMat,
        );
        strut.position.set(tx, clearHeight + 0.05 + strutH / 2, wz);
        prepMesh(strut, 'Warren Truss Web Diagonal Strut', [0, 0.32, 0]);
        group.add(strut);
      }
    }

    const roofAngle = Math.atan2(ridgeRise, span);
    const roofGroup = new THREE.Group();
    const roofBaseY = clearHeight + 0.1 + ridgeRise / 2;
    roofGroup.position.set(0, roofBaseY, 0);
    roofGroup.rotation.x = roofAngle;

    const roofSheet = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.25, 0.03, span + 0.35),
      infillMat,
    );
    prepMesh(roofSheet, 'Insulated Standing-Seam Roof Deck', [0, 0.6, 0]);
    roofGroup.add(roofSheet);

    const ribCount = Math.max(6, Math.round(width * 3));
    for (let r = 0; r < ribCount; r += 1) {
      const rx = -width / 2 + (r * width) / Math.max(1, ribCount - 1);
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.035, 0.045, span + 0.35),
        brassAccentMat,
      );
      rib.position.set(rx, 0.02, 0);
      prepMesh(rib, 'Standing-Seam Structural Roof Rib', [0, 0.72, 0]);
      roofGroup.add(rib);
    }

    targets.trussRoofGroup = roofGroup;
    targets.trussRoofBaseY = roofBaseY;
    group.add(roofGroup);
  }

  return {group, targets};
}

export function Metalwork3DViewer({
  category,
  material,
  thickness,
  finish,
  width,
  height,
  surfaceTone = 'auto',
  className = '',
}: Metalwork3DProps) {
  const {theme} = useTheme();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [cycleActive, setCycleActive] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const isCharcoal =
    surfaceTone === 'charcoal' || (surfaceTone === 'auto' && theme === 'dark');

  const stateRef = useRef({
    autoRotate: true,
    cycleActive: false,
    exploded: false,
  });

  stateRef.current.autoRotate = autoRotate;
  stateRef.current.cycleActive = cycleActive;
  stateRef.current.exploded = exploded;

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    assemblyGroup: THREE.Group | null;
    targets: AnimationTargets;
    maps: {roughnessMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture};
    isSoftwareGl: boolean;
    requestRender: () => void;
    fitCamera: (w: number, h: number, cat: ViewerCategory, preset?: CameraPreset, immediate?: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) {
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const bgHex = isCharcoal ? 0x161614 : 0xeaeae4;
    const gridMajor = isCharcoal ? 0x353530 : 0xbdbdb4;
    const gridMinor = isCharcoal ? 0x22221f : 0xd8d8d0;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.028);

    const rect = container.getBoundingClientRect();
    const initW = Math.max(200, rect.width || 560);
    const initH = Math.max(200, rect.height || 340);

    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 100);
    camera.position.set(3.8, 2.2, 5.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isCharcoal ? 1.18 : 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initW, initH, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const maps = createBrushedSteelMaps(renderer.capabilities.getMaxAnisotropy());

    const hemiLight = new THREE.HemisphereLight(
      isCharcoal ? 0xf4f4f1 : 0xf7f7f4,
      isCharcoal ? 0x2a2a26 : 0x7a7a72,
      isCharcoal ? 0.85 : 0.95,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.25);
    keyLight.position.set(6, 9, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const primaryRimLight = new THREE.DirectionalLight(0xffe7cf, 1.55);
    primaryRimLight.position.set(-6.5, 5.5, -6.5);
    scene.add(primaryRimLight);

    const secondaryRimLight = new THREE.DirectionalLight(0xe4e4de, 0.8);
    secondaryRimLight.position.set(5, 3.5, -6);
    scene.add(secondaryRimLight);

    const shadowTex = createContactShadowTexture();
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: isCharcoal ? 0.56 : 0.36,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.004;
    scene.add(shadowPlane);

    const gridHelper = new THREE.GridHelper(18, 24, gridMajor, gridMinor);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.minDistance = 2.0;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = !isSoftwareGl && stateRef.current.autoRotate;
    controls.autoRotateSpeed = 0.85;

    const cameraGoal: CameraGoal = {
      pos: new THREE.Vector3(),
      target: new THREE.Vector3(),
      active: false,
    };

    const fitCamera = (
      w: number,
      h: number,
      cat: ViewerCategory,
      preset: CameraPreset = 'iso',
      immediate = false,
    ) => {
      const isCompact = cat === 'Metal Fabrication' || cat === 'Repair & Restoration';
      const span = isCompact ? 2.4 : Math.max(w, h, cat === 'Shade Structure' ? 4.2 : 2.2);
      const dist = Math.max(3.2, span * 1.45);
      const targetY =
        cat === 'Shade Structure'
          ? 1.5
          : isCompact
            ? 0.9
            : h * 0.48 + (cat === 'Window Grille' ? 0.4 : 0);

      let nextPos: THREE.Vector3;
      if (preset === 'front') {
        nextPos = new THREE.Vector3(0, targetY + 0.15, dist * 1.05);
      } else if (preset === 'side') {
        nextPos = new THREE.Vector3(dist * 1.05, targetY + dist * 0.16, 0.2);
      } else {
        nextPos = new THREE.Vector3(dist * 0.62, targetY + dist * 0.3, dist * 0.85);
      }
      const nextTarget = new THREE.Vector3(0, targetY, 0);

      if (immediate || isSoftwareGl) {
        cameraGoal.active = false;
        camera.position.copy(nextPos);
        controls.target.copy(nextTarget);
        controls.update();
      } else {
        cameraGoal.pos.copy(nextPos);
        cameraGoal.target.copy(nextTarget);
        cameraGoal.active = true;
      }
    };

    const cancelCameraGoal = () => {
      cameraGoal.active = false;
    };
    controls.addEventListener('start', cancelCameraGoal);

    // Raycaster for interactive part inspection
    const raycaster = new THREE.Raycaster();
    let lastRaycast = 0;
    let activeHoverMesh: THREE.Mesh | null = null;

    const clearHoverHighlight = () => {
      if (activeHoverMesh && activeHoverMesh.material instanceof THREE.MeshStandardMaterial) {
        activeHoverMesh.material.emissive.setHex(0x000000);
      }
      activeHoverMesh = null;
      canvas.style.cursor = 'grab';
      setHoveredPart(null);
    };

    const onPointerMove = (event: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycast < 55) {
        return;
      }
      lastRaycast = now;
      const refs = sceneRefs.current;
      if (!refs || refs.targets.inspectables.length === 0) {
        return;
      }

      const bounds = canvas.getBoundingClientRect();
      _rayMouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      _rayMouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(refs.targets.inspectables, false);

      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        if (hitMesh !== activeHoverMesh) {
          if (activeHoverMesh && activeHoverMesh.material instanceof THREE.MeshStandardMaterial) {
            activeHoverMesh.material.emissive.setHex(0x000000);
          }
          activeHoverMesh = hitMesh;
          if (hitMesh.material instanceof THREE.MeshStandardMaterial) {
            // Note: shared materials would highlight siblings; clone once if needed
            if (!hitMesh.userData.clonedForHover) {
              hitMesh.material = hitMesh.material.clone();
              hitMesh.userData.clonedForHover = true;
            }
            (hitMesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x3a1805);
          }
          setHoveredPart(String(hitMesh.userData.partSpec || 'Structural Steel Component'));
          refs.requestRender();
        }
        canvas.style.cursor = 'crosshair';
      } else if (activeHoverMesh) {
        clearHoverHighlight();
        refs.requestRender();
      }
    };

    const onPointerLeave = () => {
      if (activeHoverMesh) {
        clearHoverHighlight();
        sceneRefs.current?.requestRender();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let currentExplodeMix = 0;
    let cycleClock = 0;
    let cycleAmplitude = 0;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) {
              gl.deleteSync(sync);
            }
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const runStep = () => {
      if (disposed) {
        return;
      }
      const delta = Math.min(0.05, clock.getDelta());
      const refs = sceneRefs.current;
      let needsAnotherFrame = false;

      if (refs) {
        if (cameraGoal.active) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraGoal.pos.x, 6.0, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraGoal.pos.y, 6.0, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraGoal.pos.z, 6.0, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, cameraGoal.target.x, 6.0, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, cameraGoal.target.y, 6.0, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, cameraGoal.target.z, 6.0, delta);

          if (
            camera.position.distanceTo(cameraGoal.pos) < 0.015 &&
            controls.target.distanceTo(cameraGoal.target) < 0.015
          ) {
            camera.position.copy(cameraGoal.pos);
            controls.target.copy(cameraGoal.target);
            cameraGoal.active = false;
          } else {
            needsAnotherFrame = true;
          }
        }

        controls.autoRotate = !isSoftwareGl && stateRef.current.autoRotate;
        if (controls.autoRotate || controls.enableDamping || cameraGoal.active) {
          controls.update();
        }

        // Smooth Exploded Assembly interpolation
        const targetExplode = stateRef.current.exploded ? 1 : 0;
        if (Math.abs(currentExplodeMix - targetExplode) > 0.002) {
          currentExplodeMix = THREE.MathUtils.damp(currentExplodeMix, targetExplode, 6.0, delta);
          needsAnotherFrame = true;
        } else {
          currentExplodeMix = targetExplode;
        }

        for (const item of refs.targets.explodeParts) {
          item.obj.position.set(
            item.base.x + item.offset.x * currentExplodeMix,
            item.base.y + item.offset.y * currentExplodeMix,
            item.base.z + item.offset.z * currentExplodeMix,
          );
        }

        // Smooth Mechanical Cycle animation for every metalwork assembly
        const targetCycleAmp = stateRef.current.cycleActive ? 1 : 0;
        if (Math.abs(cycleAmplitude - targetCycleAmp) > 0.002 || stateRef.current.cycleActive) {
          cycleAmplitude = THREE.MathUtils.damp(cycleAmplitude, targetCycleAmp, 5.5, delta);
          if (stateRef.current.cycleActive) {
            cycleClock += delta * 1.45;
          }
          needsAnotherFrame = true;
        }

        const wave = ((1 - Math.cos(cycleClock)) * 0.5) * cycleAmplitude;

        if (refs.targets.gateLeaf) {
          const slideX = wave * refs.targets.slideSpan;
          refs.targets.gateLeaf.position.x = slideX;
          for (const wheel of refs.targets.gateWheels) {
            wheel.rotation.z = -slideX / 0.042;
          }
        }
        if (refs.targets.doorLeftPivot) {
          refs.targets.doorLeftPivot.rotation.y = -wave * (Math.PI * 0.42);
        }
        if (refs.targets.doorRightPivot) {
          refs.targets.doorRightPivot.rotation.y = wave * (Math.PI * 0.42);
        }
        if (refs.targets.windowVentPivot) {
          refs.targets.windowVentPivot.rotation.y = -wave * (Math.PI * 0.28);
        }
        if (refs.targets.trussRoofGroup) {
          refs.targets.trussRoofGroup.position.y = refs.targets.trussRoofBaseY + wave * 0.45;
        }
        if (refs.targets.fabShaft && stateRef.current.cycleActive) {
          refs.targets.fabShaft.rotation.x = cycleClock * 1.8;
        }
        if (refs.targets.repairPlates.length > 0 && !stateRef.current.exploded) {
          for (const plate of refs.targets.repairPlates) {
            plate.mesh.position.set(
              plate.base.x + plate.dir.x * wave * 0.24,
              plate.base.y,
              plate.base.z + plate.dir.z * wave * 0.24,
            );
          }
        }

        if (!isSoftwareGl && stateRef.current.autoRotate) {
          needsAnotherFrame = true;
        }
      }

      renderer.render(scene, camera);

      const finishFrame = () => {
        renderBusy = false;
        if (!disposed && (renderDirty || needsAnotherFrame)) {
          renderDirty = false;
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(finishFrame);
      } else {
        finishFrame();
      }
    };

    const requestRender = () => {
      if (disposed) {
        return;
      }
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(runStep);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    controls.addEventListener('change', requestRender);

    let lastObsW = Math.round(initW);
    let lastObsH = Math.round(initH);
    let resizeRafId = 0;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) {
        return;
      }
      const w = Math.max(200, Math.round(entry.contentRect.width));
      const h = Math.max(200, Math.round(entry.contentRect.height));
      if (w === lastObsW && h === lastObsH) {
        return;
      }
      lastObsW = w;
      lastObsH = h;
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        if (disposed) {
          return;
        }
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      });
    });
    resizeObserver.observe(container);

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      controls,
      assemblyGroup: null,
      targets: {
        gateLeaf: null,
        gateWheels: [],
        doorLeftPivot: null,
        doorRightPivot: null,
        windowVentPivot: null,
        trussRoofGroup: null,
        trussRoofBaseY: 0,
        fabShaft: null,
        repairPlates: [],
        slideSpan: 2,
        explodeParts: [],
        inspectables: [],
      },
      maps,
      isSoftwareGl,
      requestRender,
      fitCamera,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRafId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      controls.removeEventListener('start', cancelCameraGoal);
      controls.removeEventListener('change', requestRender);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      if (sceneRefs.current?.assemblyGroup) {
        scene.remove(sceneRefs.current.assemblyGroup);
        disposeGroup(sceneRefs.current.assemblyGroup);
      }
      gridHelper.geometry.dispose();
      if (Array.isArray(gridHelper.material)) {
        gridHelper.material.forEach((m) => m.dispose());
      } else {
        gridHelper.material.dispose();
      }
      maps.roughnessMap.dispose();
      maps.bumpMap.dispose();
      shadowPlane.geometry.dispose();
      shadowPlaneMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      sceneRefs.current = null;
    };
  }, [isCharcoal]);

  const prevCategoryRef = useRef<ViewerCategory>(category);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) {
      return;
    }
    if (refs.assemblyGroup) {
      refs.scene.remove(refs.assemblyGroup);
      disposeGroup(refs.assemblyGroup);
    }

    const {group, targets} = buildMetalworkAssembly(
      {
        category,
        material,
        thickness,
        finish,
        width,
        height,
      },
      refs.maps,
      wireframeMode,
    );
    refs.scene.add(group);
    refs.assemblyGroup = group;
    refs.targets = targets;
    setHoveredPart(null);

    const switchedCategory = prevCategoryRef.current !== category;
    prevCategoryRef.current = category;
    refs.fitCamera(width, height, category, 'iso', !switchedCategory && wireframeMode);
    refs.requestRender();
  }, [category, material, thickness, finish, width, height, wireframeMode, isCharcoal]);

  useEffect(() => {
    sceneRefs.current?.requestRender();
  }, [autoRotate, cycleActive, exploded]);

  const cycleLabel =
    category === 'Sliding Gate'
      ? cycleActive
        ? 'Stop Gate'
        : 'Slide Gate'
      : category === 'Security Door'
        ? cycleActive
          ? 'Stop Door'
          : 'Swing Door'
        : category === 'Window Grille'
          ? cycleActive
            ? 'Close Vent'
            : 'Open Vent'
          : cycleActive
            ? 'Stop Motion'
            : 'Animate';

  return (
    <div
      className={`relative overflow-hidden rounded-[2px] border ${
        isCharcoal
          ? 'border-[#2D2D29] bg-[#161614]'
          : 'border-[#D8D8D2] bg-[#EAEAE4]'
      } ${className}`}
    >
      <div
        ref={mountRef}
        className="h-full w-full min-h-[260px] cursor-grab active:cursor-grabbing"
      />

      {/* Quiet, unboxed architectural hover readout (no pill boxes or corner badges) */}
      <div
        className={`pointer-events-none absolute top-3 left-3.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.12em] ${
          isCharcoal ? 'text-[#A8A8A0]' : 'text-[#4A4A45]'
        }`}
      >
        {hoveredPart
          ? hoveredPart
          : wireframeMode
            ? 'CAD Wireframe Geometry · ±1.5 mm'
            : 'Hover steel part to inspect · Drag to orbit'}
      </div>

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#111111]/92 p-6 text-center font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.1em] text-[#F4F4F1]">
          3D viewport paused by graphics driver. Switch to 2D CAD view or reload.
        </div>
      )}

      {/* Single compact bottom control dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3">
        <div
          className={`pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-[2px] border p-1 ${
            isCharcoal
              ? 'border-[#2D2D29] bg-[#111111]/95 text-[#F4F4F1]'
              : 'border-[#D8D8D2] bg-[#F4F4F1]/95 text-[#111111]'
          }`}
        >
          <button
            type="button"
            onClick={() => setCycleActive((prev) => !prev)}
            className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              cycleActive
                ? 'bg-[#C85A17] text-white'
                : isCharcoal
                  ? 'bg-[#F4F4F1] text-[#111111] hover:bg-white'
                  : 'bg-[#111111] text-[#F4F4F1] hover:bg-[#262624]'
            }`}
          >
            {cycleActive ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {cycleLabel}
          </button>

          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-[1px] border px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              exploded
                ? 'border-[#C85A17] bg-[#C85A17] text-white'
                : isCharcoal
                  ? 'border-[#2D2D29] bg-[#1B1B19] text-[#D8D8D2] hover:border-[#52524E]'
                  : 'border-[#D8D8D2] bg-white text-[#111111] hover:border-[#111111]'
            }`}
          >
            <Layers className="h-3 w-3" />
            {exploded ? 'Assemble' : 'Explode'}
          </button>

          <button
            type="button"
            onClick={() => setWireframeMode((prev) => !prev)}
            className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-[1px] border px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              wireframeMode
                ? 'border-[#C85A17] bg-[#C85A17] text-white'
                : isCharcoal
                  ? 'border-[#2D2D29] bg-[#1B1B19] text-[#D8D8D2] hover:border-[#52524E]'
                  : 'border-[#D8D8D2] bg-white text-[#111111] hover:border-[#111111]'
            }`}
          >
            <Box className="h-3 w-3" />
            {wireframeMode ? 'Solid' : 'Wireframe'}
          </button>

          <div
            className={`hidden sm:flex items-center border-l pl-1 gap-1 ${
              isCharcoal ? 'border-[#2D2D29]' : 'border-[#D8D8D2]'
            }`}
          >
            {(['iso', 'front', 'side'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAutoRotate(false);
                  sceneRefs.current?.fitCamera(width, height, category, preset, false);
                  sceneRefs.current?.requestRender();
                }}
                className={`min-h-[30px] rounded-[1px] px-2 py-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                  isCharcoal
                    ? 'text-[#A8A8A0] hover:bg-[#1B1B19] hover:text-[#F4F4F1]'
                    : 'text-[#585852] hover:bg-white hover:text-[#111111]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`inline-flex min-h-[30px] items-center gap-1 rounded-[1px] border px-2 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              isCharcoal
                ? 'border-[#2D2D29] bg-[#1B1B19] text-[#D8D8D2] hover:border-[#52524E]'
                : 'border-[#D8D8D2] bg-white text-[#111111] hover:border-[#111111]'
            }`}
          >
            {autoRotate ? 'Pause' : 'Orbit'}
          </button>

          <button
            type="button"
            onClick={() => {
              setCycleActive(false);
              setExploded(false);
              sceneRefs.current?.fitCamera(width, height, category, 'iso', false);
              sceneRefs.current?.requestRender();
            }}
            aria-label="Reset 3D camera angle"
            className={`inline-flex min-h-[30px] items-center gap-1 rounded-[1px] border px-2 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              isCharcoal
                ? 'border-[#2D2D29] bg-[#1B1B19] text-[#D8D8D2] hover:border-[#52524E]'
                : 'border-[#D8D8D2] bg-white text-[#111111] hover:border-[#111111]'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
