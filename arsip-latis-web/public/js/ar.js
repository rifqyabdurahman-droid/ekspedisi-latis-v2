/* =========================================================
   AR Kartu Artefak & Karakter — MindAR (image tracking) + Three.js
   Mendukung 9 target kartu (4 Arca Adhiluhung + 5 Karakter Profesi).
   Model 3D .glb dimuat secara lazy saat kartu terdeteksi agar kamera
   langsung menyala instan tanpa menunggu seluruh model terunduh.
   ========================================================= */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MindARThree } from 'mindar-image-three';
import { AR_TARGETS } from './data.js';

const TARGET_SRC = 'targets/targets.mind';
const MODEL_WIDTH = 0.85;          // lebar model relatif terhadap lebar kartu (kartu = 1 unit MindAR)
const CARD_ASPECT = 503 / 359;     // rasio tinggi/lebar kartu marker AR

/** Normalisasi bounding-box model 3D agar berdiri tegak di atas permukaan kartu. */
function fitModel(root) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.z, size.y * 0.65);
  const scale = MODEL_WIDTH / (maxDim || 1);

  const pivot = new THREE.Group();
  root.position.set(-center.x, -box.min.y, -center.z);
  pivot.add(root);
  pivot.scale.setScalar(scale);

  // Orientasi: sumbu Y model menghadap keluar (sumbu +Z) dari bidang kartu
  const stand = new THREE.Group();
  stand.rotation.x = Math.PI / 2;
  stand.add(pivot);

  return { stand, pivot, height: size.y * scale };
}

/** Membuat pedestal cincin bercahaya ringan yang langsung tampil saat kartu terkunci. */
function createAnchorShell(cfg) {
  const group = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(0.42, 0.46, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: cfg.ringColor ?? 0xefbd77,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.z = 0.005;
  group.add(ring);

  const innerGeo = new THREE.RingGeometry(0.32, 0.34, 48);
  const innerMat = new THREE.MeshBasicMaterial({
    color: cfg.ringColor ?? 0xefbd77,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide
  });
  const innerRing = new THREE.Mesh(innerGeo, innerMat);
  innerRing.position.z = 0.004;
  group.add(innerRing);

  group.userData = {
    mode: 'loading',
    ring,
    innerRing,
    pivot: null,
    mixer: null,
    modelAppear: 0
  };
  return group;
}

/** Memuat file .glb secara on-demand untuk target yang terdeteksi. */
async function hydrateAnchorModel(entry, gltfLoader, texLoader, isStopped) {
  if (entry.loadPromise) return entry.loadPromise;

  entry.loadPromise = (async () => {
    const { cfg, content } = entry;
    try {
      if (cfg.model) {
        const gltf = await gltfLoader.loadAsync(cfg.model);
        if (isStopped()) return;

        gltf.scene.traverse((child) => {
          if (child.isMesh && child.material) {
            child.castShadow = false;
            child.receiveShadow = false;
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            for (const mat of mats) {
              if ('envMapIntensity' in mat) mat.envMapIntensity = 1.15;
            }
          }
        });

        const { stand, pivot, height } = fitModel(gltf.scene);
        stand.scale.setScalar(0.0001);
        content.add(stand);

        let mixer = null;
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(gltf.scene);
          for (const clip of gltf.animations) {
            mixer.clipAction(clip).play();
          }
        }

        content.userData.mode = 'model';
        content.userData.stand = stand;
        content.userData.pivot = pivot;
        content.userData.height = height;
        content.userData.mixer = mixer;
        content.userData.modelAppear = 0;
        return;
      }
    } catch (err) {
      console.warn(`Gagal memuat model ${cfg.model}, menggunakan kartu 3D fallback:`, err);
    }

    if (isStopped()) return;
    // Fallback jika file .glb gagal dimuat: tampilkan kartu 3D melayang
    const tex = await texLoader.loadAsync(cfg.front).catch(() => null);
    if (isStopped()) return;
    if (tex) tex.colorSpace = THREE.SRGBColorSpace;
    const geo = new THREE.PlaneGeometry(0.84, 0.84 * CARD_ASPECT);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: THREE.DoubleSide,
      color: tex ? 0xffffff : 0xefbd77
    });
    const plane = new THREE.Mesh(geo, mat);
    plane.position.z = 0.14;
    content.add(plane);
    content.userData.mode = 'plane';
    content.userData.plane = plane;
  })();

  return entry.loadPromise;
}

/**
 * Memulai sesi MindAR Image Tracking untuk seluruh 9 target kartu.
 * @param {object} opts
 * @param {HTMLElement} opts.container
 * @param {(slug: string) => void} opts.onFound
 * @param {() => void} opts.onLost
 */
export async function startAR({ container, onFound, onLost }) {
  const mindar = new MindARThree({
    container,
    imageTargetSrc: TARGET_SRC,
    uiLoading: 'no',
    uiScanning: 'no',
    uiError: 'no',
    filterMinCF: 0.0001,
    filterBeta: 0.001
  });

  const { renderer, scene, camera } = mindar;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // Pencahayaan museum 3-titik agar detail arca batu & karakter tampak tajam
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x163d39, 1.45));

  const keyLight = new THREE.DirectionalLight(0xfff7e8, 1.9);
  keyLight.position.set(1.2, 1.4, 2.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xefbd77, 0.9);
  rimLight.position.set(-1.5, -0.8, 1.0);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xd9f5ec, 0.55);
  fillLight.position.set(0, -1.6, 1.5);
  scene.add(fillLight);

  const gltfLoader = new GLTFLoader();
  const texLoader = new THREE.TextureLoader();

  const anchors = [];
  let tracked = null;
  let stopped = false;
  let userSpinOffset = 0;

  // Sentuh/geser layar kamera untuk memutar manual model 3D
  let dragging = false;
  let lastX = 0;
  const onPointerDown = (e) => { dragging = true; lastX = e.clientX; };
  const onPointerMove = (e) => {
    if (!dragging) return;
    userSpinOffset += (e.clientX - lastX) * 0.012;
    lastX = e.clientX;
  };
  const onPointerUp = () => { dragging = false; };
  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  for (const cfg of AR_TARGETS) {
    const anchor = mindar.addAnchor(cfg.index);
    const content = createAnchorShell(cfg);
    content.scale.setScalar(0.0001);
    anchor.group.add(content);

    const entry = { cfg, content, appear: 0, visible: false, loadPromise: null };
    anchor.onTargetFound = () => {
      entry.visible = true;
      tracked = cfg.slug;
      onFound?.(cfg.slug);
      hydrateAnchorModel(entry, gltfLoader, texLoader, () => stopped);
    };
    anchor.onTargetLost = () => {
      entry.visible = false;
      if (tracked === cfg.slug) {
        tracked = null;
        onLost?.();
      }
    };
    anchors.push(entry);
  }

  await mindar.start();

  // Pastikan elemen <video> kamera tidak tertutup background (MindAR default z-index: -2)
  if (mindar.video) {
    mindar.video.setAttribute('playsinline', '');
    mindar.video.setAttribute('webkit-playsinline', '');
    mindar.video.muted = true;
    mindar.video.style.zIndex = '0';
    if (mindar.video.paused) {
      await mindar.video.play().catch(() => {});
    }
  }
  renderer.domElement.style.zIndex = '1';
  if (mindar.cssRenderer?.domElement) {
    mindar.cssRenderer.domElement.style.zIndex = '2';
    mindar.cssRenderer.domElement.style.pointerEvents = 'none';
  }
  window.dispatchEvent(new Event('resize'));

  const t0 = performance.now();
  let last = t0;

  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const t = (now - t0) / 1000;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    for (const e of anchors) {
      e.appear += ((e.visible ? 1 : 0) - e.appear) * Math.min(1, dt * 8.5);
      const s = Math.max(0.0001, e.appear);
      e.content.scale.setScalar(s);

      const d = e.content.userData;
      if (d.ring) d.ring.rotation.z = -t * 0.4;
      if (d.innerRing) {
        const pulse = 1 + Math.sin(t * 3.2) * 0.06;
        d.innerRing.scale.setScalar(pulse);
      }

      if (d.mode === 'model' && d.stand && d.pivot) {
        d.modelAppear += (1 - d.modelAppear) * Math.min(1, dt * 7.5);
        d.stand.scale.setScalar(Math.max(0.0001, d.modelAppear));
        d.pivot.rotation.y = t * 0.65 + userSpinOffset;
        e.content.position.z = Math.sin(t * 2.1) * 0.012;
        if (d.mixer) d.mixer.update(dt);
      } else if (d.mode === 'plane' && d.plane) {
        d.plane.position.z = 0.14 + Math.sin(t * 2) * 0.02;
        d.plane.rotation.y = Math.sin(t * 1.2) * 0.12 + userSpinOffset * 0.5;
      }
    }

    renderer.render(scene, camera);
  });

  return {
    get tracked() { return tracked; },
    stop() {
      if (stopped) return;
      stopped = true;
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.setAnimationLoop(null);
      const stream = mindar.video?.srcObject;
      try { mindar.stop(); } catch (_) {}
      if (stream && typeof stream.getTracks === 'function') {
        stream.getTracks().forEach(track => track.stop());
      }
      renderer.dispose?.();
      container.replaceChildren();
    }
  };
}
