import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function crownRadius(z: number): number {
  const pz = [0.73, 0.82, 0.96, 1.15, 1.37, 1.48, 1.60, 1.72, 1.80, 1.84];
  const pr = [0.545, 0.585, 0.59, 0.59, 0.585, 0.56, 0.49, 0.36, 0.19, 0.015];
  const zc = Math.max(pz[0], Math.min(pz[pz.length - 1], z));
  let i = 0;
  for (let k = 0; k < pz.length - 1; k++) { if (zc >= pz[k]) i = k; }
  const t = (zc - pz[i]) / (pz[i + 1] - pz[i]);
  return pr[i] + (pr[i + 1] - pr[i]) * t;
}

function buildCrownGeometry(): THREE.BufferGeometry {
  const N = 96, M = 60, zMin = 0.73, zMax = 1.84;
  const positions: number[] = [], normals: number[] = [], uvs: number[] = [], indices: number[] = [];
  for (let i = 0; i <= N; i++) {
    const th = (2 * Math.PI * i) / N;
    for (let j = 0; j <= M; j++) {
      const z = zMin + (zMax - zMin) * (j / M);
      const r = crownRadius(z);
      positions.push(r * Math.cos(th), r * Math.sin(th), z);
      const dr = (crownRadius(Math.min(z + 0.001, zMax)) - crownRadius(Math.max(z - 0.001, zMin))) / 0.002;
      const nLen = Math.sqrt(1 + dr * dr);
      normals.push(Math.cos(th) / nLen, Math.sin(th) / nLen, -dr / nLen);
      uvs.push(i / N, j / M);
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j, b = (i + 1) * (M + 1) + j;
      indices.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function buildBrimGeometry(): THREE.BufferGeometry {
  const N = 192, R = 48, rInner = 0.515, rOuter = 1.34, thick = 0.034;
  const topV: number[] = [], botV: number[] = [], topN: number[] = [], botN: number[] = [];
  const topUV: number[] = [], botUV: number[] = [], indices: number[] = [];
  for (let i = 0; i <= N; i++) {
    const th = (2 * Math.PI * i) / N;
    const front = Math.max(0, Math.sin(th)), back = Math.max(0, -Math.sin(th));
    for (let j = 0; j <= R; j++) {
      const t = j / R, r = rInner + (rOuter - rInner) * t;
      const wave = 0.012 * Math.sin(7 * th + 0.5) + 0.008 * Math.sin(11 * th);
      const z = 0.775 - 0.12 * t - 0.055 * front * Math.pow(t, 1.6) + 0.012 * back * Math.pow(t, 1.6) + wave * t * t;
      topV.push(r * Math.cos(th), r * Math.sin(th), z);
      topN.push(0, 0, 1); topUV.push(i / N, t);
      botV.push(r * Math.cos(th), r * Math.sin(th), z - thick);
      botN.push(0, 0, -1); botUV.push(i / N, t);
    }
  }
  const stride = R + 1, off = (N + 1) * stride;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < R; j++) {
      const a = i * stride + j, b = (i + 1) * stride + j;
      indices.push(a, b + 1, b, a, a + 1, b + 1);
      indices.push(off + a, off + b, off + b + 1, off + a, off + b + 1, off + a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...topV, ...botV], 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute([...topN, ...botN], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([...topUV, ...botUV], 2));
  geo.setIndex(indices);
  return geo;
}

function buildCrochetTexture(): THREE.Texture {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#b69576';
  ctx.fillRect(0, 0, size, size);
  const row = 20, step = 16;
  for (let y = -row; y < size + row; y += row) {
    const offset = Math.floor(y / row) % 2 === 0 ? 0 : step / 2;
    for (let x = -step; x < size + step; x += step) {
      const xx = x + offset;
      ctx.beginPath();
      ctx.moveTo(xx - step / 2, y - 5);
      ctx.bezierCurveTo(xx - 2, y + 3, xx + 2, y + 3, xx + step / 2, y - 5);
      ctx.strokeStyle = 'rgba(90,65,42,0.45)'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(xx - step / 2, y - 5);
      ctx.bezierCurveTo(xx - 2, y + 3, xx + 2, y + 3, xx + step / 2, y - 5);
      ctx.strokeStyle = '#dab990'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

function addFlower(scene: THREE.Scene, cx: number, cy: number, cz: number, color: number, petals = 6) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < petals; i++) {
    const ang = (i / petals) * Math.PI * 2;
    const geo = new THREE.SphereGeometry(0.055, 8, 6);
    geo.scale(1, 0.45, 0.2);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(cx + Math.cos(ang) * 0.065, cy + Math.sin(ang) * 0.065, cz);
    m.rotation.z = ang;
    scene.add(m);
  }
  const cg = new THREE.SphereGeometry(0.035, 8, 8);
  const cm = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0xf5c842, roughness: 0.6 }));
  cm.position.set(cx, cy, cz + 0.01);
  scene.add(cm);
}

export default function CrochetHat3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId: number;
    let controls: OrbitControls | null = null;

    function init(W: number, H: number) {
      if (renderer) return;
      if (W < 10 || H < 10 || !el) return;
      const container: HTMLDivElement = el;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(W, H);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.setClearColor(0xf5f0e8, 1);
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf5f0e8);

      const camera = new THREE.PerspectiveCamera(45, W / H, 0.01, 20);
      camera.position.set(1.8, -2.0, 1.5);
      camera.up.set(0, 0, 1);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 1.4;
      controls.minDistance = 1.5;
      controls.maxDistance = 5;
      controls.target.set(0, 0, 1.1);
      controls.update();

      scene.add(new THREE.AmbientLight(0xfff4e0, 1.5));
      const sun = new THREE.DirectionalLight(0xfffadc, 2.5);
      sun.position.set(2, -2, 4); sun.castShadow = true; scene.add(sun);
      const fill = new THREE.DirectionalLight(0xddeeff, 0.8);
      fill.position.set(-3, 1, 1); scene.add(fill);
      scene.add(new THREE.DirectionalLight(0xffffff, 0.4)).position.set(0, 3, -2);

      const tex = buildCrochetTexture();
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide });

      const crown = new THREE.Mesh(buildCrownGeometry(), mat);
      crown.castShadow = true; scene.add(crown);

      const brim = new THREE.Mesh(buildBrimGeometry(), mat);
      brim.castShadow = true; brim.receiveShadow = true; scene.add(brim);

      const rMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.75 });
      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.545, 0.022, 10, 96), rMat);
      ribbon.position.set(0, 0, 0.775); ribbon.rotation.x = Math.PI / 2; scene.add(ribbon);

      addFlower(scene, 0.44, 0.0, 0.779, 0xe74c8b);
      addFlower(scene, -0.44, 0.0, 0.779, 0xf39c12);
      addFlower(scene, 0.22, 0.38, 0.779, 0x9b59b6, 5);

      const lMat = new THREE.MeshStandardMaterial({ color: 0x27ae60, roughness: 0.9, side: THREE.DoubleSide });
      for (const ang of [0.3, Math.PI - 0.3, Math.PI + 0.6]) {
        const lg = new THREE.SphereGeometry(0.07, 6, 4); lg.scale(1, 0.35, 0.12);
        const lm = new THREE.Mesh(lg, lMat);
        lm.position.set(Math.cos(ang) * 0.49, Math.sin(ang) * 0.49, 0.783);
        lm.rotation.z = ang; scene.add(lm);
      }

      function animate() {
        frameId = requestAnimationFrame(animate);
        controls?.update();
        renderer?.render(scene, camera);
      }
      animate();

      const ro = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        if (width < 1 || height < 1) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer?.setSize(width, height);
      });
      ro.observe(container);
    }

    // Use ResizeObserver to detect when the element has real dimensions
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 10 && height > 10) init(width, height);
    });
    observer.observe(el as Element);


    // Also try immediately in case dimensions are already available
    const { width, height } = el.getBoundingClientRect();
    if (width > 10 && height > 10) init(width, height);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
      controls?.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === el) el?.removeChild(renderer.domElement);
        renderer = null;
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute bottom-4 left-0 right-0 flex justify-center">
        <span className="rounded-full bg-white/75 px-3 py-1 text-xs font-medium text-ink-700 backdrop-blur-sm">
          Arrastra para rotar · Rueda para acercar
        </span>
      </div>
    </div>
  );
}
