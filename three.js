// three-scene.js
import * as THREE from 'https://unpkg.com/three@0.152.2/build/three.module.js';

export default function initThree(opts = {}) {
  const {
    containerId = 'bg',
    particleCount = 600,
    pixelRatioCap = 1.5,
  } = opts;

  const container = document.getElementById(containerId);
  if (!container) return null;

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smallViewport = window.innerWidth < 600;
  const effectiveParticles = smallViewport ? Math.floor(particleCount * 0.28) : particleCount;
  const particleCountAdj = reduce ? Math.floor(effectiveParticles * 0.25) : effectiveParticles;

  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !smallViewport, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioCap));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 40;

  const hemi = new THREE.HemisphereLight(0xffffff, 0x080820, 0.4);
  scene.add(hemi);

  const icoGeometry = new THREE.IcosahedronGeometry(7.6, 1);
  const icoMat = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    roughness: 0.6,
    metalness: 0.05,
    transparent: true,
    opacity: 0.98,
  });
  const ico = new THREE.Mesh(icoGeometry, icoMat);
  scene.add(ico);

  const wireMat = new THREE.MeshBasicMaterial({ color: 0xc026d3, wireframe: true, transparent: true, opacity: 0.05 });
  const wire = new THREE.Mesh(icoGeometry, wireMat);
  wire.scale.set(1.12,1.12,1.12);
  scene.add(wire);

  // particles
  const positions = new Float32Array(particleCountAdj * 3);
  for (let i = 0; i < particleCountAdj; i++) {
    const r = 50;
    positions[i*3 + 0] = (Math.random() - 0.5) * r * 1.8;
    positions[i*3 + 1] = (Math.random() - 0.5) * r * 0.9;
    positions[i*3 + 2] = (Math.random() - 0.5) * r * 0.6;
  }
  const particlesGeo = new THREE.BufferGeometry();
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const ptSize = smallViewport ? 0.18 : (reduce ? 0.35 : 0.6);
  const particlesMat = new THREE.PointsMaterial({ size: ptSize, color: 0xffffff, transparent: true, opacity: 0.55 });
  const particleSystem = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particleSystem);

  // pointer parallax
  const pointer = { x: 0, y: 0 };
  function onPointer(e) {
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? window.innerWidth / 2;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? window.innerHeight / 2;
    pointer.x = (clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (clientY / window.innerHeight - 0.5) * -2;
  }
  window.addEventListener('pointermove', onPointer, { passive: true });

  // animate
  let t = 0;
  function animate() {
    t += 0.01;
    const speed = reduce ? 0.2 : 1;
    ico.rotation.x += 0.002 * speed + pointer.y * 0.002;
    ico.rotation.y += 0.003 * speed + pointer.x * 0.002;
    wire.rotation.x = ico.rotation.x * 1.06;
    wire.rotation.y = ico.rotation.y * 1.06;

    if (!reduce) {
      const pos = particlesGeo.attributes.position.array;
      for (let i = 0; i < particleCountAdj; i++) {
        const i3 = i*3;
        pos[i3 + 1] += Math.sin(t + i * 0.01) * 0.0012;
        pos[i3 + 0] += Math.cos(t * 0.18 + i * 0.006) * 0.0007;
      }
      particlesGeo.attributes.position.needsUpdate = true;
    }

    camera.position.x += (pointer.x * 6 - camera.position.x) * 0.02;
    camera.position.y += (pointer.y * 3 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    req = requestAnimationFrame(animate);
  }
  let req = requestAnimationFrame(animate);

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize, { passive: true });

  function destroy() {
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointer);
    cancelAnimationFrame(req);
    renderer.dispose();
    try { container.removeChild(canvas); } catch (e) {}
  }

  return { destroy };
}
