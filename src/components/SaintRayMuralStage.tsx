"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  createBackingCrystalMaterial,
  createStainedGlassMaterial,
  SaintRayMetadata,
  StainedGlassTextures,
} from "./saint-ray/StainedGlassShader";
import { buildGlassArchitecture } from "./saint-ray/GlassArchitecture";

export interface SaintRayMuralStageProps {
  mode?: "hero" | "compact";
  tributeLit?: boolean;
  className?: string;
}

const ASSET_BASE = "/exhibits/saint-ray";
const MAX_HOVER_YAW = THREE.MathUtils.degToRad(8);
const MAX_HOVER_PITCH = THREE.MathUtils.degToRad(3.5);
const MAX_DRAG_YAW = THREE.MathUtils.degToRad(22);
const MAX_DRAG_PITCH = THREE.MathUtils.degToRad(7);

function loadTextureAsync(
  loader: THREE.TextureLoader,
  url: string,
  colorSpace: THREE.ColorSpace
): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = colorSpace;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        resolve(tex);
      },
      undefined,
      (err) => reject(err)
    );
  });
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
    if (Array.isArray(mat)) {
      for (const m of mat) m.dispose();
    } else if (mat) {
      mat.dispose();
    }
  });
}

export function SaintRayMuralStage({
  mode = "hero",
  tributeLit = false,
  className = "",
}: SaintRayMuralStageProps) {
  const isCompact = mode === "compact";
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const tributeRef = useRef<boolean>(tributeLit);

  useEffect(() => {
    tributeRef.current = tributeLit;
  }, [tributeLit]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let composer: EffectComposer | null = null;
    let renderTarget: THREE.WebGLRenderTarget | null = null;
    let envMap: THREE.Texture | null = null;
    let scene: THREE.Scene | null = null;
    let loadedTextures: StainedGlassTextures | null = null;
    let canvasEl: HTMLCanvasElement | null = null;

    const abortController = new AbortController();

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const init = async () => {
      try {
        const texLoader = new THREE.TextureLoader();
        const [metaRes, master, depth, normal, backlight, metallic] =
          await Promise.all([
            fetch(`${ASSET_BASE}/metadata.json`, {
              signal: abortController.signal,
            }),
            loadTextureAsync(texLoader, `${ASSET_BASE}/master.png`, THREE.SRGBColorSpace),
            loadTextureAsync(texLoader, `${ASSET_BASE}/depth.png`, THREE.NoColorSpace),
            loadTextureAsync(texLoader, `${ASSET_BASE}/normal.png`, THREE.NoColorSpace),
            loadTextureAsync(texLoader, `${ASSET_BASE}/backlight.png`, THREE.NoColorSpace),
            loadTextureAsync(texLoader, `${ASSET_BASE}/metallic.png`, THREE.NoColorSpace),
          ]);

        if (!metaRes.ok) {
          master.dispose();
          depth.dispose();
          normal.dispose();
          backlight.dispose();
          metallic.dispose();
          throw new Error(`Failed to load saint-ray metadata (${metaRes.status})`);
        }

        const metadata = (await metaRes.json()) as SaintRayMetadata;
        loadedTextures = { master, depth, normal, backlight, metallic };

        if (disposed) {
          master.dispose();
          depth.dispose();
          normal.dispose();
          backlight.dispose();
          metallic.dispose();
          return;
        }

        const initW = Math.max(container.clientWidth, 1);
        const initH = Math.max(container.clientHeight, 1);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(dpr);
        renderer.setSize(initW, initH);
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;

        canvasEl = renderer.domElement;
        canvasEl.style.width = "100%";
        canvasEl.style.height = "100%";
        canvasEl.style.display = "block";
        canvasEl.style.touchAction = "pan-y";
        canvasEl.setAttribute(
          "aria-label",
          "لوح القديسة راي الزجاجي ثلاثي الأبعاد"
        );
        container.appendChild(canvasEl);

        scene = new THREE.Scene();

        // PMREM RoomEnvironment for crisp crystal specular reflections
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const roomEnv = new RoomEnvironment();
        const pmremTarget = pmrem.fromScene(roomEnv, 0.04);
        envMap = pmremTarget.texture;
        scene.environment = envMap;
        scene.environmentIntensity = isCompact ? 0.56 : 0.64;
        roomEnv.dispose();
        pmrem.dispose();

        const camera = new THREE.PerspectiveCamera(
          36,
          initW / initH,
          0.1,
          30
        );

        const planeH = 3.55;
        const planeW = planeH * metadata.aspectRatio;

        const computeCamDistance = (w: number, h: number) => {
          const aspect = Math.max(w / Math.max(h, 1), 0.35);
          const vFovRad = THREE.MathUtils.degToRad(36);
          const heightMargin = isCompact ? 1.1 : w < 640 ? 1.36 : 1.27;
          const fitH = (planeH * heightMargin) / (2 * Math.tan(vFovRad / 2));
          const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
          const fitW = (planeW * 1.24) / (2 * Math.tan(hFovRad / 2));
          return Math.max(fitH, fitW, isCompact ? 6.0 : 6.1);
        };
        camera.position.set(0, 0.0, computeCamDistance(initW, initH));

        const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
        master.anisotropy = maxAniso;
        normal.anisotropy = maxAniso;

        // Root group that tilts/orbits on pointer hover & drag
        const muralRoot = new THREE.Group();
        muralRoot.position.y = isCompact ? 0.0 : initW < 640 ? 0.18 : 0.14;
        scene.add(muralRoot);

        // 1. Primary Sculpted 3D Glass Relief Plane
        const isSmallViewport = initW < 640;
        const segX = isCompact || isSmallViewport ? 96 : 180;
        const segY = isCompact || isSmallViewport ? 150 : 280;

        const reliefGeo = new THREE.PlaneGeometry(planeW, planeH, segX, segY);
        const { material: reliefMat, uniforms: reliefUniforms } =
          createStainedGlassMaterial(loadedTextures, metadata, planeW, planeH);
        reliefUniforms.uMoodMix.value = 1.0;
        const reliefMesh = new THREE.Mesh(reliefGeo, reliefMat);
        reliefMesh.renderOrder = 4;
        muralRoot.add(reliefMesh);

        // 2. Back-Surface Sapphire-Quartz Silhouette Crystal Layer (for perimeter notch depth)
        const backingGeo = new THREE.PlaneGeometry(planeW, planeH, 24, 36);
        const backingMat = createBackingCrystalMaterial(loadedTextures, 0.85);
        backingMat.uniforms.uMoodMix.value = 1.0;
        const backingMesh = new THREE.Mesh(backingGeo, backingMat);
        backingMesh.position.z = -0.044;
        backingMesh.renderOrder = 3;
        muralRoot.add(backingMesh);

        // 3. Multi-Plane 3D Glass Architecture (Extruded Slab + Halo + Receding Arches + Shards + Shafts + Motes)
        const archHandle = buildGlassArchitecture(
          metadata,
          planeW,
          planeH,
          isCompact,
          dpr
        );
        muralRoot.add(archHandle.group);

        // 4. Museum Sanctuary Lighting Rig (locked to dawn lighting, balanced contrast)
        const hemiLight = new THREE.HemisphereLight(0x5579ba, 0x221710, 0.42);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.2);
        keyLight.position.set(2.4, 3.2, 4.8);
        scene.add(keyLight);

        const rimLight = new THREE.PointLight(0xffdb9e, 2.6, 12, 1.6);
        rimLight.color.setRGB(1.0, 0.86, 0.62);
        rimLight.position.set(0, 0.85, -1.6);
        scene.add(rimLight);

        const votiveLight = new THREE.PointLight(0xffb85c, 0, 7, 1.8);
        votiveLight.position.set(0, -0.75, 1.9);
        scene.add(votiveLight);

        // 5. Post-Processing Pipeline (RGBA HalfFloat target preserves transparent backdrop)
        const samples = renderer.capabilities.isWebGL2 ? 2 : 0;
        renderTarget = new THREE.WebGLRenderTarget(initW * dpr, initH * dpr, {
          type: THREE.HalfFloatType,
          format: THREE.RGBAFormat,
          samples,
        });

        composer = new EffectComposer(renderer, renderTarget);
        const renderPass = new RenderPass(
          scene,
          camera,
          null,
          new THREE.Color(0x000000),
          0
        );
        composer.addPass(renderPass);

        const bloomPass = new UnrealBloomPass(
          new THREE.Vector2(initW, initH),
          isCompact ? 0.13 : 0.17,
          0.38,
          0.86
        );
        composer.addPass(bloomPass);

        const outputPass = new OutputPass();
        composer.addPass(outputPass);

        // 6. ResizeObserver
        resizeObserver = new ResizeObserver((entries) => {
          if (disposed || !renderer || !composer) return;
          for (const entry of entries) {
            const w = Math.max(Math.floor(entry.contentRect.width), 1);
            const h = Math.max(Math.floor(entry.contentRect.height), 1);
            const currentDpr = Math.min(window.devicePixelRatio || 1, 2);
            camera.aspect = w / h;
            camera.position.z = computeCamDistance(w, h);
            camera.updateProjectionMatrix();
            muralRoot.position.y = isCompact ? 0.0 : w < 640 ? 0.18 : 0.14;
            renderer.setPixelRatio(currentDpr);
            renderer.setSize(w, h);
            composer.setPixelRatio(currentDpr);
            composer.setSize(w, h);
            bloomPass.setSize(w, h);
          }
        });
        resizeObserver.observe(container);

        // 7. Pointer Hover Parallax + Smooth Spring Orbit Drag
        let hovering = false;
        let dragging = false;
        let dragStartX = 0;
        let dragStartY = 0;
        let dragOriginYaw = 0;
        let dragOriginPitch = 0;
        let targetYaw = 0;
        let targetPitch = 0;
        let currentYaw = 0;
        let currentPitch = 0;

        const targetLightUV = new THREE.Vector2(
          metadata.haloCenterUV.x,
          metadata.haloCenterUV.y
        );
        const currentLightUV = targetLightUV.clone();
        const tmpLightUV = new THREE.Vector2();
        const localCamPos = new THREE.Vector3();

        const onPointerMove = (e: PointerEvent) => {
          if (!canvasEl) return;
          const rect = canvasEl.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
          const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;

          if (dragging) {
            const dx = (e.clientX - dragStartX) / Math.max(rect.width, 1);
            const dy = (e.clientY - dragStartY) / Math.max(rect.height, 1);
            targetYaw = THREE.MathUtils.clamp(
              dragOriginYaw + dx * 1.95,
              -MAX_DRAG_YAW,
              MAX_DRAG_YAW
            );
            targetPitch = THREE.MathUtils.clamp(
              dragOriginPitch + dy * 0.85,
              -MAX_DRAG_PITCH,
              MAX_DRAG_PITCH
            );
            targetLightUV.set(
              THREE.MathUtils.clamp(0.5 - targetYaw * 0.55, 0.2, 0.8),
              THREE.MathUtils.clamp(0.28 + targetPitch * 0.8, 0.14, 0.65)
            );
          } else {
            hovering = true;
            targetYaw = THREE.MathUtils.clamp(
              nx * MAX_HOVER_YAW,
              -MAX_HOVER_YAW,
              MAX_HOVER_YAW
            );
            targetPitch = THREE.MathUtils.clamp(
              ny * MAX_HOVER_PITCH,
              -MAX_HOVER_PITCH,
              MAX_HOVER_PITCH
            );
            targetLightUV.set(
              THREE.MathUtils.clamp(0.5 + nx * 0.18, 0.26, 0.74),
              THREE.MathUtils.clamp(0.28 + ny * 0.12, 0.14, 0.52)
            );
          }
        };

        const onPointerDown = (e: PointerEvent) => {
          if (!canvasEl || e.button > 0) return;
          dragging = true;
          setIsDragging(true);
          dragStartX = e.clientX;
          dragStartY = e.clientY;
          dragOriginYaw = targetYaw;
          dragOriginPitch = targetPitch;
          try {
            canvasEl.setPointerCapture(e.pointerId);
          } catch {
            // ignore synthetic event capture failures
          }
        };

        const endDrag = (e: PointerEvent) => {
          if (!dragging) return;
          dragging = false;
          setIsDragging(false);
          if (!hovering) {
            targetYaw = 0;
            targetPitch = 0;
          }
          if (canvasEl) {
            try {
              if (canvasEl.hasPointerCapture(e.pointerId)) {
                canvasEl.releasePointerCapture(e.pointerId);
              }
            } catch {
              // ignore
            }
          }
        };

        const onPointerLeave = () => {
          hovering = false;
          if (!dragging) {
            targetYaw = 0;
            targetPitch = 0;
            targetLightUV.set(
              metadata.haloCenterUV.x,
              metadata.haloCenterUV.y
            );
          }
        };

        const onContextLost = (e: Event) => {
          e.preventDefault();
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          if (!disposed) {
            setWebglFailed(true);
          }
        };

        canvasEl.addEventListener("pointermove", onPointerMove);
        canvasEl.addEventListener("pointerdown", onPointerDown);
        canvasEl.addEventListener("pointerup", endDrag);
        canvasEl.addEventListener("pointercancel", endDrag);
        canvasEl.addEventListener("pointerleave", onPointerLeave);
        canvasEl.addEventListener("webglcontextlost", onContextLost);

        // 8. Animation Loop (with viewport & tab-visibility RAF pausing)
        const clock = new THREE.Clock();
        const currentMoodMix = 1.0;
        let currentTributeMix = tributeRef.current ? 1 : 0;

        let firstFrameRendered = false;
        let isInView = true;
        let isTabVisible =
          typeof document !== "undefined" ? !document.hidden : true;

        const scheduleNextFrame = () => {
          if (!disposed && isInView && isTabVisible && rafId === 0) {
            rafId = requestAnimationFrame(animate);
          }
        };

        function animate() {
          rafId = 0;
          if (disposed || !renderer || !composer) return;

          const dt = Math.min(clock.getDelta(), 0.05);
          const elapsed = prefersReducedMotion ? 0 : clock.elapsedTime;

          const desiredTribute = tributeRef.current ? 1 : 0;
          const lerpRate = 1 - Math.exp(-5.5 * dt);

          currentTributeMix = THREE.MathUtils.lerp(
            currentTributeMix,
            desiredTribute,
            lerpRate
          );

          // Gentle damped spring return when not dragging or hovering
          const motionLerp = dragging ? 1 - Math.exp(-13 * dt) : 1 - Math.exp(-2.2 * dt);
          const idleYaw =
            !dragging && !hovering && !prefersReducedMotion
              ? Math.sin(elapsed * 0.35) * 0.028
              : 0;
          const idlePitch =
            !dragging && !hovering && !prefersReducedMotion
              ? Math.cos(elapsed * 0.28) * 0.012
              : 0;

          currentYaw = THREE.MathUtils.lerp(
            currentYaw,
            targetYaw + idleYaw,
            motionLerp
          );
          currentPitch = THREE.MathUtils.lerp(
            currentPitch,
            targetPitch + idlePitch,
            motionLerp
          );

          muralRoot.rotation.y = currentYaw;
          muralRoot.rotation.x = currentPitch;

          // Sync rear sunlight hotspot smoothly
          const idleLightX =
            !dragging && !hovering && !prefersReducedMotion
              ? Math.sin(elapsed * 0.4) * 0.04
              : 0;
          tmpLightUV.set(targetLightUV.x + idleLightX, targetLightUV.y);
          currentLightUV.lerp(tmpLightUV, 1 - Math.exp(-5.0 * dt));

          // Update camera local space vector for accurate specular/Fresnel in shaders
          localCamPos.copy(camera.position);
          muralRoot.worldToLocal(localCamPos);

          reliefUniforms.uTime.value = elapsed;
          reliefUniforms.uMoodMix.value = currentMoodMix;
          reliefUniforms.uTributeMix.value = currentTributeMix;
          reliefUniforms.uLightPosUV.value.copy(currentLightUV);
          reliefUniforms.uCameraPosLocal.value.copy(localCamPos);

          backingMat.uniforms.uMoodMix.value = currentMoodMix;
          backingMat.uniforms.uTributeMix.value = currentTributeMix;
          (backingMat.uniforms.uCameraPosLocal.value as THREE.Vector3).copy(
            localCamPos
          );

          archHandle.update({
            time: elapsed,
            moodMix: currentMoodMix,
            tributeMix: currentTributeMix,
            lightPosUV: currentLightUV,
          });

          // Calibrated exposure & lighting rig
          renderer.toneMappingExposure =
            THREE.MathUtils.lerp(0.96, 1.05, currentMoodMix) +
            currentTributeMix * 0.03;

          rimLight.position.x = (currentLightUV.x - 0.5) * planeW * 1.4;
          rimLight.position.y = (0.5 - currentLightUV.y) * planeH * 0.9;
          rimLight.color.setRGB(
            THREE.MathUtils.lerp(0.62, 1.0, currentMoodMix),
            THREE.MathUtils.lerp(0.77, 0.86, currentMoodMix),
            THREE.MathUtils.lerp(1.0, 0.62, currentMoodMix)
          );
          rimLight.intensity = 1.65 + currentMoodMix * 0.95;

          votiveLight.intensity = currentTributeMix * 1.15;
          keyLight.intensity = 1.02 + currentMoodMix * 0.18;

          composer.render();
          if (!firstFrameRendered) {
            firstFrameRendered = true;
            setReady(true);
          }
          scheduleNextFrame();
        }

        const handlePauseOrResume = () => {
          if (disposed) return;
          if (!isInView || !isTabVisible) {
            if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = 0;
            }
          } else if (firstFrameRendered && rafId === 0) {
            clock.getDelta();
            scheduleNextFrame();
          }
        };

        const onVisibilityChange = () => {
          isTabVisible = !document.hidden;
          handlePauseOrResume();
        };

        if (typeof IntersectionObserver !== "undefined") {
          intersectionObserver = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isInView = entry.isIntersecting;
              handlePauseOrResume();
            },
            { threshold: 0 }
          );
          intersectionObserver.observe(container);
        }

        if (typeof document !== "undefined") {
          document.addEventListener("visibilitychange", onVisibilityChange);
        }

        animate();

        // Store cleanup listener refs on canvasEl via closure teardown
        const removePointerListeners = () => {
          if (typeof document !== "undefined") {
            document.removeEventListener("visibilitychange", onVisibilityChange);
          }
          if (!canvasEl) return;
          canvasEl.removeEventListener("pointermove", onPointerMove);
          canvasEl.removeEventListener("pointerdown", onPointerDown);
          canvasEl.removeEventListener("pointerup", endDrag);
          canvasEl.removeEventListener("pointercancel", endDrag);
          canvasEl.removeEventListener("pointerleave", onPointerLeave);
          canvasEl.removeEventListener("webglcontextlost", onContextLost);
        };

        // Attach teardown hook
        (container as HTMLDivElement & { _cleanupListeners?: () => void })._cleanupListeners =
          removePointerListeners;
      } catch {
        if (!disposed) {
          setWebglFailed(true);
        }
      }
    };

    init();

    return () => {
      disposed = true;
      abortController.abort();
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (intersectionObserver) intersectionObserver.disconnect();

      const cWithHook = container as HTMLDivElement & {
        _cleanupListeners?: () => void;
      };
      if (cWithHook._cleanupListeners) {
        cWithHook._cleanupListeners();
        delete cWithHook._cleanupListeners;
      }

      if (scene) disposeObjectTree(scene);

      if (loadedTextures) {
        loadedTextures.master.dispose();
        loadedTextures.depth.dispose();
        loadedTextures.normal.dispose();
        loadedTextures.backlight.dispose();
        loadedTextures.metallic.dispose();
      }

      if (envMap) envMap.dispose();
      if (renderTarget) renderTarget.dispose();
      if (composer) composer.dispose();
      if (renderer) renderer.dispose();

      if (canvasEl && canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [isCompact]);

  return (
    <div
      className={`relative h-full w-full ${
        !isCompact ? "min-h-[340px]" : ""
      } select-none overflow-hidden ${className}`}
    >
      {/* Subtle Sanctuary Backlight Aura behind the transparent 3D canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(ellipse 62% 68% at 50% 38%, rgba(246, 198, 120, 0.22) 0%, rgba(30, 64, 130, 0.20) 45%, transparent 78%)",
        }}
      />

      {/* WebGL Mount Container */}
      {!webglFailed && (
        <div
          ref={containerRef}
          className={`absolute inset-0 z-10 ${
            ready ? "opacity-100" : "opacity-0"
          } ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        />
      )}

      {/* Serene Architectural Loading Veil */}
      {!ready && !webglFailed && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3">
          <div className="h-28 w-16 rounded-t-full border border-[#D9E4F5]/25 bg-[#12294D]/35 animate-pulse" />
          <span className="text-xs tracking-normal text-[#D9E4F5]/75">
            تُضاء أضلاع الزجاج...
          </span>
        </div>
      )}

      {/* Graceful Static Fallback if WebGL is unavailable */}
      {webglFailed && (
        <div className="relative z-10 flex h-full w-full items-center justify-center p-4">
          <img
            src="/exhibits/saint-ray/master.png"
            alt="القديسة راي — لوح زجاجي معشق"
            className="max-h-full max-w-full object-contain drop-shadow-[0_18px_40px_rgba(12,35,84,0.65)]"
          />
        </div>
      )}

      {/* Subtle Drag Hint (bottom-center, generous breathing room below chevron) */}
      {!isCompact && ready && !webglFailed && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3.5 sm:bottom-5 z-30 flex justify-center px-4">
          <p className="text-xs text-[#D9E4F5]/65">
            اسحب لاستكشاف عمق الزجاج
          </p>
        </div>
      )}
    </div>
  );
}

export default SaintRayMuralStage;
