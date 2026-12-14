'use client';

// Tondeuse 3D interactive (Three.js) : rotation au doigt / à la souris, zoom, fond transparent.
// - Par défaut : une tondeuse stylisée dessinée en code (chrome + anthracite).
// - Si le fichier public/models/tondeuse.glb existe, il est chargé automatiquement à la place.

import { useEffect, useRef, useState } from 'react';
import { MODEL_URL } from '@/site.config';

export default function Clipper3D() {
  const mountRef = useRef(null);
  const apiRef = useRef({ zoom: () => {}, reset: () => {} });
  const [status, setStatus] = useState('loading'); // loading | ready | error

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      try {
        const THREE = await import('three');
        const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
        const { RoundedBoxGeometry } = await import('three/examples/jsm/geometries/RoundedBoxGeometry.js');
        const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
        if (disposed) return;

        // ---------- Scène, caméra, rendu (fond transparent) ----------
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        mount.appendChild(renderer.domElement);
        const canvas = renderer.domElement;
        canvas.style.touchAction = 'none';
        canvas.setAttribute('aria-label', 'Tondeuse de barbier en 3D, faites-la tourner avec le doigt ou la souris');

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTexture; // c'est lui qui donne les reflets chromés

        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        const HOME = new THREE.Vector3(2.2, 0.6, 9);
        camera.position.copy(HOME);

        const key = new THREE.DirectionalLight(0xffffff, 2.2);
        key.position.set(4, 6, 5);
        const rim = new THREE.DirectionalLight(0xbcd0ff, 2.0);
        rim.position.set(-5, 3, -4);
        scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.15));

        // ---------- Matières ----------
        const chrome = new THREE.MeshStandardMaterial({ color: 0xe3e7ec, metalness: 1, roughness: 0.12 });
        const bright = new THREE.MeshStandardMaterial({ color: 0xf5f7fa, metalness: 1, roughness: 0.07 });
        const anthracite = new THREE.MeshStandardMaterial({ color: 0x1b1c20, metalness: 0.9, roughness: 0.3 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, metalness: 0.5, roughness: 0.5 });
        const led = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.6 });

        // ---------- Tondeuse dessinée en code ----------
        const pivot = new THREE.Group(); // sert à l'incliner et à la centrer
        const clipper = new THREE.Group();
        pivot.add(clipper);
        scene.add(pivot);

        const add = (geo, mat, x = 0, y = 0, z = 0, parent = clipper) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          parent.add(m);
          return m;
        };
        const ring = (radius, tube, y, mat, sz = 0.72) => {
          const wrap = new THREE.Group();
          wrap.scale.set(1, 1, sz);
          wrap.position.y = y;
          const r = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, 64), mat);
          r.rotation.x = Math.PI / 2;
          wrap.add(r);
          clipper.add(wrap);
        };

        // Corps
        const body = add(new THREE.CapsuleGeometry(0.62, 3.0, 16, 48), anthracite);
        body.scale.z = 0.72;
        // Plaque chromée avant avec le logo gravé
        add(new RoundedBoxGeometry(0.62, 2.3, 0.06, 4, 0.03), chrome, 0, 0.15, 0.452);
        // Bagues et stries de la poignée
        ring(0.632, 0.035, 1.55, chrome);
        ring(0.632, 0.03, -1.55, chrome);
        for (let i = 0; i < 6; i++) ring(0.626, 0.016, -1.0 - i * 0.13, dark);
        // Bouton de marche + voyant
        add(new THREE.TorusGeometry(0.16, 0.022, 16, 40), chrome, 0, -0.98, 0.45);
        const btn = add(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 32), dark, 0, -0.98, 0.45);
        btn.rotation.x = Math.PI / 2;
        add(new THREE.SphereGeometry(0.03, 16, 16), led, 0, -0.98, 0.49);

        // Tête
        add(new RoundedBoxGeometry(1.5, 0.6, 0.92, 6, 0.14), anthracite, 0, 2.22, 0);
        add(new RoundedBoxGeometry(1.56, 0.1, 0.96, 4, 0.04), chrome, 0, 1.93, 0);
        const lever = add(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 20), chrome, 0.8, 2.22, 0);
        lever.rotation.z = Math.PI / 2;
        add(new THREE.SphereGeometry(0.09, 20, 20), bright, 0.93, 2.22, 0);

        // Lame (peigne fixe + lame mobile)
        const blade = new THREE.Group();
        blade.position.set(0, 2.45, 0.2);
        blade.rotation.x = 0.16;
        clipper.add(blade);
        add(new RoundedBoxGeometry(1.5, 0.66, 0.08, 3, 0.02), chrome, 0, 0.33, 0, blade);
        const N = 31;
        const span = 1.44;
        const toothGeo = new THREE.BoxGeometry(0.032, 0.17, 0.075);
        for (let i = 0; i < N; i++) {
          add(toothGeo, chrome, -span / 2 + (i * span) / (N - 1), 0.74, 0, blade);
        }
        add(new RoundedBoxGeometry(1.42, 0.3, 0.05, 3, 0.012), bright, 0, 0.5, 0.07, blade);
        const cutGeo = new THREE.BoxGeometry(0.03, 0.15, 0.05);
        for (let i = 0; i < N - 1; i++) {
          add(cutGeo, bright, -span / 2 + ((i + 0.5) * span) / (N - 1), 0.72, 0.07, blade);
        }
        for (const sx of [-0.45, 0.45]) {
          const screw = add(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 16), dark, sx, 0.2, 0.05, blade);
          screw.rotation.x = Math.PI / 2;
        }

        // Logo gravé sur la plaque (texture dessinée sur un canvas)
        const cv = document.createElement('canvas');
        cv.width = 256;
        cv.height = 1024;
        const g = cv.getContext('2d');
        g.fillStyle = '#17181c';
        // couronne
        g.beginPath();
        g.moveTo(78, 118); g.lineTo(88, 58); g.lineTo(112, 88); g.lineTo(128, 40);
        g.lineTo(144, 88); g.lineTo(168, 58); g.lineTo(178, 118); g.closePath();
        g.fill();
        g.fillRect(76, 124, 104, 12);
        // texte vertical, lettre par lettre
        g.save();
        g.translate(128, 590);
        g.rotate(-Math.PI / 2);
        g.font = 'bold 74px Georgia, "Times New Roman", serif';
        g.textBaseline = 'middle';
        const word = 'HICHAM BARBER';
        const gap = 16;
        const widths = [...word].map((c) => g.measureText(c).width);
        const total = widths.reduce((a, b) => a + b, 0) + gap * (word.length - 1);
        let x = -total / 2;
        [...word].forEach((c, i) => {
          g.fillText(c, x, 0);
          x += widths[i] + gap;
        });
        g.restore();
        const logoTex = new THREE.CanvasTexture(cv);
        logoTex.colorSpace = THREE.SRGBColorSpace;
        logoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const logoMat = new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, metalness: 0.2, roughness: 0.4 });
        add(new THREE.PlaneGeometry(0.5, 2.0), logoMat, 0, 0.15, 0.4835);

        pivot.rotation.z = -0.32;
        pivot.position.y = -0.55;

        // ---------- Modèle GLB fourni (facultatif) ----------
        try {
          const head = await fetch(MODEL_URL, { method: 'HEAD' });
          const type = head.headers.get('content-type') || '';
          if (head.ok && !type.includes('text/html') && !disposed) {
            const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
            const gltf = await new GLTFLoader().loadAsync(MODEL_URL);
            if (!disposed) {
              const model = gltf.scene;
              const box = new THREE.Box3().setFromObject(model);
              const size = box.getSize(new THREE.Vector3());
              const center = box.getCenter(new THREE.Vector3());
              const scale = 4.8 / Math.max(size.x, size.y, size.z);
              model.scale.setScalar(scale);
              model.position.sub(center.multiplyScalar(scale));
              pivot.remove(clipper);
              pivot.rotation.z = 0;
              pivot.position.y = 0;
              pivot.add(model);
            }
          }
        } catch {
          /* pas de fichier GLB : on garde la tondeuse stylisée */
        }

        // ---------- Contrôles : rotation, zoom ----------
        const controls = new OrbitControls(camera, canvas);
        controls.enablePan = false;
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.rotateSpeed = 0.9;
        controls.zoomSpeed = 0.8;
        controls.minDistance = 4.5;
        controls.maxDistance = 15;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.4;

        let idleTimer;
        controls.addEventListener('start', () => {
          controls.autoRotate = false;
          clearTimeout(idleTimer);
        });
        controls.addEventListener('end', () => {
          idleTimer = setTimeout(() => (controls.autoRotate = true), 3500);
        });

        // La molette ne bloque pas la page quand le zoom est au maximum
        const onWheel = (e) => {
          const d = controls.getDistance();
          if ((e.deltaY > 0 && d >= controls.maxDistance - 0.02) || (e.deltaY < 0 && d <= controls.minDistance + 0.02)) {
            e.stopImmediatePropagation();
          }
        };
        canvas.addEventListener('wheel', onWheel, { capture: true, passive: true });

        apiRef.current = {
          zoom: (factor) => {
            const dir = camera.position.clone().sub(controls.target);
            const dist = Math.min(controls.maxDistance, Math.max(controls.minDistance, dir.length() * factor));
            camera.position.copy(controls.target).add(dir.setLength(dist));
          },
          reset: () => camera.position.copy(HOME),
        };

        // ---------- Taille et affichage ----------
        const resize = () => {
          const w = mount.clientWidth || 1;
          const h = mount.clientHeight || 1;
          renderer.setSize(w, h, false);
          canvas.style.width = '100%';
          canvas.style.height = '100%';
          camera.aspect = w / h;
          camera.fov = w / h < 0.9 ? 46 : 38;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(mount);

        // On ne dessine que lorsque la tondeuse est visible à l'écran (économie de batterie)
        const clock = new THREE.Clock();
        const frame = () => {
          const t = clock.getElapsedTime();
          clipper.position.y = Math.sin(t * 1.1) * 0.06;
          controls.update();
          renderer.render(scene, camera);
        };
        const io = new IntersectionObserver(([entry]) => {
          renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
        });
        io.observe(mount);

        setStatus('ready');

        cleanup = () => {
          clearTimeout(idleTimer);
          io.disconnect();
          ro.disconnect();
          canvas.removeEventListener('wheel', onWheel, { capture: true });
          renderer.setAnimationLoop(null);
          controls.dispose();
          scene.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
          });
          logoTex.dispose();
          envTexture.dispose();
          pmrem.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          canvas.remove();
        };
      } catch (e) {
        console.error(e);
        if (!disposed) setStatus('error');
      }
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div className="clipper">
      <div ref={mountRef} className="clipper-canvas" />
      {status === 'loading' && <div className="clipper-msg">Chargement de la tondeuse…</div>}
      {status === 'error' && (
        <div className="clipper-msg">
          La 3D n’est pas disponible sur cet appareil. Le reste du site fonctionne normalement.
        </div>
      )}
      {status === 'ready' && (
        <>
          <div className="clipper-tools">
            <button type="button" aria-label="Zoomer" onClick={() => apiRef.current.zoom(0.8)}>+</button>
            <button type="button" aria-label="Dézoomer" onClick={() => apiRef.current.zoom(1.25)}>−</button>
            <button type="button" aria-label="Revenir à la vue de départ" onClick={() => apiRef.current.reset()}>⟲</button>
          </div>
          <p className="clipper-hint">Glissez pour tourner · pincez pour zoomer</p>
        </>
      )}
    </div>
  );
}
