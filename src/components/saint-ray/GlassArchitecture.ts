import * as THREE from "three";
import {
  SaintRayMetadata,
  uvToWorld,
} from "./StainedGlassShader";

export interface ArchitectureUpdateState {
  time: number;
  moodMix: number; // 0 = twilight, 1 = dawn
  tributeMix: number; // 0 -> 1
  lightPosUV: THREE.Vector2;
}

export interface GlassArchitectureHandle {
  group: THREE.Group;
  haloGroup: THREE.Group;
  update: (state: ArchitectureUpdateState) => void;
}

function createSilhouetteShape(
  metadata: SaintRayMetadata,
  planeW: number,
  planeH: number,
  insetUV = 0.028
): THREE.Shape {
  const toW = (ux: number, uy: number) => uvToWorld(ux, uy, planeW, planeH);

  // Right profile from top apex down to bottom chevron apex (with subtle side rail notches), then up left side
  const rightPts: [number, number][] = [
    [0.5, metadata.outerArchUV.topY + insetUV],
    [0.62 - insetUV * 0.4, 0.058 + insetUV * 0.4],
    [0.70 - insetUV * 0.5, 0.083 + insetUV * 0.4],
    [0.785 - insetUV * 0.6, 0.122 + insetUV * 0.3],
    [0.865 - insetUV * 0.7, 0.182 + insetUV * 0.2],
    [0.922 - insetUV * 0.8, 0.252],
    [metadata.outerArchUV.rightX - insetUV, 0.34],
    [metadata.outerArchUV.rightX - insetUV, 0.525],
    [metadata.outerArchUV.rightX - insetUV - 0.012, 0.545],
    [metadata.outerArchUV.rightX - insetUV, 0.565],
    [metadata.outerArchUV.rightX - insetUV, 0.625],
    [metadata.outerArchUV.rightX - insetUV - 0.012, 0.645],
    [metadata.outerArchUV.rightX - insetUV, 0.665],
    [metadata.outerArchUV.rightX - insetUV, 0.873],
    [0.768 - insetUV * 0.5, 0.918 - insetUV * 0.4],
    [0.5, metadata.outerArchUV.bottomY - insetUV],
  ];

  const leftPts: [number, number][] = [
    [0.232 + insetUV * 0.5, 0.918 - insetUV * 0.4],
    [metadata.outerArchUV.leftX + insetUV, 0.873],
    [metadata.outerArchUV.leftX + insetUV, 0.665],
    [metadata.outerArchUV.leftX + insetUV + 0.012, 0.645],
    [metadata.outerArchUV.leftX + insetUV, 0.625],
    [metadata.outerArchUV.leftX + insetUV, 0.565],
    [metadata.outerArchUV.leftX + insetUV + 0.012, 0.545],
    [metadata.outerArchUV.leftX + insetUV, 0.525],
    [metadata.outerArchUV.leftX + insetUV, 0.34],
    [0.078 + insetUV * 0.8, 0.252],
    [0.135 + insetUV * 0.7, 0.182 + insetUV * 0.2],
    [0.215 + insetUV * 0.6, 0.122 + insetUV * 0.3],
    [0.30 + insetUV * 0.5, 0.083 + insetUV * 0.4],
    [0.38 + insetUV * 0.4, 0.058 + insetUV * 0.4],
  ];

  const all = [...rightPts, ...leftPts];
  const shape = new THREE.Shape();
  const [startX, startY] = toW(all[0][0], all[0][1]);
  shape.moveTo(startX, startY);
  for (let i = 1; i < all.length; i++) {
    const [wx, wy] = toW(all[i][0], all[i][1]);
    shape.lineTo(wx, wy);
  }
  shape.closePath();

  // Inner arch cutout so the solid crystal slab forms a true thick perimeter frame
  const innerRight: [number, number][] = [
    [0.5, metadata.innerArchUV.topY + 0.01],
    [0.61, 0.08],
    [0.72, 0.12],
    [0.82, 0.185],
    [0.895, 0.27],
    [metadata.innerArchUV.rightX - 0.008, 0.35],
    [metadata.innerArchUV.rightX - 0.008, 0.865],
    [0.74, 0.905],
    [0.5, metadata.innerArchUV.bottomY - 0.01],
  ];
  const innerLeft: [number, number][] = [
    [0.26, 0.905],
    [metadata.innerArchUV.leftX + 0.008, 0.865],
    [metadata.innerArchUV.leftX + 0.008, 0.35],
    [0.105, 0.27],
    [0.18, 0.185],
    [0.28, 0.12],
    [0.39, 0.08],
  ];
  const holePts = [...innerRight, ...innerLeft].reverse();
  const hole = new THREE.Path();
  const [h0x, h0y] = toW(holePts[0][0], holePts[0][1]);
  hole.moveTo(h0x, h0y);
  for (let i = 1; i < holePts.length; i++) {
    const [hx, hy] = toW(holePts[i][0], holePts[i][1]);
    hole.lineTo(hx, hy);
  }
  hole.closePath();
  shape.holes.push(hole);

  return shape;
}

function createRingShape(innerR: number, outerR: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function createBeveledPrismGeometry(
  width: number,
  height: number,
  depth: number,
  taperTop = 0.88
): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const tw = hw * taperTop;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(tw, hh);
  shape.lineTo(-tw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.32,
    bevelSize: Math.min(width, height) * 0.16,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.center();
  return geo;
}

function createPointedArchRibCurve(
  halfW: number,
  springY: number,
  apexY: number,
  bottomY: number,
  z: number,
  side: -1 | 1
): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const x = side * halfW;

  // Vertical colonnette shaft
  path.add(
    new THREE.LineCurve3(
      new THREE.Vector3(x, bottomY, z),
      new THREE.Vector3(x, springY, z)
    )
  );

  // Pointed Gothic arch curve sweeping up to central apex
  path.add(
    new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x, springY, z),
      new THREE.Vector3(x * 0.86, apexY + (springY - apexY) * 0.22, z),
      new THREE.Vector3(0, apexY, z)
    )
  );

  return path;
}

const LIGHT_SHAFT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LIGHT_SHAFT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMoodMix;
  uniform float uTributeMix;
  uniform float uPhase;
  uniform float uBaseIntensity;

  varying vec2 vUv;

  void main() {
    // Soft Gaussian across beam width & smooth vertical falloff
    float across = exp(-pow((vUv.x - 0.5) * 3.1, 2.0));
    float topFade = smoothstep(1.0, 0.68, vUv.y);
    float bottomFade = smoothstep(0.0, 0.45, vUv.y);
    float shimmer = 0.84 + 0.16 * sin(uTime * 0.45 + uPhase + vUv.y * 2.2);

    vec3 twilightBeam = vec3(0.32, 0.54, 0.96);
    vec3 dawnBeam = vec3(1.00, 0.82, 0.50);
    vec3 beamColor = mix(twilightBeam, dawnBeam, uMoodMix * 0.88 + uTributeMix * 0.22);

    float intensity = across * topFade * bottomFade * shimmer * uBaseIntensity * mix(0.65, 1.35, uMoodMix);
    gl_FragColor = vec4(beamColor * intensity, intensity * 0.85);
  }
`;

const MOTES_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vPhase;

  void main() {
    vPhase = aPhase;
    vec3 pos = position;
    pos.y += mod(uTime * 0.042 + aPhase * 3.0, 3.6) - 1.8;
    pos.x += sin(uTime * 0.32 + aPhase * 6.2831) * 0.06;
    pos.z += cos(uTime * 0.25 + aPhase * 4.712) * 0.04;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * uPixelRatio * (210.0 / max(1.0, -mvPos.z));
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 0.85 + aPhase * 12.0));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MOTES_FRAGMENT = /* glsl */ `
  uniform float uMoodMix;
  uniform float uTributeMix;

  varying float vAlpha;
  varying float vPhase;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    float glow = exp(-d * d * 14.0);
    vec3 coolMote = vec3(0.68, 0.84, 1.00);
    vec3 warmMote = vec3(1.00, 0.86, 0.58);
    vec3 col = mix(coolMote, warmMote, clamp(uMoodMix * 0.72 + uTributeMix * 0.35 + fract(vPhase) * 0.25, 0.0, 1.0));

    gl_FragColor = vec4(col, glow * vAlpha * 0.52);
  }
`;

const CAUSTIC_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CAUSTIC_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMoodMix;
  uniform float uTributeMix;
  uniform vec2 uLightPosUV;

  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    p.x -= (uLightPosUV.x - 0.5) * 0.22;
    float r = length(vec2(p.x * 1.15, p.y * 1.35));
    float edgeFade =
      smoothstep(0.0, 0.32, vUv.x) *
      smoothstep(1.0, 0.68, vUv.x) *
      smoothstep(0.0, 0.32, vUv.y) *
      smoothstep(1.0, 0.68, vUv.y);
    float envelope = exp(-r * r * 5.2) * edgeFade;

    float wave1 = sin(p.x * 11.0 + uTime * 0.45) * cos(p.y * 9.0 - uTime * 0.35);
    float wave2 = sin((p.x - p.y) * 16.0 + uTime * 0.28);
    float caustic = pow(clamp(0.55 + 0.45 * (wave1 * 0.6 + wave2 * 0.4), 0.0, 1.0), 2.4);

    vec3 sapphire = vec3(0.11, 0.34, 0.84);
    vec3 emerald = vec3(0.08, 0.50, 0.46);
    vec3 amber = vec3(0.92, 0.68, 0.30);

    vec3 jewelPool = mix(sapphire, emerald, 0.5 + 0.5 * sin(p.x * 4.5 + uTime * 0.2));
    jewelPool = mix(jewelPool, amber, clamp(uMoodMix * 0.48 + uTributeMix * 0.42, 0.0, 0.78) * (0.4 + 0.6 * caustic));

    float alpha = envelope * (0.12 + 0.18 * caustic) * mix(0.82, 1.22, uMoodMix + uTributeMix * 0.5);
    gl_FragColor = vec4(jewelPool * (0.68 + 0.65 * caustic), clamp(alpha, 0.0, 0.36));
  }
`;

export function buildGlassArchitecture(
  metadata: SaintRayMetadata,
  planeW: number,
  planeH: number,
  isCompact: boolean,
  pixelRatio: number
): GlassArchitectureHandle {
  const group = new THREE.Group();

  // ---------------------------------------------------------------------------
  // 0. Solid Sapphire-Quartz Extruded Crystal Core Slab (z = -0.074 .. -0.008)
  // Gives unmistakable 6.5cm physical slab depth when tilted ±22°
  // ---------------------------------------------------------------------------
  const slabShape = createSilhouetteShape(metadata, planeW, planeH, 0.028);
  const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.007,
    bevelSegments: 2,
    curveSegments: 12,
  });
  const slabMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x040a16),
    emissive: new THREE.Color(0x02050d),
    emissiveIntensity: 0.06,
    roughness: 0.42,
    metalness: 0.08,
    ior: 1.52,
    clearcoat: 0.45,
    clearcoatRoughness: 0.24,
    envMapIntensity: 0.55,
    transparent: true,
    opacity: 0.96,
  });
  const slabMesh = new THREE.Mesh(slabGeo, slabMat);
  slabMesh.position.z = -0.056;
  slabMesh.renderOrder = 2;
  group.add(slabMesh);

  // ---------------------------------------------------------------------------
  // 1. Layer A — Suspended 3D Beveled Crown-Glass Halo Rings (z = -0.20 .. -0.29)
  // Precisely aligned to metadata.haloCenterUV & metadata.haloRadiusUV
  // ---------------------------------------------------------------------------
  const [haloX, haloY] = uvToWorld(
    metadata.haloCenterUV.x,
    metadata.haloCenterUV.y,
    planeW,
    planeH
  );
  const haloR = metadata.haloRadiusUV.y * planeH;

  const haloGroup = new THREE.Group();
  haloGroup.position.set(haloX, haloY, -0.21);
  haloGroup.renderOrder = 1;

  const outerChampagneMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xf6ebd0),
    emissive: new THREE.Color(0x7a5b24),
    emissiveIntensity: 0.22,
    roughness: 0.08,
    metalness: 0.05,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.8,
    transparent: true,
    opacity: 0.72,
  });

  const outerHaloGeo = new THREE.ExtrudeGeometry(
    createRingShape(haloR * 0.905, haloR * 1.055),
    {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 2,
      curveSegments: 56,
    }
  );
  outerHaloGeo.center();
  const outerHaloMesh = new THREE.Mesh(outerHaloGeo, outerChampagneMat);
  haloGroup.add(outerHaloMesh);

  const midSapphireMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x1f4b9c),
    emissive: new THREE.Color(0x133275),
    emissiveIntensity: 0.42,
    roughness: 0.1,
    metalness: 0.04,
    ior: 1.53,
    clearcoat: 1.0,
    envMapIntensity: 1.7,
    transparent: true,
    opacity: 0.68,
  });

  const midHaloGeo = new THREE.ExtrudeGeometry(
    createRingShape(haloR * 0.675, haloR * 0.895),
    {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 48,
    }
  );
  midHaloGeo.center();
  const midHaloMesh = new THREE.Mesh(midHaloGeo, midSapphireMat);
  midHaloMesh.position.z = -0.036;
  haloGroup.add(midHaloMesh);

  const innerSunMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xffdfb0),
    emissive: new THREE.Color(0xb87e2c),
    emissiveIntensity: 0.34,
    roughness: 0.09,
    metalness: 0.08,
    ior: 1.52,
    clearcoat: 1.0,
    envMapIntensity: 1.65,
    transparent: true,
    opacity: 0.62,
  });

  const innerHaloGeo = new THREE.ExtrudeGeometry(
    createRingShape(haloR * 0.45, haloR * 0.665),
    {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
      curveSegments: 44,
    }
  );
  innerHaloGeo.center();
  const innerHaloMesh = new THREE.Mesh(innerHaloGeo, innerSunMat);
  innerHaloMesh.position.z = -0.068;
  haloGroup.add(innerHaloMesh);

  // Delicate bronze concentric fillets + radial rose-oculus ribs
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x8a6a3b),
    emissive: new THREE.Color(0x24180b),
    emissiveIntensity: 0.25,
    metalness: 0.86,
    roughness: 0.28,
    envMapIntensity: 1.4,
  });

  const torusRadii = [haloR * 1.05, haloR * 0.9, haloR * 0.67];
  const torusZ = [0.018, -0.018, -0.052];
  for (let i = 0; i < torusRadii.length; i++) {
    const tGeo = new THREE.TorusGeometry(torusRadii[i], 0.0065, 10, 64);
    const tMesh = new THREE.Mesh(tGeo, bronzeMat);
    tMesh.position.z = torusZ[i];
    haloGroup.add(tMesh);
  }

  const spokeCount = 16;
  const spokeGeo = new THREE.CylinderGeometry(0.0032, 0.0032, haloR * 0.56, 6);
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, bronzeMat);
    const rMid = haloR * 0.76;
    spoke.position.set(
      Math.cos(angle) * rMid,
      Math.sin(angle) * rMid,
      -0.036
    );
    spoke.rotation.z = angle - Math.PI * 0.5;
    haloGroup.add(spoke);
  }

  group.add(haloGroup);

  // ---------------------------------------------------------------------------
  // 2. Layer B — Receding 3D Vaulted Pointed Arches (z = -0.36 .. -1.14)
  // 3 gothic bays with patinated-bronze ribs & translucent stained-glass lancets
  // ---------------------------------------------------------------------------
  const archGroup = new THREE.Group();
  archGroup.renderOrder = 0;
  const [archLeftX, archTopY] = uvToWorld(
    metadata.innerArchUV.leftX,
    metadata.innerArchUV.topY,
    planeW,
    planeH
  );
  const [, archBottomY] = uvToWorld(
    metadata.innerArchUV.rightX,
    metadata.innerArchUV.bottomY,
    planeW,
    planeH
  );
  const [, archSpringY] = uvToWorld(0.5, 0.34, planeW, planeH);
  const archHalfW = Math.abs(archLeftX) * 1.02;

  const ribBronzeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x463426),
    emissive: new THREE.Color(0x181009),
    emissiveIntensity: 0.3,
    metalness: 0.78,
    roughness: 0.34,
    envMapIntensity: 1.25,
  });

  const bayLancetMaterials: THREE.MeshPhysicalMaterial[] = [];
  const baySpecs = [
    { z: -0.36, scale: 0.94, lancetHex: 0x19479e, emissiveHex: 0x0f2f75 },
    { z: -0.70, scale: 0.85, lancetHex: 0x0f5d5e, emissiveHex: 0x093a45 },
    { z: -1.06, scale: 0.76, lancetHex: 0x3b2668, emissiveHex: 0x24144a },
  ];

  for (let b = 0; b < baySpecs.length; b++) {
    const spec = baySpecs[b];
    const hw = archHalfW * spec.scale;
    const ay = archTopY * spec.scale;
    const sy = archSpringY * spec.scale;
    const by = archBottomY * spec.scale;

    for (const side of [-1, 1] as const) {
      const curve = createPointedArchRibCurve(hw, sy, ay, by, spec.z, side);
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.017 - b * 0.002, 8, false);
      const ribMesh = new THREE.Mesh(tubeGeo, ribBronzeMat);
      archGroup.add(ribMesh);

      // Lancet side stained-glass fin angled gently inward between bays
      if (b < baySpecs.length - 1) {
        const nextSpec = baySpecs[b + 1];
        const nextHw = archHalfW * nextSpec.scale;
        const finW = Math.hypot(hw - nextHw, spec.z - nextSpec.z);
        const finH = (sy - by) * 0.92;
        const finGeo = new THREE.BoxGeometry(finW, finH, 0.014);
        const finMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(spec.lancetHex),
          emissive: new THREE.Color(spec.emissiveHex),
          emissiveIntensity: 0.55,
          roughness: 0.14,
          metalness: 0.04,
          ior: 1.52,
          clearcoat: 0.95,
          envMapIntensity: 1.4,
          transparent: true,
          opacity: 0.46,
        });
        bayLancetMaterials.push(finMat);

        const finMesh = new THREE.Mesh(finGeo, finMat);
        finMesh.position.set(
          side * (hw + nextHw) * 0.5,
          (sy + by) * 0.5,
          (spec.z + nextSpec.z) * 0.5
        );
        const yawAngle = Math.atan2(hw - nextHw, Math.abs(spec.z - nextSpec.z));
        finMesh.rotation.y = side * (Math.PI * 0.5 - yawAngle);
        archGroup.add(finMesh);
      }
    }
  }

  group.add(archGroup);

  // ---------------------------------------------------------------------------
  // 3. Layer C — Sleek Laminated Crystal Rim Bevels & Dark Bronze Perimeter Came
  // Tucked cleanly inside outerArchUV centerline (zero protruding blocks)
  // ---------------------------------------------------------------------------
  const shardGroup = new THREE.Group();
  shardGroup.renderOrder = 5;
  const shardPalette = [
    { color: 0x103084, emissive: 0x05143b }, // Deep Royal Cobalt
    { color: 0x0b245c, emissive: 0x040f2c }, // Midnight Sapphire
    { color: 0x0a4946, emissive: 0x042222 }, // Bottle Emerald
    { color: 0x331b4f, emissive: 0x160a26 }, // Deep Amethyst
  ];

  const shardMaterials = shardPalette.map(
    (p) =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(p.color),
        emissive: new THREE.Color(p.emissive),
        emissiveIntensity: 0.06,
        roughness: 0.03,
        metalness: 0.02,
        ior: 1.54,
        reflectivity: 0.98,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        envMapIntensity: 2.35,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
  );

  // Parametric UV sample points centered inside the leaded outer border (never overhanging silhouette)
  const rightCrownStops: [number, number][] = [
    [0.548, 0.049],
    [0.625, 0.072],
    [0.708, 0.105],
    [0.786, 0.149],
    [0.854, 0.207],
    [0.901, 0.278],
  ];

  const rightRailStops: [number, number][] = [
    [0.916, 0.37],
    [0.916, 0.47],
    [0.914, 0.59],
    [0.916, 0.70],
    [0.916, 0.81],
  ];

  const rightChevronStops: [number, number][] = [
    [0.852, 0.884],
    [0.728, 0.913],
    [0.600, 0.941],
  ];

  const addShard = (
    ux: number,
    uy: number,
    rotZ: number,
    w: number,
    h: number,
    zOff: number,
    idx: number
  ) => {
    const [wx, wy] = uvToWorld(ux, uy, planeW, planeH);
    const geo = createBeveledPrismGeometry(w, h, 0.011, 0.90);
    const mat = shardMaterials[idx % shardMaterials.length];
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(wx, wy, zOff);
    mesh.rotation.z = rotZ;
    mesh.rotation.x = ((idx % 3) - 1) * 0.025;
    mesh.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.03;
    shardGroup.add(mesh);
  };

  let shardIdx = 0;

  // Crown crystal bevel facets (mirrored left & right, flush inside outer border)
  for (let i = 0; i < rightCrownStops.length; i++) {
    const [ux, uy] = rightCrownStops[i];
    const next = rightCrownStops[Math.min(i + 1, rightCrownStops.length - 1)];
    const prev = rightCrownStops[Math.max(i - 1, 0)];
    const [x1, y1] = uvToWorld(prev[0], prev[1], planeW, planeH);
    const [x2, y2] = uvToWorld(next[0], next[1], planeW, planeH);
    const tangentAngle = Math.atan2(y2 - y1, x2 - x1);

    const zBase = 0.154 + (i % 2) * 0.008;
    addShard(ux, uy, tangentAngle, 0.115, 0.042, zBase, shardIdx++);
    addShard(1.0 - ux, uy, -tangentAngle, 0.115, 0.042, zBase, shardIdx++);
  }

  // Side rail crystal bevel facets (mirrored left & right)
  for (let i = 0; i < rightRailStops.length; i++) {
    const [ux, uy] = rightRailStops[i];
    const zBase = 0.154 + (i % 2) * 0.008;
    addShard(ux, uy, 0, 0.042, 0.155, zBase, shardIdx++);
    addShard(1.0 - ux, uy, 0, 0.042, 0.155, zBase, shardIdx++);
  }

  // Bottom chevron crystal bevel facets (mirrored left & right)
  const chevronSlope = Math.atan2(-0.028 * planeH, 0.132 * planeW);
  for (let i = 0; i < rightChevronStops.length; i++) {
    const [ux, uy] = rightChevronStops[i];
    const zBase = 0.155 + (i % 2) * 0.008;
    addShard(ux, uy, -chevronSlope, 0.125, 0.040, zBase, shardIdx++);
    addShard(1.0 - ux, uy, chevronSlope, 0.125, 0.040, zBase, shardIdx++);
  }

  // Slender dark patinated-bronze outer came rim tracing the pointed Gothic silhouette (with side notches)
  const perimeterCurve = new THREE.CurvePath<THREE.Vector3>();
  const perimeterStops: [number, number][] = [
    [0.5, metadata.outerArchUV.topY + 0.014],
    [0.625, 0.06],
    [0.715, 0.093],
    [0.805, 0.14],
    [0.882, 0.206],
    [0.929, 0.292],
    [metadata.outerArchUV.rightX - 0.015, 0.35],
    [metadata.outerArchUV.rightX - 0.015, 0.525],
    [metadata.outerArchUV.rightX - 0.026, 0.545],
    [metadata.outerArchUV.rightX - 0.015, 0.565],
    [metadata.outerArchUV.rightX - 0.015, 0.625],
    [metadata.outerArchUV.rightX - 0.026, 0.645],
    [metadata.outerArchUV.rightX - 0.015, 0.665],
    [metadata.outerArchUV.rightX - 0.015, 0.872],
    [0.768, 0.915],
    [0.5, metadata.outerArchUV.bottomY - 0.014],
    [0.232, 0.915],
    [metadata.outerArchUV.leftX + 0.015, 0.872],
    [metadata.outerArchUV.leftX + 0.015, 0.665],
    [metadata.outerArchUV.leftX + 0.026, 0.645],
    [metadata.outerArchUV.leftX + 0.015, 0.625],
    [metadata.outerArchUV.leftX + 0.015, 0.565],
    [metadata.outerArchUV.leftX + 0.026, 0.545],
    [metadata.outerArchUV.leftX + 0.015, 0.525],
    [metadata.outerArchUV.leftX + 0.015, 0.35],
    [0.071, 0.292],
    [0.118, 0.206],
    [0.195, 0.14],
    [0.285, 0.093],
    [0.375, 0.06],
    [0.5, metadata.outerArchUV.topY + 0.014],
  ];
  for (let i = 0; i < perimeterStops.length - 1; i++) {
    const [x1, y1] = uvToWorld(perimeterStops[i][0], perimeterStops[i][1], planeW, planeH);
    const [x2, y2] = uvToWorld(perimeterStops[i + 1][0], perimeterStops[i + 1][1], planeW, planeH);
    perimeterCurve.add(
      new THREE.LineCurve3(new THREE.Vector3(x1, y1, 0.125), new THREE.Vector3(x2, y2, 0.125))
    );
  }
  const perimeterRimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x1f1814),
    metalness: 0.72,
    roughness: 0.38,
    envMapIntensity: 1.1,
  });
  const perimeterRimMesh = new THREE.Mesh(
    new THREE.TubeGeometry(perimeterCurve, 84, 0.007, 6, true),
    perimeterRimMat
  );
  shardGroup.add(perimeterRimMesh);

  group.add(shardGroup);

  // ---------------------------------------------------------------------------
  // 4. Layer D — Volumetric Light Shafts, Dust Motes & Caustic Reflection Pool
  // ---------------------------------------------------------------------------
  const shaftUniformsList: Array<Record<string, THREE.IUniform<unknown>>> = [];
  const shaftSpecs = [
    { x: -0.45, y: 0.42, z: -0.55, w: 0.95, h: 4.1, rotZ: -0.22, phase: 0.0, intensity: 0.11 },
    { x: 0.05, y: 0.48, z: -0.68, w: 1.15, h: 4.3, rotZ: -0.14, phase: 1.4, intensity: 0.14 },
    { x: 0.42, y: 0.36, z: -0.82, w: 0.88, h: 3.9, rotZ: -0.26, phase: 2.7, intensity: 0.10 },
  ];

  const shaftGroup = new THREE.Group();
  for (const spec of shaftSpecs) {
    const uniforms: Record<string, THREE.IUniform<unknown>> = {
      uTime: { value: 0 },
      uMoodMix: { value: 0 },
      uTributeMix: { value: 0 },
      uPhase: { value: spec.phase },
      uBaseIntensity: { value: spec.intensity },
    };
    shaftUniformsList.push(uniforms);

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: LIGHT_SHAFT_VERTEX,
      fragmentShader: LIGHT_SHAFT_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const geo = new THREE.PlaneGeometry(spec.w, spec.h, 1, 1);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(spec.x, spec.y, spec.z);
    mesh.rotation.z = spec.rotZ;
    shaftGroup.add(mesh);
  }
  group.add(shaftGroup);

  // Subtle floating atmospheric dust motes
  const moteCount = isCompact ? 26 : 56;
  const motePositions = new Float32Array(moteCount * 3);
  const moteScales = new Float32Array(moteCount);
  const motePhases = new Float32Array(moteCount);

  for (let i = 0; i < moteCount; i++) {
    // Deterministic golden-ratio spiral dispersion (no Math.random jitter on SSR/CSR)
    const t = (i + 0.5) / moteCount;
    const angle = i * 2.3999632;
    const rad = Math.sqrt(t) * 1.25;
    motePositions[i * 3 + 0] = Math.cos(angle) * rad * 0.92;
    motePositions[i * 3 + 1] = (t - 0.5) * 3.4;
    motePositions[i * 3 + 2] = -0.35 + ((i % 7) - 3) * 0.14;
    moteScales[i] = 0.035 + (i % 4) * 0.014;
    motePhases[i] = t * 6.2831;
  }

  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
  moteGeo.setAttribute("aScale", new THREE.BufferAttribute(moteScales, 1));
  moteGeo.setAttribute("aPhase", new THREE.BufferAttribute(motePhases, 1));

  const moteUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: pixelRatio },
    uMoodMix: { value: 0 },
    uTributeMix: { value: 0 },
  };
  const moteMat = new THREE.ShaderMaterial({
    uniforms: moteUniforms,
    vertexShader: MOTES_VERTEX,
    fragmentShader: MOTES_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  // Jewel caustic reflection pool beneath the chevron base (hero mode only)
  let causticUniforms: Record<string, THREE.IUniform<unknown>> | null = null;
  if (!isCompact) {
    causticUniforms = {
      uTime: { value: 0 },
      uMoodMix: { value: 0 },
      uTributeMix: { value: 0 },
      uLightPosUV: { value: new THREE.Vector2(0.5, 0.27) },
    };
    const causticGeo = new THREE.PlaneGeometry(planeW * 2.4, 1.85, 1, 1);
    const causticMat = new THREE.ShaderMaterial({
      uniforms: causticUniforms,
      vertexShader: CAUSTIC_VERTEX,
      fragmentShader: CAUSTIC_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const causticMesh = new THREE.Mesh(causticGeo, causticMat);
    causticMesh.position.set(0, -planeH * 0.515, -0.18);
    causticMesh.rotation.x = -Math.PI * 0.44;
    group.add(causticMesh);
  }

  // Ensure explicit renderOrder on child meshes so multi-plane glass layers sort deterministically
  archGroup.traverse((o) => { o.renderOrder = 0; });
  haloGroup.traverse((o) => { o.renderOrder = 1; });
  slabMesh.renderOrder = 2;
  shardGroup.traverse((o) => { o.renderOrder = 5; });
  shaftGroup.traverse((o) => { o.renderOrder = 6; });
  motes.renderOrder = 7;

  // Update loop synchronizes all 3D architectural materials with mood, sun hotspot & tribute
  const update = (state: ArchitectureUpdateState) => {
    const { time, moodMix, tributeMix, lightPosUV } = state;

    outerChampagneMat.emissiveIntensity =
      0.18 + moodMix * 0.28 + tributeMix * 0.22;
    midSapphireMat.emissiveIntensity =
      0.34 + moodMix * 0.22 + tributeMix * 0.12;
    innerSunMat.emissiveIntensity =
      0.26 + moodMix * 0.38 + tributeMix * 0.28;

    for (const lancetMat of bayLancetMaterials) {
      lancetMat.emissiveIntensity = 0.42 + moodMix * 0.42 + tributeMix * 0.16;
    }

    for (const shardMat of shardMaterials) {
      shardMat.emissiveIntensity = 0.05 + moodMix * 0.08 + tributeMix * 0.06;
    }

    for (const u of shaftUniformsList) {
      u.uTime.value = time;
      u.uMoodMix.value = moodMix;
      u.uTributeMix.value = tributeMix;
    }

    // Subtly shift light shafts horizontally opposite the rear light hotspot
    shaftGroup.position.x = (lightPosUV.x - 0.5) * 0.45;

    moteUniforms.uTime.value = time;
    moteUniforms.uMoodMix.value = moodMix;
    moteUniforms.uTributeMix.value = tributeMix;

    if (causticUniforms) {
      causticUniforms.uTime.value = time;
      causticUniforms.uMoodMix.value = moodMix;
      causticUniforms.uTributeMix.value = tributeMix;
      (causticUniforms.uLightPosUV.value as THREE.Vector2).copy(lightPosUV);
    }
  };

  return { group, haloGroup, update };
}
