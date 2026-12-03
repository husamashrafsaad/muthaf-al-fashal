import * as THREE from "three";

export type GlassMood = "twilight" | "dawn";

export interface UVPoint {
  x: number;
  y: number;
}

export interface UVRectBounds {
  topY: number;
  bottomY: number;
  leftX: number;
  rightX: number;
}

export interface SaintRayMetadata {
  width: number;
  height: number;
  aspectRatio: number;
  paddingPx: number;
  sourceWidth: number;
  sourceHeight: number;
  uvOrigin: "top-left";
  silhouetteBounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  silhouetteBoundsUV: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  headCenterUV: UVPoint;
  haloCenterUV: UVPoint;
  haloRadiusUV: UVPoint;
  innerArchUV: UVRectBounds;
  outerArchUV: UVRectBounds;
  figureBoundsUV: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}

export interface StainedGlassTextures {
  master: THREE.Texture;
  depth: THREE.Texture;
  normal: THREE.Texture;
  backlight: THREE.Texture;
  metallic: THREE.Texture;
}

export interface StainedGlassUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uMasterMap: THREE.IUniform<THREE.Texture>;
  uDepthMap: THREE.IUniform<THREE.Texture>;
  uNormalMap: THREE.IUniform<THREE.Texture>;
  uBacklightMap: THREE.IUniform<THREE.Texture>;
  uMetallicMap: THREE.IUniform<THREE.Texture>;
  uTime: THREE.IUniform<number>;
  uReliefDepth: THREE.IUniform<number>;
  uTexelSize: THREE.IUniform<THREE.Vector2>;
  uPlaneSize: THREE.IUniform<THREE.Vector2>;
  uHaloCenterUV: THREE.IUniform<THREE.Vector2>;
  uLightPosUV: THREE.IUniform<THREE.Vector2>;
  uMoodMix: THREE.IUniform<number>; // 0.0 = twilight, 1.0 = dawn
  uTributeMix: THREE.IUniform<number>; // 0.0 -> 1.0 warm votive glow
  uCameraPosLocal: THREE.IUniform<THREE.Vector3>;
}

/**
 * Converts top-left UV coordinates from metadata.json (y=0 top, y=1 bottom)
 * into centered Three.js PlaneGeometry XY coordinates (y=+H/2 top, y=-H/2 bottom).
 */
export function uvToWorld(
  uvX: number,
  uvY: number,
  planeW: number,
  planeH: number
): [number, number] {
  return [(uvX - 0.5) * planeW, (0.5 - uvY) * planeH];
}

const RELIEF_VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform sampler2D uMasterMap;
  uniform float uReliefDepth;
  uniform vec2 uTexelSize;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vReliefNormal;
  varying float vDepth;

  float sampleSmoothDepth(vec2 uv) {
    float c = texture2D(uDepthMap, uv).r;
    float l = texture2D(uDepthMap, uv - vec2(uTexelSize.x * 2.0, 0.0)).r;
    float r = texture2D(uDepthMap, uv + vec2(uTexelSize.x * 2.0, 0.0)).r;
    float d = texture2D(uDepthMap, uv - vec2(0.0, uTexelSize.y * 2.0)).r;
    float u = texture2D(uDepthMap, uv + vec2(0.0, uTexelSize.y * 2.0)).r;
    return c * 0.4 + (l + r + d + u) * 0.15;
  }

  void main() {
    vUv = uv;

    float alpha = texture2D(uMasterMap, uv).a;
    float rawDepth = sampleSmoothDepth(uv);
    // Feather displacement smoothly near alpha silhouette boundary so bevel wraps cleanly
    float edgeTaper = smoothstep(0.02, 0.35, alpha);
    float disp = rawDepth * uReliefDepth * edgeTaper;

    vec3 displaced = position + normal * disp;

    // Finite-difference relief surface normal for accurate 3D macro shading
    float stepX = uTexelSize.x * 2.5;
    float stepY = uTexelSize.y * 2.5;
    float dL = texture2D(uDepthMap, uv - vec2(stepX, 0.0)).r * uReliefDepth;
    float dR = texture2D(uDepthMap, uv + vec2(stepX, 0.0)).r * uReliefDepth;
    float dD = texture2D(uDepthMap, uv - vec2(0.0, stepY)).r * uReliefDepth;
    float dU = texture2D(uDepthMap, uv + vec2(0.0, stepY)).r * uReliefDepth;

    // Plane width/height scaling accounted via partial derivatives in UV space
    vec3 reliefN = normalize(vec3((dL - dR) * 6.0, (dD - dU) * 3.4, 1.0));
    vReliefNormal = reliefN;
    vDepth = rawDepth;
    vLocalPos = displaced;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const RELIEF_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMasterMap;
  uniform sampler2D uDepthMap;
  uniform sampler2D uNormalMap;
  uniform sampler2D uBacklightMap;
  uniform sampler2D uMetallicMap;

  uniform float uTime;
  uniform vec2 uTexelSize;
  uniform vec2 uPlaneSize;
  uniform vec2 uHaloCenterUV;
  uniform vec2 uLightPosUV;
  uniform float uMoodMix;
  uniform float uTributeMix;
  uniform vec3 uCameraPosLocal;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vReliefNormal;
  varying float vDepth;

  // Antique hand-blown crown glass subtle surface undulation
  float antiqueGlassRipple(vec2 uv, float t) {
    float w1 = sin(uv.x * 46.0 + uv.y * 28.0 + t * 0.22);
    float w2 = cos(uv.x * 84.0 - uv.y * 62.0 - t * 0.16);
    float w3 = sin((uv.x + uv.y) * 128.0 + t * 0.11);
    return (w1 * 0.5 + w2 * 0.32 + w3 * 0.18);
  }

  vec2 antiqueRippleGrad(vec2 uv, float t) {
    float eps = 0.0014;
    float c = antiqueGlassRipple(uv, t);
    float dx = antiqueGlassRipple(uv + vec2(eps, 0.0), t) - c;
    float dy = antiqueGlassRipple(uv + vec2(0.0, eps), t) - c;
    return vec2(dx, dy) / eps;
  }

  // Beer-Lambert jewel saturation: thick stained glass deepens pure chroma without washing shadows
  vec3 beerLambertJewel(vec3 albedo, float thickness, float transmission) {
    vec3 safeAlbedo = clamp(albedo, vec3(0.008), vec3(0.995));
    vec3 absorption = -log(safeAlbedo);
    vec3 transmitted = exp(-absorption * thickness);
    return mix(albedo, transmitted, clamp(transmission * 0.78, 0.0, 0.82));
  }

  void main() {
    vec4 masterSample = texture2D(uMasterMap, vUv);
    if (masterSample.a < 0.025) {
      discard;
    }

    vec3 albedo = masterSample.rgb; // already linear from SRGBColorSpace texture
    float lum = dot(albedo, vec3(0.299, 0.587, 0.114));
    float depth = texture2D(uDepthMap, vUv).r;
    float backlight = texture2D(uBacklightMap, vUv).r;
    float metallic = texture2D(uMetallicMap, vUv).r;
    vec3 tangentN = texture2D(uNormalMap, vUv).xyz * 2.0 - 1.0;

    // Convert Three.js vUv (y=0 bottom, y=1 top) to top-left metadata UV for landmark alignment
    vec2 metaUv = vec2(vUv.x, 1.0 - vUv.y);

    // Protect delicate pâte-de-verre face & hands from heavy glass ripple and Beer-Lambert over-saturation
    float skinMask = smoothstep(0.68, 0.94, depth) * (1.0 - metallic) * smoothstep(0.28, 0.62, backlight);
    float rippleWeight = (1.0 - metallic) * (1.0 - skinMask * 0.95) * smoothstep(0.20, 0.68, backlight);
    vec2 rGrad = antiqueRippleGrad(vUv, uTime) * 0.0009 * rippleWeight;

    // Combine macro relief normal, baked bevel normal map, and antique glass micro-refraction
    vec3 N = normalize(vec3(
      vReliefNormal.x * 0.56 + tangentN.x * 0.62 + rGrad.x,
      vReliefNormal.y * 0.56 + tangentN.y * 0.62 + rGrad.y,
      max(0.32, vReliefNormal.z * 0.90 + tangentN.z * 0.28)
    ));

    vec3 V = normalize(uCameraPosLocal - vLocalPos);
    float NdotV = clamp(dot(N, V), 0.0, 1.0);

    // 1. Dynamic Moving Rear Sunlight Hotspot (scaled with aspect ratio)
    vec2 aspectScale = vec2(uPlaneSize.x / uPlaneSize.y, 1.0);
    vec2 deltaLight = (metaUv - uLightPosUV) * aspectScale;
    float distLight = length(deltaLight);

    // Subtle refraction inside translucent glass panes only (zero distortion on hair/skin/cames)
    float paneMask = pow(smoothstep(0.16, 0.95, backlight), 1.25)
      * (1.0 - smoothstep(0.48, 0.84, metallic))
      * (1.0 - skinMask * 0.88);
    vec2 refractedUv = clamp(vUv - N.xy * 0.0055 * paneMask, vec2(0.002), vec2(0.998));
    vec3 refractedAlbedo = texture2D(uMasterMap, refractedUv).rgb;
    vec3 jewelBase = mix(albedo, refractedAlbedo, 0.34 * paneMask);

    // Sunbeam falloff behind the stained glass
    float sunHotspot = exp(-distLight * distLight * 5.8);
    float sunWide = exp(-distLight * distLight * 1.45);

    // Halo oculus focal radiance (aligned to metadata haloCenterUV)
    float distHalo = length((metaUv - uHaloCenterUV) * aspectScale);
    float haloRadiance = exp(-distHalo * distHalo * 22.0);

    // Votive tribute warmth rising gently around lower heart/base and halo
    vec2 tributeOrigin = vec2(0.50, 0.62);
    float distTribute = length((metaUv - tributeOrigin) * aspectScale);
    float tributeGlow = exp(-distTribute * distTribute * 4.5) * uTributeMix;

    // 2. Energy-conserving Opaque Ground (espresso hair, lead cames, gown shadows, alabaster skin)
    vec3 keyDir = normalize(vec3(
      0.32 + (uLightPosUV.x - 0.5) * 0.45,
      0.56 + (0.45 - uLightPosUV.y) * 0.30,
      0.78
    ));
    vec3 fillDir = normalize(vec3(-0.46, 0.25, 0.85));
    float NdotL = max(dot(N, keyDir), 0.0);
    float NdotFill = max(dot(N, fillDir), 0.0);

    // Preserve master.png deep darks (espresso hair & dark cames) with zero grey/blue veil
    vec3 moodKeyTint = mix(vec3(0.98, 0.99, 1.02), vec3(1.03, 0.97, 0.90), uMoodMix);
    vec3 opaqueLit = albedo * (0.78 + 0.30 * NdotL + 0.08 * NdotFill) * moodKeyTint;

    // 3. Beer-Lambert Backlit Jewel Transmission (twilight cobalt depth vs dawn warm amber-rose flood)
    float opticalThickness = mix(1.08, 1.76, depth);
    vec3 saturatedJewel = beerLambertJewel(jewelBase, opticalThickness, paneMask);

    float rearFlux = mix(0.84, 1.15, uMoodMix)
      + sunWide * mix(0.22, 0.56, uMoodMix)
      + sunHotspot * mix(0.28, 0.72, uMoodMix)
      + haloRadiance * mix(0.18, 0.58, uMoodMix)
      + tributeGlow * 0.34;

    vec3 twilightSun = vec3(0.93, 0.96, 1.05);
    vec3 dawnSun = vec3(1.18, 0.87, 0.54);
    vec3 sunTint = mix(twilightSun, dawnSun, clamp(uMoodMix + uTributeMix * 0.25, 0.0, 1.0));
    float viewTransmission = mix(0.86, 1.04, NdotV);

    vec3 glassLit = saturatedJewel * sunTint * rearFlux * viewTransmission;

    // Energy-conserving blend between opaque cames/figure and backlit stained-glass panes
    vec3 finalColor = mix(opaqueLit, glassLit, paneMask);

    // Subtle alabaster pâte-de-verre warmth strictly on skin
    finalColor += albedo * vec3(1.04, 0.88, 0.76) * skinMask * (0.04 + 0.06 * uMoodMix + 0.07 * uTributeMix);

    // 4. Razor-Tight Glass-Only Specular & Grazing Fresnel (ZERO glare on hair, face, or matte cames)
    float goldMask = smoothstep(0.50, 0.85, metallic) * smoothstep(0.03, 0.14, lum) * (1.0 - skinMask);
    float glassOnly = smoothstep(0.28, 0.74, backlight) * (1.0 - skinMask) * (1.0 - goldMask);

    vec3 H = normalize(keyDir + V);
    float NdotH = max(dot(N, H), 0.0);
    float glassSpec = pow(NdotH, 180.0) * 0.38;

    vec3 H2 = normalize(fillDir + V);
    float bevelGlint = pow(max(dot(N, H2), 0.0), 120.0) * 0.12;

    float fresnelRim = pow(1.0 - NdotV, 5.5) * 0.13;
    vec3 skyReflectColor = mix(vec3(0.62, 0.80, 1.00), vec3(1.00, 0.88, 0.68), uMoodMix * 0.7);
    finalColor += skyReflectColor * (glassSpec + bevelGlint + fresnelRim) * glassOnly;

    // 5. Crisp Gilded Klimt Scrollwork & Bronze Rib Micro-Catchlights (strictly goldMask)
    float goldSpec = pow(NdotH, 130.0) * 0.44;
    vec3 goldTint = mix(vec3(1.00, 0.83, 0.48), vec3(1.04, 0.88, 0.56), uMoodMix * 0.6 + uTributeMix * 0.4);
    finalColor += goldMask * (albedo * goldTint * (0.12 + 0.20 * NdotL + 0.12 * uTributeMix) + goldTint * goldSpec);

    // 6. Subtle Crystalline Silhouette Edge Shimmer (only along outer feathered border)
    float edgeMask = smoothstep(0.03, 0.45, masterSample.a) * (1.0 - smoothstep(0.45, 0.94, masterSample.a));
    float silhouetteRim = pow(1.0 - NdotV, 3.2) * edgeMask;
    finalColor += mix(vec3(0.24, 0.52, 0.95), vec3(0.88, 0.74, 0.46), uMoodMix * 0.45) * silhouetteRim * 0.22;

    // Solid figure, gown, bronze ribs, and outer border; gentle optical translucency in luminous background lancets
    float bgGlassWindow = (1.0 - smoothstep(0.58, 0.68, depth))
      * smoothstep(0.35, 0.85, backlight)
      * (1.0 - metallic);
    float glassOpacity = mix(1.0, 0.86, bgGlassWindow);
    float outAlpha = smoothstep(0.025, 0.28, masterSample.a) * glassOpacity;
    gl_FragColor = vec4(finalColor, outAlpha);
  }
`;

const BACKING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vLocalPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKING_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMasterMap;
  uniform sampler2D uDepthMap;
  uniform float uMoodMix;
  uniform float uTributeMix;
  uniform vec3 uCameraPosLocal;
  uniform float uLayerDepthFactor;

  varying vec2 vUv;
  varying vec3 vLocalPos;

  void main() {
    float alpha = texture2D(uMasterMap, vUv).a;
    if (alpha < 0.04) {
      discard;
    }

    float depth = texture2D(uDepthMap, vUv).r;
    vec3 V = normalize(uCameraPosLocal - vLocalPos);
    float rim = pow(1.0 - clamp(abs(V.z), 0.0, 1.0), 2.0);

    vec3 sapphireCore = mix(vec3(0.04, 0.11, 0.28), vec3(0.11, 0.18, 0.34), uMoodMix);
    vec3 icyBevel = mix(vec3(0.26, 0.56, 0.96), vec3(0.72, 0.68, 0.56), uMoodMix * 0.5 + uTributeMix * 0.2);

    vec3 col = mix(sapphireCore, icyBevel, rim * 0.75 + depth * 0.14);
    float perimeterBand = 1.0 - smoothstep(0.58, 0.70, depth) * 0.65;
    float outAlpha = smoothstep(0.04, 0.32, alpha) * uLayerDepthFactor * mix(0.24, 0.88, perimeterBand);
    gl_FragColor = vec4(col, outAlpha);
  }
`;

export function createStainedGlassMaterial(
  textures: StainedGlassTextures,
  metadata: SaintRayMetadata,
  planeW: number,
  planeH: number
): { material: THREE.ShaderMaterial; uniforms: StainedGlassUniforms } {
  const uniforms: StainedGlassUniforms = {
    uMasterMap: { value: textures.master },
    uDepthMap: { value: textures.depth },
    uNormalMap: { value: textures.normal },
    uBacklightMap: { value: textures.backlight },
    uMetallicMap: { value: textures.metallic },
    uTime: { value: 0 },
    uReliefDepth: { value: 0.22 },
    uTexelSize: {
      value: new THREE.Vector2(1 / metadata.width, 1 / metadata.height),
    },
    uPlaneSize: { value: new THREE.Vector2(planeW, planeH) },
    uHaloCenterUV: {
      value: new THREE.Vector2(
        metadata.haloCenterUV.x,
        metadata.haloCenterUV.y
      ),
    },
    uLightPosUV: {
      value: new THREE.Vector2(
        metadata.haloCenterUV.x,
        metadata.haloCenterUV.y
      ),
    },
    uMoodMix: { value: 0 },
    uTributeMix: { value: 0 },
    uCameraPosLocal: { value: new THREE.Vector3(0, 0, 6.2) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: RELIEF_VERTEX_SHADER,
    fragmentShader: RELIEF_FRAGMENT_SHADER,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
  });

  return { material, uniforms };
}

export function createBackingCrystalMaterial(
  textures: StainedGlassTextures,
  layerDepthFactor = 0.88
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMasterMap: { value: textures.master },
      uDepthMap: { value: textures.depth },
      uMoodMix: { value: 0 },
      uTributeMix: { value: 0 },
      uCameraPosLocal: { value: new THREE.Vector3(0, 0, 6.2) },
      uLayerDepthFactor: { value: layerDepthFactor },
    },
    vertexShader: BACKING_VERTEX_SHADER,
    fragmentShader: BACKING_FRAGMENT_SHADER,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
  });
}
