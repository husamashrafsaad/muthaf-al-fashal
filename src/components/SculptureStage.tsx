"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { SculptureKey } from "@/lib/constants";
import { SculptureEmblem } from "./SculptureEmblem";

export type CameraViewPreset = "hero" | "front" | "aerial";

const PRESET_ANGLES: Record<CameraViewPreset, { theta: number; phi: number }> = {
  hero: { theta: -0.58, phi: 1.22 },
  front: { theta: 0, phi: 1.38 },
  aerial: { theta: -0.45, phi: 0.52 },
};

function getRadiusForAspect(aspect: number): number {
  return aspect < 0.85 ? 8.85 : aspect < 1.15 ? 8.35 : 8.05;
}

function shortestAngleDelta(fromRad: number, toRad: number): number {
  let delta = (toRad - fromRad + Math.PI) % (Math.PI * 2);
  if (delta < 0) delta += Math.PI * 2;
  return delta - Math.PI;
}

interface MuseumMaterials {
  darkBronze: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  carvedStone: THREE.MeshStandardMaterial;
  museumGold: THREE.MeshStandardMaterial;
  glazedLapis: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  walnutWood: THREE.MeshStandardMaterial;
  parchment: THREE.MeshStandardMaterial;
  obsidianLeather: THREE.MeshStandardMaterial;
  warmGlow: THREE.MeshStandardMaterial;
}

interface SculptureBuild {
  root: THREE.Group;
  initialRotation: [number, number];
  kineticUpdate: (elapsedSec: number) => void;
}

function createLCG(seedInit: number): () => number {
  let seed = seedInit >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
}

function createTravertineTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const rand = createLCG(7919);

  // Cool honed limestone/plaster canvas so architectural surfaces stay crisp and matte
  ctx.fillStyle = "#F3F5F8";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const wave =
      Math.sin((y / size) * Math.PI * 6) * 0.55 +
      Math.sin((y / size) * Math.PI * 16 + 1.1) * 0.35 +
      (rand() - 0.5) * 0.28;
    if (wave > 0.24) {
      ctx.fillStyle = `rgba(148, 163, 184, ${Math.min(0.16, (wave - 0.24) * 0.14)})`;
      ctx.fillRect(0, y, size, 1.4);
    } else if (wave < -0.24) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.24, (-wave - 0.24) * 0.2)})`;
      ctx.fillRect(0, y, size, 1.4);
    }
  }

  for (let s = 0; s < 36; s++) {
    const startY = rand() * size;
    const alpha = 0.05 + rand() * 0.07;
    ctx.strokeStyle =
      rand() > 0.45 ? `rgba(134, 148, 168, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 0.7 + rand() * 1.2;
    ctx.beginPath();
    ctx.moveTo(0, startY);
    for (let x = 16; x <= size; x += 16) {
      ctx.lineTo(x, startY + (rand() - 0.5) * 2.8);
    }
    ctx.stroke();
  }

  for (let p = 0; p < 460; p++) {
    const px = rand() * size;
    const py = rand() * size;
    const r = 0.5 + rand() * 1.2;
    ctx.fillStyle =
      rand() > 0.38
        ? `rgba(124, 138, 160, ${0.06 + rand() * 0.08})`
        : `rgba(255, 255, 255, 0.16)`;
    ctx.fillRect(px, py, r * 1.5, r);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.2, 1.2);
  texture.needsUpdate = true;
  return texture;
}

function createMineralGrainTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const rand = createLCG(4219);

  for (let y = 0; y < size; y++) {
    const strata =
      Math.sin((y / size) * Math.PI * 10) * 11 + Math.cos((y / size) * Math.PI * 22) * 5;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const noise = (rand() - 0.5) * 26;
      const pore = rand() > 0.968 ? (rand() > 0.45 ? -40 : 24) : 0;
      const val = Math.max(0, Math.min(255, Math.round(132 + strata + noise + pore)));
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.6, 1.6);
  texture.needsUpdate = true;
  return texture;
}

function createSunbeamAlphaTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "rgb(0, 0, 0)");
  grad.addColorStop(0.14, "rgb(235, 235, 235)");
  grad.addColorStop(0.45, "rgb(190, 190, 190)");
  grad.addColorStop(0.82, "rgb(70, 70, 70)");
  grad.addColorStop(1, "rgb(0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createDustMoteTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, "rgba(236, 244, 255, 1)");
  grad.addColorStop(0.32, "rgba(158, 190, 236, 0.7)");
  grad.addColorStop(0.7, "rgba(104, 145, 206, 0.2)");
  grad.addColorStop(1, "rgba(104, 145, 206, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createMuseumMaterials(
  travertineTex: THREE.CanvasTexture | null,
  grainTex: THREE.CanvasTexture | null,
): MuseumMaterials {
  return {
    darkBronze: new THREE.MeshStandardMaterial({
      color: "#1C2432",
      metalness: 0.62,
      roughness: 0.36,
      envMapIntensity: 1.05,
      bumpMap: grainTex,
      bumpScale: 0.006,
    }),
    travertine: new THREE.MeshStandardMaterial({
      color: "#F2F5F9",
      metalness: 0.02,
      roughness: 0.76,
      envMapIntensity: 0.52,
      map: travertineTex,
      bumpMap: grainTex,
      bumpScale: 0.016,
    }),
    carvedStone: new THREE.MeshStandardMaterial({
      color: "#C6D0DE",
      metalness: 0.02,
      roughness: 0.85,
      envMapIntensity: 0.44,
      map: travertineTex,
      bumpMap: grainTex,
      bumpScale: 0.018,
    }),
    museumGold: new THREE.MeshStandardMaterial({
      color: "#94A3B8",
      metalness: 0.82,
      roughness: 0.26,
      envMapIntensity: 1.25,
    }),
    glazedLapis: new THREE.MeshStandardMaterial({
      color: "#14305C",
      metalness: 0.22,
      roughness: 0.34,
      envMapIntensity: 1.0,
      bumpMap: grainTex,
      bumpScale: 0.006,
    }),
    terracotta: new THREE.MeshStandardMaterial({
      color: "#1E437A",
      metalness: 0.06,
      roughness: 0.68,
      envMapIntensity: 0.55,
      bumpMap: grainTex,
      bumpScale: 0.014,
    }),
    walnutWood: new THREE.MeshStandardMaterial({
      color: "#232B38",
      metalness: 0.12,
      roughness: 0.48,
      bumpMap: grainTex,
      bumpScale: 0.01,
    }),
    parchment: new THREE.MeshStandardMaterial({
      color: "#EBF0F6",
      metalness: 0.02,
      roughness: 0.84,
      bumpMap: grainTex,
      bumpScale: 0.008,
    }),
    obsidianLeather: new THREE.MeshStandardMaterial({
      color: "#111620",
      metalness: 0.14,
      roughness: 0.54,
      bumpMap: grainTex,
      bumpScale: 0.014,
    }),
    warmGlow: new THREE.MeshStandardMaterial({
      color: "#DCEAFF",
      emissive: "#7EA7E6",
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.1,
    }),
  };
}

function createCenteredExtrude(
  shape: THREE.Shape,
  depth: number,
  bevelSize = 0.014,
  bevelThickness = 0.018,
  curveSegments = 18,
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize,
    bevelThickness,
    bevelSegments: 3,
    curveSegments,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

function createFlutedShaftGeometry(
  bottomRadius: number,
  topRadius: number,
  height: number,
  flutes = 12,
  fluteDepth = 0.012,
): THREE.CylinderGeometry {
  const geo = new THREE.CylinderGeometry(topRadius, bottomRadius, height, 84, 14, false);
  const pos = geo.attributes.position;
  const halfH = height / 2;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.001) continue;

    const t = (y + halfH) / height;
    const band = Math.min(1, Math.min(t / 0.1, (1 - t) / 0.1));
    const smoothBand = band * band * (3 - 2 * band);
    const angle = Math.atan2(z, x);
    const fluteWave = Math.max(0, Math.cos(angle * flutes));
    const offset = -fluteDepth * fluteWave * smoothBand;
    const scale = (r + offset) / r;
    pos.setX(i, x * scale);
    pos.setZ(i, z * scale);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createAnnulusSectorShape(
  innerR: number,
  outerR: number,
  angleStart: number,
  angleEnd: number,
): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(Math.cos(angleStart) * outerR, Math.sin(angleStart) * outerR);
  shape.absarc(0, 0, outerR, angleStart, angleEnd, angleStart > angleEnd);
  shape.lineTo(Math.cos(angleEnd) * innerR, Math.sin(angleEnd) * innerR);
  shape.absarc(0, 0, innerR, angleEnd, angleStart, angleStart < angleEnd);
  shape.closePath();
  return shape;
}

function addMoldedColumn(
  parent: THREE.Object3D,
  mats: MuseumMaterials,
  x: number,
  z: number,
  baseY: number,
  shaftHeight: number,
  bottomR: number,
  topR: number,
): number {
  // Molded bronze-trimmed Attic/Mesopotamian base
  const baseH = 0.15;
  const baseProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(bottomR * 1.52, 0),
    new THREE.Vector2(bottomR * 1.52, 0.036),
    new THREE.Vector2(bottomR * 1.32, 0.052),
    new THREE.Vector2(bottomR * 1.38, 0.084),
    new THREE.Vector2(bottomR * 1.15, 0.115),
    new THREE.Vector2(bottomR * 1.04, baseH),
    new THREE.Vector2(0, baseH),
  ];
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 32), mats.darkBronze);
  baseMesh.position.set(x, baseY, z);
  parent.add(baseMesh);

  const footRing = new THREE.Mesh(
    new THREE.TorusGeometry(bottomR * 1.08, 0.012, 10, 32),
    mats.museumGold,
  );
  footRing.position.set(x, baseY + baseH, z);
  footRing.rotation.x = Math.PI / 2;
  parent.add(footRing);

  // Fluted travertine shaft
  const shaftCenterY = baseY + baseH + shaftHeight / 2;
  const shaft = new THREE.Mesh(
    createFlutedShaftGeometry(bottomR, topR, shaftHeight, 12, bottomR * 0.085),
    mats.travertine,
  );
  shaft.position.set(x, shaftCenterY, z);
  parent.add(shaft);

  // Molded capital & gold astragal ring
  const capBaseY = baseY + baseH + shaftHeight;
  const capNeck = new THREE.Mesh(
    new THREE.TorusGeometry(topR * 1.08, 0.012, 10, 32),
    mats.museumGold,
  );
  capNeck.position.set(x, capBaseY, z);
  capNeck.rotation.x = Math.PI / 2;
  parent.add(capNeck);

  const capH = 0.125;
  const capProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(topR * 1.02, 0),
    new THREE.Vector2(topR * 1.18, 0.035),
    new THREE.Vector2(topR * 1.48, 0.095),
    new THREE.Vector2(topR * 1.62, capH),
    new THREE.Vector2(0, capH),
  ];
  const capMesh = new THREE.Mesh(new THREE.LatheGeometry(capProfile, 32), mats.carvedStone);
  capMesh.position.set(x, capBaseY, z);
  parent.add(capMesh);

  const abacusH = 0.038;
  const abacus = new THREE.Mesh(
    new THREE.CylinderGeometry(topR * 1.72, topR * 1.68, abacusH, 8),
    mats.darkBronze,
  );
  abacus.position.set(x, capBaseY + capH + abacusH / 2, z);
  abacus.rotation.y = Math.PI / 8;
  parent.add(abacus);

  return capBaseY + capH + abacusH;
}

function createBaghdadiStarShape(outerRadius: number, innerRadius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const points = 16;
  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function buildProceduralSculpture(
  sculptureKey: SculptureKey,
  mats: MuseumMaterials,
): SculptureBuild {
  const root = new THREE.Group();
  let kineticUpdate: (t: number) => void = () => {};
  let initialRotation: [number, number] = [0.14, -0.42];

  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    position: [number, number, number] = [0, 0, 0],
    rotation: [number, number, number] = [0, 0, 0],
    parent: THREE.Object3D = root,
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    parent.add(mesh);
    return mesh;
  };

  switch (sculptureKey) {
    case "arch-plinth": {
      // صرح القبة والرواق العظيم — 12-column Classical-Modernist Alabaster & Antique-Gold Museum Rotunda
      // 1. Circular 4-Step Amphitheater Stylobate & Glazed-Lapis Sanctuary Medallion
      add(new THREE.CylinderGeometry(1.66, 1.72, 0.11, 64), mats.darkBronze, [0, -1.38, 0]);
      add(new THREE.TorusGeometry(1.655, 0.0085, 10, 84), mats.museumGold, [0, -1.324, 0], [Math.PI / 2, 0, 0]);

      const stepRadii = [1.56, 1.44, 1.32, 1.2] as const;
      const stepH = 0.05;
      let cursorY = -1.325;
      for (const stepR of stepRadii) {
        add(
          new THREE.CylinderGeometry(stepR, stepR + 0.012, stepH, 72),
          mats.travertine,
          [0, cursorY + stepH / 2, 0],
        );
        cursorY += stepH;
        add(
          new THREE.TorusGeometry(stepR, 0.008, 10, 84),
          mats.museumGold,
          [0, cursorY - 0.001, 0],
          [Math.PI / 2, 0, 0],
        );
      }
      const baseY = cursorY; // -1.125

      // Circular dark-bronze threshold accent ring framing the central sanctuary court
      add(new THREE.CylinderGeometry(0.925, 0.938, 0.012, 72), mats.darkBronze, [0, baseY + 0.006, 0]);

      // Central circular glazed-lapis sanctuary floor medallion (r = 0.86)
      const medallionH = 0.018;
      add(new THREE.CylinderGeometry(0.86, 0.86, medallionH, 72), mats.glazedLapis, [0, baseY + medallionH / 2, 0]);
      add(new THREE.TorusGeometry(0.862, 0.0095, 10, 72), mats.museumGold, [0, baseY + 0.016, 0], [Math.PI / 2, 0, 0]);
      const floorTopY = baseY + medallionH; // -1.107

      // Radial 8-pointed antique-gold Baghdadi sunburst star inlay on the lapis sanctuary floor
      const inlayY = floorTopY + 0.002;
      const outerInlayRing = add(
        new THREE.TorusGeometry(0.74, 0.0065, 8, 72),
        mats.museumGold,
        [0, inlayY, 0],
        [Math.PI / 2, 0, 0],
      );
      outerInlayRing.scale.z = 0.45;
      const innerInlayRing = add(
        new THREE.TorusGeometry(0.49, 0.006, 8, 72),
        mats.museumGold,
        [0, inlayY, 0],
        [Math.PI / 2, 0, 0],
      );
      innerInlayRing.scale.z = 0.45;

      const starInlayGroup = new THREE.Group();
      starInlayGroup.position.y = inlayY;
      const inlaySqSide = 0.78;
      const inlayHalf = inlaySqSide / 2;
      const inlayBarW = 0.016;
      const inlayBarH = 0.006;
      for (const rotY of [0, Math.PI / 4]) {
        const sq = new THREE.Group();
        sq.rotation.y = rotY;
        add(new THREE.BoxGeometry(inlaySqSide + inlayBarW, inlayBarH, inlayBarW), mats.museumGold, [0, 0, inlayHalf], [0, 0, 0], sq);
        add(new THREE.BoxGeometry(inlaySqSide + inlayBarW, inlayBarH, inlayBarW), mats.museumGold, [0, 0, -inlayHalf], [0, 0, 0], sq);
        add(new THREE.BoxGeometry(inlayBarW, inlayBarH, inlaySqSide - inlayBarW), mats.museumGold, [inlayHalf, 0, 0], [0, 0, 0], sq);
        add(new THREE.BoxGeometry(inlayBarW, inlayBarH, inlaySqSide - inlayBarW), mats.museumGold, [-inlayHalf, 0, 0], [0, 0, 0], sq);
        starInlayGroup.add(sq);
      }
      for (let k = 0; k < 8; k++) {
        const majorAngle = (k * Math.PI) / 4;
        add(
          new THREE.BoxGeometry(0.016, 0.006, 0.46),
          mats.museumGold,
          [Math.sin(majorAngle) * 0.52, 0, Math.cos(majorAngle) * 0.52],
          [0, majorAngle, 0],
          starInlayGroup,
        );
        const minorAngle = majorAngle + Math.PI / 8;
        add(
          new THREE.BoxGeometry(0.01, 0.005, 0.28),
          mats.museumGold,
          [Math.sin(minorAngle) * 0.47, 0, Math.cos(minorAngle) * 0.47],
          [0, minorAngle, 0],
          starInlayGroup,
        );
      }
      root.add(starInlayGroup);

      // 2. Twelve Tall Slender Fluted Alabaster Columns
      const colCount = 12;
      const colR = 1.04;
      const shaftHeight = 1.38;
      const bottomR = 0.062;
      const topR = 0.052;
      let colTopY = baseY + 1.693;
      for (let i = 0; i < colCount; i++) {
        const theta = ((i + 0.5) / colCount) * Math.PI * 2;
        const cx = Math.cos(theta) * colR;
        const cz = Math.sin(theta) * colR;
        colTopY = addMoldedColumn(root, mats, cx, cz, baseY, shaftHeight, bottomR, topR);
      }

      // 3. Sculpted Circular Entablature Drum (Alabaster Architrave, Lapis Frieze with 12 Gold Bosses, Projecting Cornice)
      const entabBaseY = colTopY; // +0.568
      const entabH = 0.262;
      const entabProfile = [
        new THREE.Vector2(0.935, 0),
        new THREE.Vector2(1.105, 0),
        new THREE.Vector2(1.105, 0.036),
        new THREE.Vector2(1.12, 0.04),
        new THREE.Vector2(1.12, 0.072),
        new THREE.Vector2(1.06, 0.072),
        new THREE.Vector2(1.06, 0.188),
        new THREE.Vector2(1.124, 0.188),
        new THREE.Vector2(1.124, 0.208),
        new THREE.Vector2(1.168, 0.232),
        new THREE.Vector2(1.188, 0.244),
        new THREE.Vector2(1.188, entabH),
        new THREE.Vector2(0.935, entabH),
        new THREE.Vector2(0.935, 0),
      ];
      add(new THREE.LatheGeometry(entabProfile, 72), mats.travertine, [0, entabBaseY, 0]);

      // Recessed midnight-lapis frieze ring nested cleanly inside the architrave & cornice
      const friezeProfile = [
        new THREE.Vector2(1.062, 0.074),
        new THREE.Vector2(1.098, 0.074),
        new THREE.Vector2(1.098, 0.186),
        new THREE.Vector2(1.062, 0.186),
        new THREE.Vector2(1.062, 0.074),
      ];
      add(new THREE.LatheGeometry(friezeProfile, 72), mats.glazedLapis, [0, entabBaseY, 0]);

      // Burnished-gold entablature moldings
      add(new THREE.TorusGeometry(1.122, 0.008, 10, 84), mats.museumGold, [0, entabBaseY + 0.072, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(1.126, 0.008, 10, 84), mats.museumGold, [0, entabBaseY + 0.19, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(1.189, 0.01, 10, 84), mats.museumGold, [0, entabBaseY + 0.258, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.938, 0.009, 10, 84), mats.museumGold, [0, entabBaseY + 0.006, 0], [Math.PI / 2, 0, 0]);

      // 12 Sculpted antique-gold frieze bosses aligned neatly above the 12 columns
      for (let i = 0; i < colCount; i++) {
        const theta = ((i + 0.5) / colCount) * Math.PI * 2;
        const bossHolder = new THREE.Group();
        bossHolder.position.set(Math.cos(theta) * 1.101, entabBaseY + 0.13, Math.sin(theta) * 1.101);
        bossHolder.rotation.y = -theta + Math.PI / 2;
        add(new THREE.CylinderGeometry(0.033, 0.039, 0.02, 8), mats.museumGold, [0, 0, 0], [Math.PI / 2, 0, 0], bossHolder);
        add(new THREE.SphereGeometry(0.016, 12, 10), mats.museumGold, [0, 0, 0.011], [0, 0, 0], bossHolder);
        root.add(bossHolder);
      }

      const corniceTopY = entabBaseY + entabH; // +0.83

      // 4. Soaring Open-Ribbed Alabaster & Gold Dome with Oculus Crown & Turret Finial
      const oculusR = 0.38;
      const oculusY = 1.42;
      const domeSpringY = corniceTopY - 0.018;
      const domeCurve2D = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.06, domeSpringY, 0),
        new THREE.Vector3(1.025, 1.0, 0),
        new THREE.Vector3(0.89, 1.19, 0),
        new THREE.Vector3(0.66, 1.335, 0),
        new THREE.Vector3(oculusR, oculusY, 0),
      ]);

      const ribSampleCount = 24;
      const ribRadialPts: Array<{ r: number; y: number; nr: number; ny: number }> = [];
      for (let s = 0; s <= ribSampleCount; s++) {
        const u = s / ribSampleCount;
        const p = domeCurve2D.getPointAt(u);
        const tan = domeCurve2D.getTangentAt(u);
        const len = Math.hypot(tan.x, tan.y) || 1;
        // Outward normal in (r, y) plane
        const nr = tan.y / len;
        const ny = -tan.x / len;
        ribRadialPts.push({ r: p.x, y: p.y, nr, ny });
      }

      for (let i = 0; i < colCount; i++) {
        const theta = ((i + 0.5) / colCount) * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        // Sculpted scroll shoe seating the rib cleanly onto the cornice deck
        add(
          new RoundedBoxGeometry(0.086, 0.044, 0.086, 2, 0.008),
          mats.carvedStone,
          [cosT * 1.06, corniceTopY + 0.018, sinT * 1.06],
          [0, -theta, 0],
        );

        const alabasterPts = ribRadialPts.map(
          (pt) => new THREE.Vector3(cosT * pt.r, pt.y, sinT * pt.r),
        );
        const goldPts = ribRadialPts.map(
          (pt) => new THREE.Vector3(cosT * (pt.r + pt.nr * 0.021), pt.y + pt.ny * 0.021, sinT * (pt.r + pt.nr * 0.021)),
        );

        add(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(alabasterPts), 28, 0.025, 10, false),
          mats.travertine,
        );
        add(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(goldPts), 28, 0.011, 8, false),
          mats.museumGold,
        );
      }

      // Two concentric burnished-gold horizontal tension rings along the dome meridian
      for (const u of [0.37, 0.69] as const) {
        const mPt = domeCurve2D.getPointAt(u);
        add(new THREE.TorusGeometry(mPt.x, 0.014, 12, 84), mats.museumGold, [0, mPt.y, 0], [Math.PI / 2, 0, 0]);
        add(new THREE.TorusGeometry(mPt.x - 0.012, 0.0085, 8, 84), mats.darkBronze, [0, mPt.y, 0], [Math.PI / 2, 0, 0]);
      }

      // Open circular gilded oculus compression ring (r = 0.38, y = +1.42)
      const oculusProfile = [
        new THREE.Vector2(0.342, 1.398),
        new THREE.Vector2(0.422, 1.398),
        new THREE.Vector2(0.422, 1.445),
        new THREE.Vector2(0.342, 1.445),
        new THREE.Vector2(0.342, 1.398),
      ];
      add(new THREE.LatheGeometry(oculusProfile, 64), mats.travertine);
      add(new THREE.TorusGeometry(0.422, 0.016, 12, 64), mats.museumGold, [0, 1.424, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.344, 0.014, 12, 64), mats.museumGold, [0, 1.418, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.382, 0.011, 10, 64), mats.darkBronze, [0, 1.446, 0], [Math.PI / 2, 0, 0]);

      // Open miniature golden lantern turret & 8-pointed Baghdadi star finial peaking near y = +1.64
      const turretStruts = 6;
      for (let k = 0; k < turretStruts; k++) {
        const tAngle = (k / turretStruts) * Math.PI * 2;
        const cA = Math.cos(tAngle);
        const sA = Math.sin(tAngle);
        const turretCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cA * 0.365, 1.444, sA * 0.365),
          new THREE.Vector3(cA * 0.335, 1.505, sA * 0.335),
          new THREE.Vector3(cA * 0.23, 1.545, sA * 0.23),
          new THREE.Vector3(cA * 0.11, 1.564, sA * 0.11),
        ]);
        add(new THREE.TubeGeometry(turretCurve, 14, 0.01, 8, false), mats.museumGold);
      }
      add(new THREE.TorusGeometry(0.112, 0.012, 10, 36), mats.museumGold, [0, 1.564, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.024, 0.11, 0.028, 12), mats.darkBronze, [0, 1.576, 0]);
      add(new THREE.TorusGeometry(0.026, 0.008, 8, 24), mats.museumGold, [0, 1.59, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.007, 0.012, 0.022, 8), mats.museumGold, [0, 1.597, 0]);

      // Crossed 3D 8-pointed Baghdadi star finial peaking at y = +1.644
      const finialStarGeo = createCenteredExtrude(createBaghdadiStarShape(0.028, 0.012), 0.007, 0.002, 0.002, 4);
      add(finialStarGeo, mats.museumGold, [0, 1.616, 0], [0, 0, 0]);
      add(finialStarGeo, mats.museumGold, [0, 1.616, 0], [0, Math.PI / 2, 0]);
      add(new THREE.SphereGeometry(0.01, 12, 10), mats.glazedLapis, [0, 1.616, 0]);

      // 5. Luminous Ascending Vision Spire Inside the Rotunda
      // Stepped dark-bronze & gold octagonal sanctuary pedestal seated on floorTopY
      add(new THREE.CylinderGeometry(0.32, 0.36, 0.055, 8), mats.darkBronze, [0, floorTopY + 0.0275, 0], [0, Math.PI / 8, 0]);
      add(new THREE.CylinderGeometry(0.3, 0.31, 0.014, 8), mats.museumGold, [0, floorTopY + 0.062, 0], [0, Math.PI / 8, 0]);
      add(new THREE.CylinderGeometry(0.185, 0.245, 0.22, 8), mats.darkBronze, [0, floorTopY + 0.179, 0], [0, Math.PI / 8, 0]);
      add(new THREE.CylinderGeometry(0.205, 0.195, 0.018, 8), mats.museumGold, [0, floorTopY + 0.298, 0], [0, Math.PI / 8, 0]);
      add(new THREE.CylinderGeometry(0.15, 0.185, 0.024, 8), mats.darkBronze, [0, floorTopY + 0.319, 0], [0, Math.PI / 8, 0]);
      const pedestalHalo = add(
        new THREE.TorusGeometry(0.125, 0.0075, 10, 32),
        mats.warmGlow,
        [0, floorTopY + 0.333, 0],
        [Math.PI / 2, 0, 0],
      );
      pedestalHalo.userData.noShadow = true;

      // Gently levitating & slowly rotating sculpted antique-gold octagonal beacon spire
      const spireGroup = new THREE.Group();
      spireGroup.position.set(0, -0.17, 0);
      add(new THREE.CylinderGeometry(0.108, 0.008, 0.16, 8), mats.museumGold, [0, -0.39, 0], [0, Math.PI / 8, 0], spireGroup);
      add(new THREE.CylinderGeometry(0.116, 0.108, 0.036, 8), mats.darkBronze, [0, -0.292, 0], [0, Math.PI / 8, 0], spireGroup);
      add(new THREE.CylinderGeometry(0.084, 0.114, 0.44, 8), mats.museumGold, [0, -0.054, 0], [0, Math.PI / 8, 0], spireGroup);

      const spireTaper = Math.atan2(0.114 - 0.084, 0.44);
      for (let f = 0; f < 4; f++) {
        const yaw = (f * Math.PI) / 2;
        const inlayHolder = new THREE.Group();
        inlayHolder.rotation.y = yaw;
        add(
          new THREE.BoxGeometry(0.012, 0.38, 0.012),
          mats.darkBronze,
          [0, -0.054, 0.092],
          [-spireTaper, 0, 0],
          inlayHolder,
        );
        spireGroup.add(inlayHolder);
      }

      add(new THREE.TorusGeometry(0.09, 0.011, 8, 32), mats.museumGold, [0, 0.17, 0], [Math.PI / 2, 0, 0], spireGroup);

      // Open 4-ribbed gilded beacon chamber housing glowing warm amber core
      for (let r = 0; r < 4; r++) {
        const yaw = (r * Math.PI) / 2 + Math.PI / 4;
        const ribHolder = new THREE.Group();
        ribHolder.rotation.y = yaw;
        add(
          new THREE.BoxGeometry(0.014, 0.24, 0.014),
          mats.museumGold,
          [0, 0.29, 0.072],
          [-0.04, 0, 0],
          ribHolder,
        );
        spireGroup.add(ribHolder);
      }
      const beaconCrystal = add(
        new THREE.CylinderGeometry(0.036, 0.048, 0.21, 8),
        mats.warmGlow,
        [0, 0.29, 0],
        [0, Math.PI / 8, 0],
        spireGroup,
      );
      beaconCrystal.userData.noShadow = true;

      add(new THREE.CylinderGeometry(0.078, 0.084, 0.022, 8), mats.museumGold, [0, 0.415, 0], [0, Math.PI / 8, 0], spireGroup);
      add(new THREE.CylinderGeometry(0.005, 0.078, 0.224, 8), mats.museumGold, [0, 0.538, 0], [0, Math.PI / 8, 0], spireGroup);
      root.add(spireGroup);

      // Interior cool north-light PointLight illuminating dome ribs, column flutes & lapis sanctuary floor
      const domeLight = new THREE.PointLight("#DCEAFF", 3.6, 5.8, 1.35);
      domeLight.position.set(0, 0.92, 0);
      root.add(domeLight);

      const spireFill = new THREE.PointLight("#BFD7FA", 1.8, 3.4, 1.5);
      spireFill.position.set(0.14, -0.22, 0.28);
      root.add(spireFill);

      // Translucent soft cool skylight beam cone pouring down from the oculus onto the sanctuary
      const sunbeamAlphaTex = createSunbeamAlphaTexture();
      const outerBeamMat = new THREE.MeshBasicMaterial({
        color: "#D9E8FF",
        alphaMap: sunbeamAlphaTex,
        transparent: true,
        opacity: 0.055,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const outerBeam = add(new THREE.CylinderGeometry(0.32, 0.78, 2.52, 40, 1, true), outerBeamMat, [0, 0.16, 0]);
      outerBeam.userData.noShadow = true;

      const innerBeamMat = new THREE.MeshBasicMaterial({
        color: "#EFF5FF",
        alphaMap: sunbeamAlphaTex,
        transparent: true,
        opacity: 0.075,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const innerBeam = add(new THREE.CylinderGeometry(0.17, 0.4, 2.48, 32, 1, true), innerBeamMat, [0, 0.16, 0]);
      innerBeam.userData.noShadow = true;

      initialRotation = [0, 0];
      kineticUpdate = (t: number) => {
        spireGroup.position.y = -0.17 + Math.sin(t * 0.9) * 0.036;
        spireGroup.rotation.y = t * 0.24;
        domeLight.intensity = 3.4 + Math.sin(t * 1.1) * 0.35;
      };
      break;
    }

    case "gathering-circle": {
      // Symmetrical circular sunlit pavilion with dark-bronze & walnut colonnade
      add(new THREE.CylinderGeometry(1.48, 1.56, 0.12, 48), mats.darkBronze, [0, -1.4, 0]);
      add(new THREE.CylinderGeometry(1.36, 1.44, 0.12, 48), mats.travertine, [0, -1.28, 0]);
      add(new THREE.CylinderGeometry(0.88, 0.88, 0.022, 48), mats.glazedLapis, [0, -1.21, 0]);
      add(new THREE.TorusGeometry(0.89, 0.015, 12, 64), mats.museumGold, [0, -1.202, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(1.36, 0.014, 10, 64), mats.museumGold, [0, -1.22, 0], [Math.PI / 2, 0, 0]);

      // Six colonnade columns & harmonious curved seating around the gathering center
      const colCount = 6;
      const colR = 1.18;
      for (let i = 0; i < colCount; i++) {
        const theta = (i / colCount) * Math.PI * 2;
        const cx = Math.cos(theta) * colR;
        const cz = Math.sin(theta) * colR;

        // Turned walnut & dark-bronze column
        add(new THREE.CylinderGeometry(0.085, 0.105, 0.12, 24), mats.darkBronze, [cx, -1.16, cz]);
        add(new THREE.CylinderGeometry(0.056, 0.064, 1.76, 24), mats.walnutWood, [cx, -0.22, cz]);
        add(new THREE.TorusGeometry(0.068, 0.012, 10, 24), mats.museumGold, [cx, 0.65, cz], [Math.PI / 2, 0, 0]);
        add(new THREE.CylinderGeometry(0.11, 0.068, 0.11, 24), mats.darkBronze, [cx, 0.715, cz]);

        // Overhead curved gold canopy rib converging at central lantern crown
        const canopyCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cx, 0.78, cz),
          new THREE.Vector3(cx * 0.62, 1.04, cz * 0.62),
          new THREE.Vector3(cx * 0.16, 1.18, cz * 0.16),
        ]);
        add(new THREE.TubeGeometry(canopyCurve, 16, 0.016, 8, false), mats.museumGold);

        // Harmonious curved seat poised facing center (offset 30° from columns)
        const sTheta = theta + Math.PI / colCount;
        const seatR = 0.78;
        const seatGroup = new THREE.Group();
        const seatShape = new THREE.Shape();
        seatShape.absarc(0, 0, 0.165, 0, Math.PI * 2, false);
        const seatGeo = createCenteredExtrude(seatShape, 0.036, 0.012, 0.012, 20);
        seatGeo.rotateX(Math.PI / 2);
        add(seatGeo, mats.travertine, [0, -0.82, 0], [0, 0, 0], seatGroup);

        const backGeo = createCenteredExtrude(createAnnulusSectorShape(0.135, 0.175, 0.25, Math.PI - 0.25), 0.26, 0.012, 0.012, 16);
        backGeo.rotateX(Math.PI / 2);
        add(backGeo, mats.walnutWood, [0, -0.58, 0.02], [0, Math.PI, 0], seatGroup);
        add(new THREE.CylinderGeometry(0.028, 0.022, 0.38, 12), mats.darkBronze, [0, -1.01, 0], [0, 0, 0], seatGroup);
        add(new THREE.CylinderGeometry(0.11, 0.12, 0.026, 16), mats.museumGold, [0, -1.195, 0], [0, 0, 0], seatGroup);

        seatGroup.position.set(Math.cos(sTheta) * seatR, 0, Math.sin(sTheta) * seatR);
        seatGroup.rotation.y = -sTheta + Math.PI / 2;
        root.add(seatGroup);
      }

      // Circular pavilion entablature crown & rotating gold cornice ring
      add(new THREE.TorusGeometry(1.18, 0.052, 16, 72), mats.travertine, [0, 0.78, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(1.23, 0.014, 10, 72), mats.darkBronze, [0, 0.81, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.18, 0.024, 12, 48), mats.museumGold, [0, 1.18, 0], [Math.PI / 2, 0, 0]);

      const crownHalo = new THREE.Group();
      crownHalo.position.set(0, 0.78, 0);
      crownHalo.rotation.set(Math.PI / 2, 0, 0);
      add(new THREE.TorusGeometry(1.31, 0.012, 10, 84), mats.museumGold, [0, 0, 0], [0, 0, 0], crownHalo);
      for (let b = 0; b < 6; b++) {
        const a = (b / 6) * Math.PI * 2;
        add(new THREE.SphereGeometry(0.028, 10, 10), mats.museumGold, [Math.cos(a) * 1.31, Math.sin(a) * 1.31, 0], [0, 0, 0], crownHalo);
      }
      root.add(crownHalo);

      // Central council table with lapis vessel & golden scroll
      const tableProfile = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.24, 0),
        new THREE.Vector2(0.08, 0.14),
        new THREE.Vector2(0.1, 0.36),
        new THREE.Vector2(0.42, 0.42),
        new THREE.Vector2(0.45, 0.46),
        new THREE.Vector2(0, 0.46),
      ];
      add(new THREE.LatheGeometry(tableProfile, 36), mats.walnutWood, [0, -1.2, 0]);
      add(new THREE.TorusGeometry(0.44, 0.012, 10, 48), mats.museumGold, [0, -0.74, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.CylinderGeometry(0.11, 0.08, 0.11, 24), mats.glazedLapis, [0, -0.68, 0]);
      add(new THREE.TorusGeometry(0.112, 0.01, 10, 24), mats.museumGold, [0, -0.625, 0], [Math.PI / 2, 0, 0]);

      // Kinetic Hero: Glowing suspended brass Baghdadi lantern crowning the gathering center
      const lanternPivot = new THREE.Group();
      lanternPivot.position.set(0, 1.18, 0);
      add(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 8), mats.museumGold, [0, -0.28, 0], [0, 0, 0], lanternPivot);
      const lanternProfile = [
        new THREE.Vector2(0, -0.52),
        new THREE.Vector2(0.09, -0.62),
        new THREE.Vector2(0.19, -0.68),
        new THREE.Vector2(0.16, -0.92),
        new THREE.Vector2(0.07, -1.0),
        new THREE.Vector2(0, -1.04),
      ];
      add(new THREE.LatheGeometry(lanternProfile, 8), mats.museumGold, [0, 0, 0], [0, 0, 0], lanternPivot);
      add(new THREE.OctahedronGeometry(0.11, 1), mats.warmGlow, [0, -0.78, 0], [0, 0, 0], lanternPivot);
      const lanternLight = new THREE.PointLight("#C9DFFF", 3.2, 3.8, 1.4);
      lanternLight.position.set(0, -0.78, 0);
      lanternPivot.add(lanternLight);
      root.add(lanternPivot);

      initialRotation = [0.16, -0.4];
      kineticUpdate = (t: number) => {
        crownHalo.rotation.z = t * 0.12;
        lanternPivot.rotation.z = Math.sin(t * 0.85) * 0.028;
        lanternPivot.rotation.x = Math.cos(t * 0.7) * 0.022;
        lanternLight.intensity = 3.0 + Math.sin(t * 1.4) * 0.4;
      };
      break;
    }

    case "open-manuscript": {
      // Monumental stepped dark bronze & travertine base + walnut Rahle lectern
      add(new THREE.CylinderGeometry(1.38, 1.46, 0.12, 8), mats.darkBronze, [0, -1.2, 0], [0, Math.PI / 8, 0]);
      add(new THREE.CylinderGeometry(1.28, 1.34, 0.08, 8), mats.travertine, [0, -1.1, 0], [0, Math.PI / 8, 0]);
      add(new THREE.TorusGeometry(1.22, 0.013, 10, 48), mats.museumGold, [0, -1.06, 0], [Math.PI / 2, 0, 0]);

      const cradleWingShape = new THREE.Shape();
      cradleWingShape.moveTo(-1.18, 0.22);
      cradleWingShape.lineTo(0, -0.2);
      cradleWingShape.lineTo(1.18, 0.22);
      cradleWingShape.lineTo(1.12, 0.12);
      cradleWingShape.lineTo(0, -0.3);
      cradleWingShape.lineTo(-1.12, 0.12);
      cradleWingShape.closePath();
      add(createCenteredExtrude(cradleWingShape, 1.62, 0.018, 0.02, 8), mats.walnutWood, [0, -0.52, 0]);

      const legShape = new THREE.Shape();
      legShape.moveTo(-0.78, -0.54);
      legShape.lineTo(0.78, 0.1);
      legShape.lineTo(0.72, 0.16);
      legShape.lineTo(-0.84, -0.48);
      legShape.closePath();
      add(createCenteredExtrude(legShape, 0.22, 0.012, 0.012, 6), mats.walnutWood, [0, -0.52, -0.48]);
      add(createCenteredExtrude(legShape, 0.22, 0.012, 0.012, 6), mats.walnutWood, [0, -0.52, 0.48]);

      // Dark embossed leather covers inlaid with gold & lapis resting on the Rahle
      for (const side of [-1, 1] as const) {
        const boardShape = new THREE.Shape();
        boardShape.moveTo(0, -0.02);
        boardShape.lineTo(side * 1.12, 0.38);
        boardShape.lineTo(side * 1.12, 0.32);
        boardShape.lineTo(0, -0.08);
        boardShape.closePath();
        add(createCenteredExtrude(boardShape, 1.56, 0.01, 0.01, 4), mats.obsidianLeather, [0, -0.62, 0]);
      }

      // Gleaming gilded spine rod
      add(new THREE.CylinderGeometry(0.064, 0.064, 1.72, 24), mats.museumGold, [0, -0.64, 0], [Math.PI / 2, 0, 0]);

      // Symmetrical thick gilded-edge open page wings in full illuminated glory
      const buildGildedWing = (side: -1 | 1) => {
        for (let l = 0; l < 5; l++) {
          const lift = l * 0.036;
          const shape = new THREE.Shape();
          shape.moveTo(0, lift);
          shape.bezierCurveTo(side * 0.34, 0.24 + lift, side * 0.76, 0.42 + lift, side * 1.08, 0.37 + lift);
          shape.lineTo(side * 1.08, 0.345 + lift);
          shape.bezierCurveTo(side * 0.76, 0.395 + lift, side * 0.34, 0.215 + lift, 0, -0.024 + lift);
          shape.closePath();
          add(
            createCenteredExtrude(shape, 1.48 - l * 0.025, 0.005, 0.005, 18),
            l === 0 ? mats.museumGold : mats.parchment,
            [0, -0.6, 0],
          );
        }
        // Illuminated lapis & gold headpiece cartouches on both open wings
        add(
          new RoundedBoxGeometry(0.46, 0.02, 0.16, 2, 0.006),
          mats.glazedLapis,
          [side * 0.56, -0.15, -0.34],
          [0, 0, side * 0.3],
        );
        add(
          new RoundedBoxGeometry(0.48, 0.016, 0.18, 2, 0.006),
          mats.museumGold,
          [side * 0.56, -0.156, -0.34],
          [0, 0, side * 0.3],
        );
        add(
          new RoundedBoxGeometry(0.42, 0.016, 0.048, 2, 0.006),
          mats.terracotta,
          [side * 0.56, -0.15, 0.14],
          [0, 0, side * 0.3],
        );
      };
      buildGildedWing(-1);
      buildGildedWing(1);

      // Two gently breathing illuminated parchment leaves
      const makeLeafPivot = (side: -1 | 1, rotZ: number) => {
        const pivot = new THREE.Group();
        pivot.position.set(0, -0.45, 0);
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.bezierCurveTo(side * 0.3, 0.24, side * 0.72, 0.4, side * 1.0, 0.34);
        leafShape.lineTo(side * 1.0, 0.324);
        leafShape.bezierCurveTo(side * 0.72, 0.384, side * 0.3, 0.224, 0, -0.015);
        leafShape.closePath();
        add(createCenteredExtrude(leafShape, 1.42, 0.004, 0.004, 18), mats.parchment, [0, 0, 0], [0, 0, 0], pivot);
        pivot.rotation.z = rotZ;
        root.add(pivot);
        return pivot;
      };
      const leftBreathLeaf = makeLeafPivot(-1, -0.18);
      const rightBreathLeaf = makeLeafPivot(1, 0.18);

      // Kinetic Hero: Orbiting ceremonial brass calligraphy crescent & quill crest above codex
      const crestGroup = new THREE.Group();
      crestGroup.position.set(0, 0.55, 0);
      add(new THREE.TorusGeometry(0.44, 0.018, 12, 48, Math.PI * 1.45), mats.museumGold, [0, 0, 0], [0, 0, -Math.PI * 0.225], crestGroup);
      const qalamProfile = [
        new THREE.Vector2(0, -0.42),
        new THREE.Vector2(0.022, -0.24),
        new THREE.Vector2(0.032, 0.12),
        new THREE.Vector2(0.024, 0.48),
        new THREE.Vector2(0, 0.62),
      ];
      add(new THREE.LatheGeometry(qalamProfile, 20), mats.museumGold, [0, 0.08, 0], [0, 0, -0.28], crestGroup);
      add(new THREE.OctahedronGeometry(0.055, 0), mats.glazedLapis, [-0.14, 0.58, 0], [0, 0, 0], crestGroup);
      add(new THREE.TorusGeometry(0.62, 0.011, 10, 64), mats.museumGold, [0, 0.04, 0], [Math.PI / 2 - 0.16, 0, 0], crestGroup);
      root.add(crestGroup);

      initialRotation = [0.24, -0.4];
      kineticUpdate = (t: number) => {
        leftBreathLeaf.rotation.z = -0.18 - Math.sin(t * 0.85) * 0.06;
        rightBreathLeaf.rotation.z = 0.18 + Math.sin(t * 0.85 + 0.5) * 0.06;
        crestGroup.rotation.y = t * 0.22;
        crestGroup.position.y = 0.55 + Math.sin(t * 0.95) * 0.045;
      };
      break;
    }

    case "draped-frame": {
      // Stepped dark bronze & travertine pedestal
      add(new THREE.CylinderGeometry(1.38, 1.46, 0.12, 48), mats.darkBronze, [0, -1.4, 0]);
      add(new THREE.CylinderGeometry(1.26, 1.32, 0.08, 48), mats.travertine, [0, -1.3, 0]);
      add(new THREE.TorusGeometry(1.26, 0.013, 10, 64), mats.museumGold, [0, -1.26, 0], [Math.PI / 2, 0, 0]);

      // Central monumental dark-bronze & walnut triptych portal
      const createFrameMesh = (w: number, h: number, rail: number, depth: number) => {
        const outer = new THREE.Shape();
        outer.moveTo(-w / 2, -h / 2);
        outer.lineTo(w / 2, -h / 2);
        outer.lineTo(w / 2, h / 2);
        outer.lineTo(-w / 2, h / 2);
        outer.closePath();
        const inner = new THREE.Path();
        inner.moveTo(-w / 2 + rail, -h / 2 + rail);
        inner.lineTo(w / 2 - rail, -h / 2 + rail);
        inner.lineTo(w / 2 - rail, h / 2 - rail);
        inner.lineTo(-w / 2 + rail, h / 2 - rail);
        inner.closePath();
        outer.holes.push(inner);
        return createCenteredExtrude(outer, depth, 0.016, 0.02, 4);
      };

      const centerY = -0.08;
      add(createFrameMesh(1.36, 2.28, 0.14, 0.14), mats.darkBronze, [0, centerY, 0]);
      add(createFrameMesh(1.12, 2.04, 0.045, 0.08), mats.museumGold, [0, centerY, 0.02]);

      // Deep Mesopotamian glazed lapis centerpiece panel
      const panelShape = new THREE.Shape();
      panelShape.moveTo(-0.54, -0.98);
      panelShape.lineTo(0.54, -0.98);
      panelShape.lineTo(0.54, 0.98);
      panelShape.lineTo(-0.54, 0.98);
      panelShape.closePath();
      add(createCenteredExtrude(panelShape, 0.04, 0.005, 0.005, 4), mats.glazedLapis, [0, centerY, -0.02]);

      // Stepped gold & walnut pediment crowning central portal
      const crownShape = new THREE.Shape();
      crownShape.moveTo(-0.66, 0);
      crownShape.lineTo(0.66, 0);
      crownShape.lineTo(0.38, 0.24);
      crownShape.lineTo(0, 0.36);
      crownShape.lineTo(-0.38, 0.24);
      crownShape.closePath();
      add(createCenteredExtrude(crownShape, 0.12, 0.014, 0.014, 4), mats.walnutWood, [0, 1.06, 0]);
      add(new THREE.OctahedronGeometry(0.08, 0), mats.museumGold, [0, 1.46, 0]);

      // Symmetrical angled walnut & gold side triptych wings
      for (const side of [-1, 1] as const) {
        const wingGroup = new THREE.Group();
        add(createFrameMesh(0.58, 1.92, 0.08, 0.09), mats.walnutWood, [side * 0.29, 0, 0], [0, 0, 0], wingGroup);
        add(createFrameMesh(0.46, 1.8, 0.025, 0.06), mats.museumGold, [side * 0.29, 0, 0.01], [0, 0, 0], wingGroup);
        const wingPanel = new THREE.Shape();
        wingPanel.moveTo(-0.19, -0.86);
        wingPanel.lineTo(0.19, -0.86);
        wingPanel.lineTo(0.19, 0.86);
        wingPanel.lineTo(-0.19, 0.86);
        wingPanel.closePath();
        add(createCenteredExtrude(wingPanel, 0.03, 0.004, 0.004, 4), mats.travertine, [side * 0.29, 0, -0.01], [0, 0, 0], wingGroup);
        // Sculpted terracotta arch relief inside each side wing
        add(new THREE.TorusGeometry(0.12, 0.016, 10, 32), mats.terracotta, [side * 0.29, 0.22, 0.02], [0, 0, 0], wingGroup);
        add(new THREE.TorusGeometry(0.12, 0.016, 10, 32), mats.glazedLapis, [side * 0.29, -0.28, 0.02], [0, 0, 0], wingGroup);
        wingGroup.position.set(side * 0.68, centerY - 0.04, 0);
        wingGroup.rotation.y = -side * 0.42;
        root.add(wingGroup);
      }

      // Sculpted Eight-Pointed Baghdadi Star (Rub el Hizb) bas-relief + rotating calibration ring
      const starGroup = new THREE.Group();
      starGroup.position.set(0, centerY + 0.06, 0.05);
      const sqShape = new THREE.Shape();
      sqShape.moveTo(-0.34, -0.34);
      sqShape.lineTo(0.34, -0.34);
      sqShape.lineTo(0.34, 0.34);
      sqShape.lineTo(-0.34, 0.34);
      sqShape.closePath();
      const sqGeo = createCenteredExtrude(sqShape, 0.048, 0.012, 0.014, 4);
      add(sqGeo, mats.museumGold, [0, 0, 0], [0, 0, 0], starGroup);
      add(sqGeo, mats.museumGold, [0, 0, 0.012], [0, 0, Math.PI / 4], starGroup);

      const innerSqShape = new THREE.Shape();
      innerSqShape.moveTo(-0.22, -0.22);
      innerSqShape.lineTo(0.22, -0.22);
      innerSqShape.lineTo(0.22, 0.22);
      innerSqShape.lineTo(-0.22, 0.22);
      innerSqShape.closePath();
      const innerSqGeo = createCenteredExtrude(innerSqShape, 0.036, 0.008, 0.01, 4);
      add(innerSqGeo, mats.terracotta, [0, 0, 0.036], [0, 0, 0], starGroup);
      add(innerSqGeo, mats.terracotta, [0, 0, 0.044], [0, 0, Math.PI / 4], starGroup);
      add(new THREE.OctahedronGeometry(0.11, 0), mats.glazedLapis, [0, 0, 0.075], [0, 0, 0], starGroup);
      root.add(starGroup);

      const haloRing = add(
        new THREE.TorusGeometry(0.52, 0.013, 12, 72),
        mats.museumGold,
        [0, centerY + 0.06, 0.14],
        [0.14, 0, 0],
      );

      initialRotation = [0.1, -0.34];
      kineticUpdate = (t: number) => {
        starGroup.rotation.z = t * 0.12;
        haloRing.rotation.y = Math.sin(t * 0.45) * 0.22;
        haloRing.rotation.z = -t * 0.18;
      };
      break;
    }

    case "compass-hourglass": {
      // Grand House-of-Wisdom celestial armillary sphere atop a fluted travertine & dark-bronze column
      add(new THREE.CylinderGeometry(1.18, 1.28, 0.12, 8), mats.darkBronze, [0, -1.4, 0], [0, Math.PI / 8, 0]);
      add(new THREE.CylinderGeometry(1.02, 1.1, 0.1, 8), mats.travertine, [0, -1.29, 0], [0, Math.PI / 8, 0]);
      add(new THREE.TorusGeometry(0.98, 0.014, 10, 48), mats.museumGold, [0, -1.24, 0], [Math.PI / 2, 0, 0]);

      const cradleTopY = addMoldedColumn(root, mats, 0, 0, -1.24, 0.72, 0.23, 0.2);

      // Dark bronze & gold meridian cradle supporting the armillary sphere
      const armillaryCenterY = 0.62;
      add(
        createCenteredExtrude(createAnnulusSectorShape(0.88, 0.96, Math.PI * 1.08, Math.PI * 1.92), 0.07, 0.01, 0.01, 24),
        mats.darkBronze,
        [0, armillaryCenterY, 0],
      );
      add(new THREE.CylinderGeometry(0.12, 0.18, 0.14, 16), mats.museumGold, [0, cradleTopY + 0.04, 0]);

      // Fixed outer graduated meridian ring
      add(new THREE.TorusGeometry(0.94, 0.022, 14, 96), mats.darkBronze, [0, armillaryCenterY, 0]);
      add(new THREE.TorusGeometry(0.94, 0.011, 10, 96), mats.museumGold, [0, armillaryCenterY, 0], [0, Math.PI / 2, 0]);

      // Three independently spinning gilded brass armillary rings
      const ring1 = new THREE.Group();
      ring1.position.set(0, armillaryCenterY, 0);
      add(new THREE.TorusGeometry(0.84, 0.018, 14, 96), mats.museumGold, [0, 0, 0], [Math.PI / 2 - 0.35, 0, 0], ring1);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        add(
          new THREE.SphereGeometry(0.028, 10, 10),
          i % 2 === 0 ? mats.glazedLapis : mats.terracotta,
          [Math.cos(a) * 0.84, Math.sin(a) * Math.sin(0.35) * 0.84, Math.sin(a) * Math.cos(0.35) * 0.84],
          [0, 0, 0],
          ring1,
        );
      }
      root.add(ring1);

      const ring2 = new THREE.Group();
      ring2.position.set(0, armillaryCenterY, 0);
      add(new THREE.TorusGeometry(0.7, 0.016, 14, 84), mats.museumGold, [0, 0, 0], [0.42, 0.55, 0], ring2);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(
          new THREE.SphereGeometry(0.024, 10, 10),
          mats.museumGold,
          [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0],
          [0, 0, 0],
          ring2,
        );
      }
      root.add(ring2);

      const ring3 = new THREE.Group();
      ring3.position.set(0, armillaryCenterY, 0);
      add(new THREE.TorusGeometry(0.54, 0.014, 12, 72), mats.museumGold, [0, 0, 0], [Math.PI / 2 + 0.25, 0.3, 0], ring3);
      root.add(ring3);

      // Tilted central brass axis rod & spinning deep-lapis celestial globe
      const axisGroup = new THREE.Group();
      axisGroup.position.set(0, armillaryCenterY, 0);
      axisGroup.rotation.set(0.15, 0, -0.4);
      add(new THREE.CylinderGeometry(0.015, 0.015, 1.94, 14), mats.museumGold, [0, 0, 0], [0, 0, 0], axisGroup);
      add(new THREE.ConeGeometry(0.042, 0.14, 12), mats.museumGold, [0, 1.0, 0], [0, 0, 0], axisGroup);
      const globe = new THREE.Group();
      add(new THREE.SphereGeometry(0.22, 32, 24), mats.glazedLapis, [0, 0, 0], [0, 0, 0], globe);
      add(new THREE.TorusGeometry(0.23, 0.014, 10, 48), mats.museumGold, [0, 0, 0], [Math.PI / 2, 0, 0], globe);
      add(new THREE.TorusGeometry(0.23, 0.01, 10, 48), mats.museumGold, [0, 0, 0], [0, 0, 0], globe);
      axisGroup.add(globe);
      root.add(axisGroup);

      initialRotation = [0.12, -0.36];
      kineticUpdate = (t: number) => {
        ring1.rotation.y = t * 0.22;
        ring2.rotation.x = t * 0.28;
        ring2.rotation.y = t * 0.14;
        ring3.rotation.z = -t * 0.34;
        globe.rotation.y = t * 0.35;
      };
      break;
    }

    case "ceramic-vessel": {
      // Ceremonial dark bronze & carved travertine octagonal plinth
      add(new THREE.CylinderGeometry(1.26, 1.36, 0.14, 8), mats.darkBronze, [0, -1.39, 0], [0, Math.PI / 8, 0]);
      add(new THREE.CylinderGeometry(1.12, 1.2, 0.1, 8), mats.travertine, [0, -1.27, 0], [0, Math.PI / 8, 0]);
      add(new THREE.TorusGeometry(1.06, 0.015, 12, 48), mats.museumGold, [0, -1.22, 0], [Math.PI / 2, 0, 0]);

      // Complete wheel-thrown Baghdadi amphora glazed in deep Mesopotamian lapis & burnt terracotta
      const lapisBodyProfile = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.42, 0),
        new THREE.Vector2(0.46, 0.06),
        new THREE.Vector2(0.38, 0.14),
        new THREE.Vector2(0.66, 0.56),
        new THREE.Vector2(0.84, 1.06),
        new THREE.Vector2(0.76, 1.44),
        new THREE.Vector2(0, 1.44),
      ];
      add(new THREE.LatheGeometry(lapisBodyProfile, 48), mats.glazedLapis, [0, -1.22, 0]);

      // Burnt terracotta shoulder, flared neck & complete crowned rim with hollow interior
      const neckProfile = [
        new THREE.Vector2(0.56, 1.44),
        new THREE.Vector2(0.76, 1.44),
        new THREE.Vector2(0.52, 1.66),
        new THREE.Vector2(0.32, 1.84),
        new THREE.Vector2(0.31, 2.04),
        new THREE.Vector2(0.46, 2.18),
        new THREE.Vector2(0.46, 2.24),
        new THREE.Vector2(0.38, 2.24),
        new THREE.Vector2(0.24, 2.02),
        new THREE.Vector2(0.24, 1.76),
        new THREE.Vector2(0, 1.56),
      ];
      add(new THREE.LatheGeometry(neckProfile, 48), mats.terracotta, [0, -1.22, 0]);

      // Gleaming burnished-brass collar bands hugging foot, belly, shoulder, and crowned rim
      add(new THREE.TorusGeometry(0.41, 0.018, 12, 48), mats.museumGold, [0, -1.09, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.845, 0.024, 14, 64), mats.museumGold, [0, -0.16, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.765, 0.022, 14, 64), mats.museumGold, [0, 0.22, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.325, 0.02, 12, 48), mats.museumGold, [0, 0.72, 0], [Math.PI / 2, 0, 0]);
      add(new THREE.TorusGeometry(0.44, 0.024, 14, 48), mats.museumGold, [0, 1.01, 0], [Math.PI / 2, 0, 0]);

      // Sculpted twin amphora S-handles springing cleanly from shoulder to neck collar
      for (const side of [-1, 1] as const) {
        const handleCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.68, 0.28, 0),
          new THREE.Vector3(side * 0.92, 0.46, 0),
          new THREE.Vector3(side * 0.76, 0.82, 0),
          new THREE.Vector3(side * 0.32, 0.72, 0),
        ]);
        add(new THREE.TubeGeometry(handleCurve, 28, 0.044, 14, false), mats.museumGold);
        add(new THREE.SphereGeometry(0.052, 12, 12), mats.terracotta, [side * 0.89, 0.56, 0]);
      }

      // Kinetic Heroes: Twin orbiting gilded crown & meridian halos around the intact vessel
      const upperCrownHalo = new THREE.Group();
      upperCrownHalo.position.set(0, 1.04, 0);
      upperCrownHalo.rotation.set(Math.PI / 2 - 0.16, 0.12, 0);
      add(new THREE.TorusGeometry(0.68, 0.013, 12, 64), mats.museumGold, [0, 0, 0], [0, 0, 0], upperCrownHalo);
      add(new THREE.SphereGeometry(0.028, 10, 10), mats.glazedLapis, [0.68, 0, 0], [0, 0, 0], upperCrownHalo);
      add(new THREE.SphereGeometry(0.028, 10, 10), mats.glazedLapis, [-0.68, 0, 0], [0, 0, 0], upperCrownHalo);
      root.add(upperCrownHalo);

      const bellyHalo = new THREE.Group();
      bellyHalo.position.set(0, -0.04, 0);
      bellyHalo.rotation.set(Math.PI / 2 + 0.22, -0.18, 0);
      add(new THREE.TorusGeometry(1.12, 0.014, 12, 84), mats.museumGold, [0, 0, 0], [0, 0, 0], bellyHalo);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2;
        add(new THREE.SphereGeometry(0.026, 10, 10), mats.museumGold, [Math.cos(a) * 1.12, Math.sin(a) * 1.12, 0], [0, 0, 0], bellyHalo);
      }
      root.add(bellyHalo);

      initialRotation = [0.16, -0.4];
      kineticUpdate = (t: number) => {
        upperCrownHalo.rotation.z = t * 0.26;
        bellyHalo.rotation.z = -t * 0.18;
        bellyHalo.rotation.y = -0.18 + Math.sin(t * 0.32) * 0.12;
      };
      break;
    }

    case "folio-nib": {
      // Dark bronze & travertine pedestal crowned by leather-and-gilt published editions + upright nib
      add(new THREE.CylinderGeometry(1.38, 1.48, 0.12, 8), mats.darkBronze, [0, -1.4, 0], [0, Math.PI / 8, 0]);
      add(new THREE.CylinderGeometry(1.26, 1.32, 0.1, 8), mats.travertine, [0, -1.29, 0], [0, Math.PI / 8, 0]);
      add(new THREE.TorusGeometry(1.22, 0.014, 10, 48), mats.museumGold, [0, -1.24, 0], [Math.PI / 2, 0, 0]);

      // Monumental stack of 4 leather-and-gilt bound published editions
      for (let b = 0; b < 4; b++) {
        const bw = 1.78 - b * 0.12;
        const bd = 1.32 - b * 0.08;
        const by = -1.14 + b * 0.21;
        const yaw = (b - 1.5) * 0.11;
        const bookGroup = new THREE.Group();
        bookGroup.position.set(0, by, 0);
        bookGroup.rotation.y = yaw;

        // Bottom & top hardcover boards
        const coverMat = b % 2 === 0 ? mats.obsidianLeather : mats.glazedLapis;
        add(new RoundedBoxGeometry(bw, 0.032, bd, 2, 0.008), coverMat, [0, -0.072, 0], [0, 0, 0], bookGroup);
        add(new RoundedBoxGeometry(bw, 0.032, bd, 2, 0.008), coverMat, [0, 0.072, 0], [0, 0, 0], bookGroup);
        // Rounded book spine + raised gold bands
        add(new THREE.CylinderGeometry(0.088, 0.088, bd, 16), coverMat, [-bw / 2 + 0.04, 0, 0], [Math.PI / 2, 0, 0], bookGroup);
        for (const sz of [-bd * 0.3, 0, bd * 0.3]) {
          add(new THREE.TorusGeometry(0.092, 0.011, 8, 24), mats.museumGold, [-bw / 2 + 0.04, 0, sz], [0, 0, 0], bookGroup);
        }
        // Gilded-edge parchment page block
        add(new RoundedBoxGeometry(bw - 0.1, 0.12, bd - 0.08, 2, 0.006), mats.parchment, [0.02, 0, 0], [0, 0, 0], bookGroup);
        add(new RoundedBoxGeometry(bw - 0.08, 0.108, bd - 0.06, 2, 0.004), mats.museumGold, [0.03, 0, 0], [0, 0, 0], bookGroup);
        root.add(bookGroup);
      }

      // Octagonal travertine & gold inkwell podium atop the editions
      const inkwellProfile = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.34, 0.16),
        new THREE.Vector2(0.24, 0.24),
        new THREE.Vector2(0, 0.24),
      ];
      add(new THREE.LatheGeometry(inkwellProfile, 8), mats.darkBronze, [0, -0.34, 0]);
      add(new THREE.TorusGeometry(0.26, 0.018, 12, 32), mats.museumGold, [0, -0.1, 0], [Math.PI / 2, 0, 0]);

      // Upright sculpted ceremonial brass fountain nib inside an orbiting gold halo
      const nibTower = new THREE.Group();
      nibTower.position.set(0, 0.02, 0);
      const nibShape = new THREE.Shape();
      nibShape.moveTo(-0.18, 0);
      nibShape.lineTo(0.18, 0);
      nibShape.lineTo(0.26, 0.42);
      nibShape.lineTo(0, 1.04);
      nibShape.lineTo(-0.26, 0.42);
      nibShape.closePath();
      const hole = new THREE.Path();
      hole.absarc(0, 0.44, 0.045, 0, Math.PI * 2, true);
      nibShape.holes.push(hole);
      add(createCenteredExtrude(nibShape, 0.044, 0.01, 0.012, 16), mats.museumGold, [0, 0, 0], [0, 0, 0], nibTower);
      add(new THREE.CylinderGeometry(0.19, 0.16, 0.14, 24), mats.darkBronze, [0, -0.05, 0], [0, 0, 0], nibTower);
      add(new THREE.CylinderGeometry(0.01, 0.01, 0.56, 8), mats.darkBronze, [0, 0.72, 0], [0, 0, 0], nibTower);
      add(new THREE.SphereGeometry(0.042, 12, 12), mats.terracotta, [0, 0.24, 0.036], [0, 0, 0], nibTower);
      add(new THREE.SphereGeometry(0.042, 12, 12), mats.terracotta, [0, 0.24, -0.036], [0, 0, 0], nibTower);
      root.add(nibTower);

      const nibHalo = new THREE.Group();
      nibHalo.position.set(0, 0.52, 0);
      nibHalo.rotation.set(0.24, 0, -0.18);
      add(new THREE.TorusGeometry(0.68, 0.016, 12, 72), mats.museumGold, [0, 0, 0], [0, 0, 0], nibHalo);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        add(new THREE.OctahedronGeometry(0.044, 0), mats.glazedLapis, [Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0], [0, 0, 0], nibHalo);
      }
      root.add(nibHalo);

      initialRotation = [0.18, -0.38];
      kineticUpdate = (t: number) => {
        nibTower.position.y = 0.02 + Math.sin(t * 0.9) * 0.04;
        nibTower.rotation.y = Math.sin(t * 0.45) * 0.18;
        nibHalo.rotation.z = t * 0.24;
        nibHalo.rotation.y = Math.sin(t * 0.35) * 0.2;
      };
      break;
    }

    case "folded-zine":
    default: {
      // Sculptural unfurled architectural fan of gilded-edge broadsheets around a brass sun medallion
      add(new THREE.CylinderGeometry(1.32, 1.42, 0.12, 48), mats.darkBronze, [0, -1.38, 0]);
      add(new THREE.CylinderGeometry(1.18, 1.26, 0.1, 48), mats.travertine, [0, -1.27, 0]);
      add(new THREE.TorusGeometry(1.14, 0.014, 10, 48), mats.museumGold, [0, -1.22, 0], [Math.PI / 2, 0, 0]);

      // Central bronze saddle holding the radiant fan of broadsheet wings
      add(new THREE.CylinderGeometry(0.32, 0.44, 0.56, 24), mats.darkBronze, [0, -0.94, 0]);
      add(new THREE.TorusGeometry(0.34, 0.018, 10, 36), mats.museumGold, [0, -0.68, 0], [Math.PI / 2, 0, 0]);

      const wingCount = 9;
      const wings: THREE.Group[] = [];
      const wingShape = new THREE.Shape();
      wingShape.moveTo(-0.12, 0);
      wingShape.lineTo(0.12, 0);
      wingShape.lineTo(0.26, 1.56);
      wingShape.lineTo(0, 1.72);
      wingShape.lineTo(-0.26, 1.56);
      wingShape.closePath();
      const wingGeo = createCenteredExtrude(wingShape, 0.024, 0.006, 0.006, 6);

      for (let i = 0; i < wingCount; i++) {
        const offset = i - (wingCount - 1) / 2;
        const baseZ = -offset * 0.295;
        const depthZ = -Math.abs(offset) * 0.042;
        const wingPivot = new THREE.Group();
        wingPivot.position.set(0, -0.66, depthZ);
        wingPivot.rotation.z = baseZ;
        wingPivot.userData.baseZ = baseZ;

        add(wingGeo, i % 2 === 0 ? mats.parchment : mats.travertine, [0, 0, 0], [0, 0, 0], wingPivot);
        // Gilded tip crest & deep lapis folio rule bar
        add(new RoundedBoxGeometry(0.28, 0.028, 0.036, 2, 0.005), mats.museumGold, [0, 1.48, 0], [0, 0, 0], wingPivot);
        add(
          new RoundedBoxGeometry(0.24, 0.022, 0.036, 2, 0.004),
          i % 2 === 0 ? mats.glazedLapis : mats.terracotta,
          [0, 1.18, 0],
          [0, 0, 0],
          wingPivot,
        );

        wings.push(wingPivot);
        root.add(wingPivot);
      }

      // Burnished-brass sun medallion centerpiece + orbiting halo ring
      const sunMedallion = new THREE.Group();
      sunMedallion.position.set(0, -0.46, 0.24);
      const sunDiscProfile = [
        new THREE.Vector2(0, -0.04),
        new THREE.Vector2(0.24, -0.04),
        new THREE.Vector2(0.27, 0),
        new THREE.Vector2(0.24, 0.04),
        new THREE.Vector2(0, 0.04),
      ];
      add(new THREE.LatheGeometry(sunDiscProfile, 36), mats.museumGold, [0, 0, 0], [Math.PI / 2, 0, 0], sunMedallion);
      for (let r = 0; r < 12; r++) {
        const a = (r / 12) * Math.PI * 2;
        add(
          new THREE.ConeGeometry(0.038, 0.14, 4),
          mats.museumGold,
          [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0],
          [0, 0, a - Math.PI / 2],
          sunMedallion,
        );
      }
      add(new THREE.SphereGeometry(0.11, 24, 18), mats.glazedLapis, [0, 0, 0.045], [0, 0, 0], sunMedallion);
      root.add(sunMedallion);

      const sunHalo = add(
        new THREE.TorusGeometry(0.56, 0.013, 12, 72),
        mats.museumGold,
        [0, -0.46, 0.22],
        [0.2, 0, 0],
      );

      initialRotation = [0.12, -0.32];
      kineticUpdate = (t: number) => {
        wings.forEach((w, idx) => {
          const base = Number(w.userData.baseZ) || 0;
          const distFromCenter = Math.abs(idx - (wingCount - 1) / 2);
          const sign = idx < (wingCount - 1) / 2 ? 1 : idx > (wingCount - 1) / 2 ? -1 : 0;
          w.rotation.z = base + sign * Math.sin(t * 0.9 - distFromCenter * 0.32) * 0.032;
        });
        sunMedallion.rotation.z = t * 0.16;
        sunHalo.rotation.y = Math.sin(t * 0.4) * 0.2;
        sunHalo.rotation.z = -t * 0.22;
      };
      break;
    }
  }

  root.traverse((child) => {
    if (child instanceof THREE.Mesh && !child.userData.noShadow) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return { root, initialRotation, kineticUpdate };
}

function disposeObject3D(
  object: THREE.Object3D,
  protectedTextures: Set<THREE.Texture>,
): void {
  const texKeys = [
    "map",
    "bumpMap",
    "roughnessMap",
    "metalnessMap",
    "normalMap",
    "aoMap",
    "emissiveMap",
    "alphaMap",
    "lightMap",
    "specularMap",
    "envMap",
  ] as const;

  object.traverse((child) => {
    if (child instanceof THREE.Light) {
      child.dispose();
    }
    if (
      child instanceof THREE.Mesh ||
      child instanceof THREE.Points ||
      child instanceof THREE.Line
    ) {
      child.geometry?.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (!mat) continue;
        const record = mat as unknown as Record<string, unknown>;
        for (const key of texKeys) {
          const tex = record[key];
          if (tex instanceof THREE.Texture && !protectedTextures.has(tex)) {
            tex.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

export default function SculptureStage({
  sculptureKey,
  modelUrl = null,
  interactive = true,
  tributeLit = false,
  className = "",
  viewPreset = "hero",
  viewResetToken = 0,
  onUserInteract,
  onClickStage,
}: {
  sculptureKey: SculptureKey;
  modelUrl?: string | null;
  interactive?: boolean;
  tributeLit?: boolean;
  className?: string;
  viewPreset?: CameraViewPreset;
  viewResetToken?: number;
  onUserInteract?: () => void;
  onClickStage?: () => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const viewPresetRef = useRef<CameraViewPreset>(viewPreset);
  viewPresetRef.current = viewPreset;
  const interactiveRef = useRef(interactive);
  interactiveRef.current = interactive;
  const tributeLitRef = useRef(tributeLit);
  tributeLitRef.current = tributeLit;
  const renderNowRef = useRef<(() => void) | null>(null);
  const onUserInteractRef = useRef(onUserInteract);
  onUserInteractRef.current = onUserInteract;
  const onClickStageRef = useRef(onClickStage);
  onClickStageRef.current = onClickStage;

  const controlsRef = useRef<OrbitControls | null>(null);
  const tweenToPresetRef = useRef<((preset: CameraViewPreset) => void) | null>(null);
  const lastPresetTriggerRef = useRef<{
    viewPreset: CameraViewPreset;
    viewResetToken: number;
  } | null>(null);

  const [failed, setFailed] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  const normalizedModelUrl = modelUrl?.trim() || null;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true);
      return;
    }

    setFailed(false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 32);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = new RoomEnvironment();
    const envTarget = pmrem.fromScene(environment, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.56;
    environment.dispose();
    pmrem.dispose();

    // Gallery lighting: cool north-light ambient fill, crisp key, lapis rim, cool spotlight & floor bounce
    const hemi = new THREE.HemisphereLight("#F7FAFF", "#B8C4D4", 1.28);
    scene.add(hemi);

    const keyBaseX = 2.4;
    const key = new THREE.DirectionalLight("#FFFFFF", 2.45);
    key.position.set(keyBaseX, 6.4, 3.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.00035;
    key.shadow.normalBias = 0.015;
    key.shadow.radius = 3.5;
    key.shadow.camera.left = -4.2;
    key.shadow.camera.right = 4.2;
    key.shadow.camera.top = 4.2;
    key.shadow.camera.bottom = -4.2;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 18;
    scene.add(key);

    const rim = new THREE.DirectionalLight("#4F7CC4", 1.75);
    rim.position.set(-4.4, 2.8, -2.6);
    scene.add(rim);

    const spot = new THREE.SpotLight("#EBF2FF", 10, 14, Math.PI / 5, 0.65, 1.2);
    spot.position.set(-1.6, 4.6, 3.6);
    spot.target.position.set(0, 0.15, 0);
    scene.add(spot);
    scene.add(spot.target);

    const bounce = new THREE.PointLight("#A8C0E2", 3.2, 11, 1.6);
    bounce.position.set(1.1, -2.05, 2.75);
    scene.add(bounce);

    const floorGeo = new THREE.CircleGeometry(6.5, 64);
    const floorMat = new THREE.ShadowMaterial({ color: "#0D1A2E", opacity: 0.16 });
    const shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = sculptureKey === "arch-plinth" ? -1.436 : -1.46;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // ~28 delicate cool mineral skylight motes drifting softly inside the central beam
    const isRotunda = sculptureKey === "arch-plinth";
    const moteMinY = isRotunda ? -1.08 : -1.1;
    const moteMaxY = isRotunda ? 1.38 : 1.05;
    const moteCount = 28;
    const motePositions = new Float32Array(moteCount * 3);
    const moteBaseX = new Float32Array(moteCount);
    const moteBaseZ = new Float32Array(moteCount);
    const motePhases = new Float32Array(moteCount);
    const moteSpeeds = new Float32Array(moteCount);
    const moteRand = createLCG(9187);
    for (let i = 0; i < moteCount; i++) {
      const r = isRotunda ? 0.08 + moteRand() * 0.34 : 0.1 + moteRand() * 0.68;
      const theta = moteRand() * Math.PI * 2;
      const bx = Math.cos(theta) * r;
      const bz = Math.sin(theta) * r;
      moteBaseX[i] = bx;
      moteBaseZ[i] = bz;
      motePositions[i * 3] = bx;
      motePositions[i * 3 + 1] = moteMinY + moteRand() * (moteMaxY - moteMinY);
      motePositions[i * 3 + 2] = bz;
      motePhases[i] = moteRand() * Math.PI * 2;
      moteSpeeds[i] = 0.04 + moteRand() * 0.055;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
    const moteTex = createDustMoteTexture();
    const moteMat = new THREE.PointsMaterial({
      map: moteTex,
      color: "#7FA3D6",
      size: 0.048,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.NormalBlending,
      sizeAttenuation: true,
    });
    const dustMotes = new THREE.Points(moteGeo, moteMat);
    scene.add(dustMotes);

    const travertineTex = createTravertineTexture();
    const grainTex = createMineralGrainTexture();
    const sharedTextures = new Set<THREE.Texture>();
    if (travertineTex) sharedTextures.add(travertineTex);
    if (grainTex) sharedTextures.add(grainTex);
    if (moteTex) sharedTextures.add(moteTex);

    // Upright sculpture group anchored at (0, 0, 0)
    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let visible = !document.hidden;
    let disposed = false;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -0.12, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.rotateSpeed = 0.78;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.autoRotate = interactiveRef.current && !reduced;
    controls.autoRotateSpeed = 0.55;
    controls.enabled = interactiveRef.current;
    controlsRef.current = controls;

    // Position camera initially at preset ("hero" by default) without tweening
    const initAngles = PRESET_ANGLES[viewPresetRef.current] ?? PRESET_ANGLES.hero;
    const initRect = host.getBoundingClientRect();
    const initAspect =
      initRect.width > 0 && initRect.height > 0 ? initRect.width / initRect.height : 1;
    const initRadius = getRadiusForAspect(initAspect);
    camera.aspect = initAspect;
    camera.position
      .copy(controls.target)
      .add(new THREE.Vector3().setFromSphericalCoords(initRadius, initAngles.phi, initAngles.theta));
    camera.updateProjectionMatrix();
    const prevInitAuto = controls.autoRotate;
    controls.autoRotate = false;
    controls.update();
    controls.autoRotate = prevInitAuto;

    let activeArtifactRoot: THREE.Object3D | null = null;
    let activeMaterials: MuseumMaterials | null = null;
    let activeMixer: THREE.AnimationMixer | null = null;
    let kineticUpdate: (elapsedSec: number) => void = () => {};

    let isDragging = false;
    let resumeTimer: number | null = null;
    let activeTween: {
      startTime: number;
      durationMs: number;
      startTheta: number;
      deltaTheta: number;
      startPhi: number;
      deltaPhi: number;
    } | null = null;

    const clearResumeTimer = () => {
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    };

    const scheduleAutoRotateResume = () => {
      clearResumeTimer();
      resumeTimer = window.setTimeout(() => {
        resumeTimer = null;
        if (!disposed && !isDragging && !activeTween) {
          controls.autoRotate = interactiveRef.current && !reduced;
        }
      }, 4000);
    };

    const onControlsStart = () => {
      isDragging = true;
      controls.autoRotate = false;
      activeTween = null;
      clearResumeTimer();
      host.dataset.dragging = "true";
      cursorRef.current?.classList.add("dragging");
      cursorRef.current?.classList.remove("visible");
      onUserInteractRef.current?.();
    };

    const onControlsEnd = () => {
      isDragging = false;
      delete host.dataset.dragging;
      cursorRef.current?.classList.remove("dragging");
      scheduleAutoRotateResume();
    };

    const onControlsChange = () => {
      if (reduced && !disposed) {
        renderer.render(scene, camera);
      }
    };

    controls.addEventListener("start", onControlsStart);
    controls.addEventListener("end", onControlsEnd);
    controls.addEventListener("change", onControlsChange);

    const sphericalScratch = new THREE.Spherical();
    const offsetScratch = new THREE.Vector3();

    tweenToPresetRef.current = (preset: CameraViewPreset) => {
      if (disposed) return;
      clearResumeTimer();
      controls.autoRotate = false;

      // Flush any residual OrbitControls damping inertia before tweening
      const prevDamping = controls.enableDamping;
      controls.enableDamping = false;
      controls.update();
      controls.enableDamping = prevDamping;

      const targetAngles = PRESET_ANGLES[preset] ?? PRESET_ANGLES.hero;
      offsetScratch.copy(camera.position).sub(controls.target);
      sphericalScratch.setFromVector3(offsetScratch);

      if (reduced) {
        activeTween = null;
        const radius = getRadiusForAspect(camera.aspect);
        offsetScratch.setFromSphericalCoords(radius, targetAngles.phi, targetAngles.theta);
        camera.position.copy(controls.target).add(offsetScratch);
        controls.update();
        renderer.render(scene, camera);
        return;
      }

      activeTween = {
        startTime: performance.now(),
        durationMs: 650,
        startTheta: sphericalScratch.theta,
        deltaTheta: shortestAngleDelta(sphericalScratch.theta, targetAngles.theta),
        startPhi: sphericalScratch.phi,
        deltaPhi: targetAngles.phi - sphericalScratch.phi,
      };
    };

    const mountProcedural = () => {
      if (disposed || activeArtifactRoot) return;
      activeMaterials = createMuseumMaterials(travertineTex, grainTex);
      const built = buildProceduralSculpture(sculptureKey, activeMaterials);
      activeArtifactRoot = built.root;
      kineticUpdate = built.kineticUpdate;
      shadowFloor.position.y = sculptureKey === "arch-plinth" ? -1.436 : -1.46;
      sculptureGroup.add(built.root);
      kineticUpdate(0);
      renderer.render(scene, camera);
    };

    if (normalizedModelUrl) {
      const loader = new GLTFLoader();
      loader.load(
        normalizedModelUrl,
        (gltf: GLTF) => {
          if (disposed) {
            disposeObject3D(gltf.scene, sharedTextures);
            return;
          }

          const modelScene = gltf.scene;
          modelScene.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(modelScene);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const maxDim = Math.max(size.x, size.y, size.z);

          if (box.isEmpty() || !Number.isFinite(maxDim) || maxDim <= 0.0001) {
            disposeObject3D(modelScene, sharedTextures);
            mountProcedural();
            return;
          }

          const scale = 3.1 / maxDim;
          modelScene.scale.setScalar(scale);
          modelScene.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

          modelScene.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          const glbWrapper = new THREE.Group();
          glbWrapper.add(modelScene);

          if (gltf.animations && gltf.animations.length > 0) {
            activeMixer = new THREE.AnimationMixer(modelScene);
            const clip = gltf.animations[0];
            if (clip) {
              activeMixer.clipAction(clip).play();
            }
          }

          activeArtifactRoot = glbWrapper;
          shadowFloor.position.y = Math.min(-1.436, -(size.y * scale) / 2 - 0.06);
          kineticUpdate = (t: number) => {
            glbWrapper.position.y = Math.sin(t * 0.85) * 0.045;
            glbWrapper.rotation.z = Math.sin(t * 0.5) * 0.015;
          };

          sculptureGroup.add(glbWrapper);
          kineticUpdate(0);
          renderer.render(scene, camera);
        },
        undefined,
        () => {
          if (!disposed) {
            mountProcedural();
          }
        },
      );
    } else {
      mountProcedural();
    }

    const resize = () => {
      if (disposed) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      renderer.setSize(rect.width, rect.height);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();

      const nextRadius = getRadiusForAspect(camera.aspect);
      offsetScratch.copy(camera.position).sub(controls.target);
      sphericalScratch.setFromVector3(offsetScratch);
      sphericalScratch.radius = nextRadius;
      offsetScratch.setFromSpherical(sphericalScratch);
      camera.position.copy(controls.target).add(offsetScratch);

      const prevAuto = controls.autoRotate;
      controls.autoRotate = false;
      controls.update();
      controls.autoRotate = prevAuto;
      renderer.render(scene, camera);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    // Tap/click detection distinct from dragging (< 4px displacement and < 260ms duration)
    let clickCandidate: {
      pointerId: number;
      x: number;
      y: number;
      time: number;
    } | null = null;

    const onHostPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (clickCandidate !== null) {
        clickCandidate = null;
        return;
      }
      clickCandidate = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
      };
    };

    const onHostPointerUp = (event: PointerEvent) => {
      if (!clickCandidate || clickCandidate.pointerId !== event.pointerId) return;
      const dist = Math.hypot(event.clientX - clickCandidate.x, event.clientY - clickCandidate.y);
      const duration = performance.now() - clickCandidate.time;
      clickCandidate = null;
      if (onClickStageRef.current && dist < 4 && duration < 260) {
        onClickStageRef.current();
      }
    };

    const onHostPointerCancel = (event: PointerEvent) => {
      if (clickCandidate && clickCandidate.pointerId === event.pointerId) {
        clickCandidate = null;
      }
    };

    host.addEventListener("pointerdown", onHostPointerDown);
    host.addEventListener("pointerup", onHostPointerUp);
    host.addEventListener("pointercancel", onHostPointerCancel);

    let frame = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;
    let tributeBoost = tributeLitRef.current ? 1 : 0;

    const applyTributeLighting = (boost: number) => {
      spot.intensity = 10 + boost * 4.5;
      rim.intensity = 1.75 + boost * 0.45;
      if (activeMaterials) {
        activeMaterials.warmGlow.emissiveIntensity = 0.95 + boost * 0.65;
      }
    };

    renderNowRef.current = () => {
      if (disposed) return;
      tributeBoost = tributeLitRef.current ? 1 : 0;
      applyTributeLighting(tributeBoost);
      renderer.render(scene, camera);
    };

    const draw = (now: number) => {
      if (disposed || !visible) return;
      const delta = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
      lastTime = now;

      const targetBoost = tributeLitRef.current ? 1 : 0;
      tributeBoost += (targetBoost - tributeBoost) * Math.min(1, delta * 3.8);
      applyTributeLighting(tributeBoost);

      if (!reduced) {
        elapsedSec += delta;
        kineticUpdate(elapsedSec);
        if (activeMixer) {
          activeMixer.update(delta);
        }

        // Subtle sunlit drift across the limestone piers and lattice shadows
        key.position.x = keyBaseX + Math.sin(elapsedSec * 0.18) * 0.45;

        const moteAttr = moteGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < moteCount; i++) {
          let py = moteAttr.getY(i) + moteSpeeds[i] * delta;
          if (py > moteMaxY) py = moteMinY;
          const phase = motePhases[i] + elapsedSec * 0.45;
          const px = moteBaseX[i] + Math.sin(phase) * 0.06;
          const pz = moteBaseZ[i] + Math.cos(phase * 0.8) * 0.05;
          moteAttr.setXYZ(i, px, py, pz);
        }
        moteAttr.needsUpdate = true;

        if (activeTween) {
          const progress = Math.min(1, (now - activeTween.startTime) / activeTween.durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          const theta = activeTween.startTheta + activeTween.deltaTheta * eased;
          const phi = activeTween.startPhi + activeTween.deltaPhi * eased;
          const radius = getRadiusForAspect(camera.aspect);

          offsetScratch.setFromSphericalCoords(radius, phi, theta);
          camera.position.copy(controls.target).add(offsetScratch);

          if (progress >= 1) {
            activeTween = null;
            scheduleAutoRotateResume();
          }
        }

        controls.update(delta);
      }

      renderer.render(scene, camera);

      if (!reduced) {
        frame = requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      visible = !document.hidden;
      cancelAnimationFrame(frame);
      if (visible && !reduced) {
        lastTime = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    const onMotion = () => {
      reduced = motionQuery.matches;
      cancelAnimationFrame(frame);
      if (reduced) {
        controls.autoRotate = false;
        activeTween = null;
        clearResumeTimer();
        kineticUpdate(0);
        key.position.x = keyBaseX;
        renderer.render(scene, camera);
      } else if (visible) {
        if (!isDragging && !activeTween && resumeTimer === null) {
          controls.autoRotate = interactiveRef.current;
        }
        lastTime = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotion);

    if (reduced) {
      renderer.render(scene, camera);
    } else {
      lastTime = performance.now();
      frame = requestAnimationFrame(draw);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      clearResumeTimer();
      observer.disconnect();
      host.removeEventListener("pointerdown", onHostPointerDown);
      host.removeEventListener("pointerup", onHostPointerUp);
      host.removeEventListener("pointercancel", onHostPointerCancel);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotion);
      delete host.dataset.dragging;

      controls.removeEventListener("start", onControlsStart);
      controls.removeEventListener("end", onControlsEnd);
      controls.removeEventListener("change", onControlsChange);
      controls.dispose();
      controlsRef.current = null;
      tweenToPresetRef.current = null;
      renderNowRef.current = null;

      if (activeMixer) {
        activeMixer.stopAllAction();
      }
      if (activeArtifactRoot) {
        disposeObject3D(activeArtifactRoot, sharedTextures);
      }
      if (activeMaterials) {
        Object.values(activeMaterials).forEach((m) => m.dispose());
      }
      hemi.dispose();
      key.dispose();
      rim.dispose();
      spot.dispose();
      bounce.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      moteTex?.dispose();
      travertineTex?.dispose();
      grainTex?.dispose();
      envTarget.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [sculptureKey, normalizedModelUrl]);

  // Sync interactive toggle cleanly without rebuilding the WebGL scene
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.enabled = interactive;
    if (!interactive) {
      controls.autoRotate = false;
    } else {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && hostRef.current?.dataset.dragging !== "true") {
        controls.autoRotate = true;
      }
    }
  }, [interactive]);

  // Smoothly tween to requested preset whenever viewPreset or viewResetToken changes (skip initial mount)
  useEffect(() => {
    const prev = lastPresetTriggerRef.current;
    if (!prev) {
      lastPresetTriggerRef.current = { viewPreset, viewResetToken };
      return;
    }
    if (prev.viewPreset === viewPreset && prev.viewResetToken === viewResetToken) {
      return;
    }
    lastPresetTriggerRef.current = { viewPreset, viewResetToken };
    tweenToPresetRef.current?.(viewPreset);
  }, [viewPreset, viewResetToken]);

  // Sync tribute skylight emphasis without rebuilding the WebGL scene
  useEffect(() => {
    renderNowRef.current?.();
  }, [tributeLit]);

  // Scoped custom hover cursor over the 3D sculpture stage on fine-pointer devices
  useEffect(() => {
    if (!interactive || !portalReady) return;
    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }
    const host = hostRef.current;
    const cursorEl = cursorRef.current;
    if (!host || !cursorEl) return;

    const handleMove = (event: PointerEvent) => {
      cursorEl.style.transform = `translate3d(${event.clientX - 29}px, ${event.clientY - 29}px, 0)`;
      if (host.dataset.dragging === "true") {
        cursorEl.classList.add("dragging");
        cursorEl.classList.remove("visible");
      } else {
        cursorEl.classList.remove("dragging");
        cursorEl.classList.add("visible");
      }
    };
    const handleLeave = () => {
      cursorEl.classList.remove("visible");
    };

    host.addEventListener("pointermove", handleMove, { passive: true });
    host.addEventListener("pointerleave", handleLeave);
    host.addEventListener("pointercancel", handleLeave);
    return () => {
      host.removeEventListener("pointermove", handleMove);
      host.removeEventListener("pointerleave", handleLeave);
      host.removeEventListener("pointercancel", handleLeave);
    };
  }, [interactive, portalReady]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div className="artifact-halo z-0" aria-hidden="true" />
      <div className="artifact-shadow z-[1]" aria-hidden="true" />
      <div
        ref={hostRef}
        style={{ touchAction: "none" }}
        role={onClickStage ? "button" : undefined}
        tabIndex={onClickStage ? 0 : undefined}
        aria-label={onClickStage ? "استكشاف المجسم ثلاثي الأبعاد" : undefined}
        aria-hidden={onClickStage ? undefined : "true"}
        onKeyDown={(event) => {
          if (!onClickStage) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onClickStage();
          }
        }}
        className={`relative z-[2] w-full h-full sculpture-stage-mask art-hit-area select-none ${
          interactive ? "cursor-grab active:cursor-grabbing" : ""
        }`}
      >
        {failed && (
          <div className="w-full h-full flex items-center justify-center text-[var(--ink-secondary)] opacity-75">
            <SculptureEmblem sculptureKey={sculptureKey} className="w-40 h-40" />
          </div>
        )}
      </div>
      {interactive &&
        portalReady &&
        createPortal(
          <div
            ref={cursorRef}
            className="art-cursor text-center leading-tight px-1"
            aria-hidden="true"
          >
            اسحب
          </div>,
          document.body,
        )}
    </div>
  );
}
