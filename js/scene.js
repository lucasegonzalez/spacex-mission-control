/* ═══════════════════════════════════════════════
   scene.js — Three.js 3D Scene
   Rocket model, exhaust particles, camera, stars
   ═══════════════════════════════════════════════ */

import * as THREE from 'three';

export function createScene(container) {
  // ── Renderer ──
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  container.appendChild(renderer.domElement);

  // ── Scene ──
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070710);
  scene.fog = new THREE.Fog(0x070710, 800, 1500);

  // ── Camera ──
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 3000);
  camera.position.set(60, 20, 80);
  camera.lookAt(0, 0, 0);

  // ── Lights ──
  const ambient = new THREE.AmbientLight(0x222244, 0.5);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xffeedd, 2.0);
  dirLight.position.set(100, 150, 50);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const fillLight = new THREE.DirectionalLight(0x4488ff, 0.3);
  fillLight.position.set(-50, 30, -50);
  scene.add(fillLight);

  // ── Stars ──
  const starsGeo = new THREE.BufferGeometry();
  const starsCount = 8000;
  const starPos = new Float32Array(starsCount * 3);
  const starSizes = new Float32Array(starsCount);
  for (let i = 0; i < starsCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 500 + Math.random() * 1000;
    starPos[i*3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i*3+1] = Math.abs(r * Math.cos(phi)); // only upper hemisphere
    starPos[i*3+2] = r * Math.sin(phi) * Math.sin(theta);
    starSizes[i] = 0.5 + Math.random() * 1.5;
  }
  starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starsGeo.setAttribute('size', new THREE.BufferAttribute(starSizes, 1));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.8,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starsGeo, starMat);
  scene.add(stars);

  // ── Ground ──
  const groundGeo = new THREE.PlaneGeometry(400, 400);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0d0d18,
    roughness: 0.9,
    metalness: 0.0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.1;
  ground.receiveShadow = true;
  scene.add(ground);

  // Grid on ground
  const gridHelper = new THREE.GridHelper(200, 30, 0x1a1a3a, 0x111128);
  gridHelper.position.y = 0;
  scene.add(gridHelper);

  // ── Launch Pad ──
  const padGroup = new THREE.Group();

  // Base pad
  const padBase = new THREE.Mesh(
    new THREE.CylinderGeometry(6, 8, 2, 8),
    new THREE.MeshStandardMaterial({ color: 0x333344, roughness: 0.8, metalness: 0.3 })
  );
  padBase.position.y = 1;
  padBase.castShadow = true;
  padGroup.add(padBase);

  // Pad top
  const padTop = new THREE.Mesh(
    new THREE.CylinderGeometry(4, 5, 0.5, 8),
    new THREE.MeshStandardMaterial({ color: 0x444455, roughness: 0.6, metalness: 0.4 })
  );
  padTop.position.y = 2.25;
  padGroup.add(padTop);

  // Launch tower (simple)
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 20, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x556677, roughness: 0.7, metalness: 0.3 })
  );
  tower.position.set(6, 10, 0);
  padGroup.add(tower);

  // Tower arm
  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(5, 0.3, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x556677, roughness: 0.7, metalness: 0.3 })
  );
  arm.position.set(3.5, 14, 0);
  padGroup.add(arm);

  scene.add(padGroup);

  // ── Rocket ──
  const rocketGroup = new THREE.Group();
  rocketGroup.position.set(0, 2.5, 0);

  // Body (white cylinder)
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe8e8f0, roughness: 0.2, metalness: 0.4 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 10, 24), bodyMat);
  body.position.y = 5;
  body.castShadow = true;
  rocketGroup.add(body);

  // Nose cone
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xd0d0dd, roughness: 0.2, metalness: 0.5 });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.5, 24), noseMat);
  nose.position.y = 11.75;
  nose.castShadow = true;
  rocketGroup.add(nose);

  // Interstage (black ring)
  const interstageMat = new THREE.MeshStandardMaterial({ color: 0x1a1a22, roughness: 0.5, metalness: 0.2 });
  const interstage = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 1.2, 24), interstageMat);
  interstage.position.y = 2.6;
  rocketGroup.add(interstage);

  // Second stage (slightly different)
  const s2Mat = new THREE.MeshStandardMaterial({ color: 0xccccdd, roughness: 0.2, metalness: 0.4 });
  const s2body = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 3.5, 24), s2Mat);
  s2body.position.y = 4.35;
  rocketGroup.add(s2body);

  // Nozzle
  const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x222233, roughness: 0.6, metalness: 0.7 });
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1, 24), nozzleMat);
  nozzle.position.y = 0.3;
  rocketGroup.add(nozzle);

  // Grid fins (decorative on interstage)
  const finMat = new THREE.MeshStandardMaterial({ color: 0x222233, roughness: 0.5, metalness: 0.3 });
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.6), finMat);
    fin.position.set(Math.sin(angle) * 1.8, 3.2, Math.cos(angle) * 1.8);
    fin.rotation.y = -angle;
    rocketGroup.add(fin);
  }

  // Landing legs (folded on interstage)
  const legMat = new THREE.MeshStandardMaterial({ color: 0x222233, roughness: 0.5, metalness: 0.3 });
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 1.0), legMat);
    leg.position.set(Math.sin(angle) * 1.8, 1.5, Math.cos(angle) * 1.8);
    leg.rotation.y = -angle;
    rocketGroup.add(leg);
  }

  scene.add(rocketGroup);

  // ── Exhaust Particles ──
  const particleCount = 2000;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  const pVel = new Float32Array(particleCount);
  const pSizes = new Float32Array(particleCount);
  const pAlphas = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    resetParticle(i);
  }

  function resetParticle(i) {
    const spread = 0.3;
    pPos[i*3] = (Math.random() - 0.5) * spread;
    pPos[i*3+1] = -Math.random() * 1.5;
    pPos[i*3+2] = (Math.random() - 0.5) * spread;
    pVel[i] = 8 + Math.random() * 12;
    pSizes[i] = 0.3 + Math.random() * 1.0;
    pAlphas[i] = 0.8 + Math.random() * 0.2;
  }

  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));
  pGeo.setAttribute('alpha', new THREE.BufferAttribute(pAlphas, 1));

  const particleTexture = createGlowTexture();

  const pMat = new THREE.PointsMaterial({
    color: 0xff6600,
    size: 0.8,
    map: particleTexture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
    opacity: 0.9,
  });

  const particles = new THREE.Points(pGeo, pMat);
  particles.position.y = 0;
  rocketGroup.add(particles);

  // ── Flame glow (sprite) ──
  const glowMap = createGlowTexture();
  const glowMat = new THREE.SpriteMaterial({
    map: glowMap,
    color: 0xff4400,
    transparent: true,
    blending: THREE.AdditiveBlending,
    opacity: 0.7,
  });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.set(4, 8, 1);
  glow.position.y = -1.5;
  rocketGroup.add(glow);

  // Inner flame
  const innerGlowMat = new THREE.SpriteMaterial({
    map: glowMap,
    color: 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    opacity: 0.4,
  });
  const innerGlow = new THREE.Sprite(innerGlowMat);
  innerGlow.scale.set(1.5, 3, 1);
  innerGlow.position.y = -0.8;
  rocketGroup.add(innerGlow);

  // Store refs for animation
  rocketGroup.userData = { particles, glow, innerGlow, resetParticle, pPos, pVel, pAlphas, pSizes, particleCount };

  // ── State ──
  const state = {
    scene, camera, renderer, rocketGroup, padGroup,
    stars, ground, gridHelper,
    currentFrame: null,
    altitude: 0,
    stage: 1,
    pitch: 90,
    isLaunched: false,
    // Camera targets for smooth follow
    cameraTarget: new THREE.Vector3(0, 2.5, 0),
    cameraLookAt: new THREE.Vector3(0, 2.5, 0),
  };

  // ── Handle resize ──
  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);

  // ── Update rocket position from telemetry ──
  function update(frame) {
    if (!frame) return;
    state.currentFrame = frame;
    state.altitude = frame.altitude_km;
    state.stage = frame.stage;
    state.pitch = frame.pitch;

    // Scale: 1 km = 2 units in scene, max visible ~100 km
    const altScale = Math.min(frame.altitude_km * 2, 600);

    // Rocket position
    rocketGroup.position.y = 2.5 + altScale;
    // Small lateral drift based on pitch
    const pitchRad = (90 - frame.pitch) * Math.PI / 180;
    rocketGroup.position.x = altScale * Math.sin(pitchRad) * 0.1;

    // Rocket rotation (pitch over)
    rocketGroup.rotation.z = (90 - frame.pitch) * Math.PI / 180 * 0.3;

    // Exhaust effect based on thrust
    const thrustNorm = frame.thrust_kN / 7607;
    updateExhaust(thrustNorm, frame.stage, frame.altitude_km);

    // Camera follow
    const camDist = 60 + altScale * 0.15;
    const camHeight = 15 + altScale * 0.2;
    state.cameraTarget.set(
      rocketGroup.position.x + camDist * 0.6,
      rocketGroup.position.y + camHeight,
      camDist * 0.8
    );
    state.cameraLookAt.set(
      rocketGroup.position.x,
      rocketGroup.position.y + 3,
      0
    );

    // Stars subtle rotation
    stars.rotation.y += 0.0001;
  }

  function updateExhaust(thrust, stage, alt) {
    const pd = rocketGroup.userData;
    const isActive = thrust > 0.1;

    // Particle emission
    if (isActive) {
      for (let i = 0; i < 10; i++) {
        const idx = Math.floor(Math.random() * pd.particleCount);
        pd.resetParticle(idx);
        pd.pPos[idx*3] += (Math.random() - 0.5) * 0.5;
        pd.pVel[idx] = 8 + thrust * 15 + Math.random() * 5;
        pd.pSizes[idx] = 0.3 + thrust * 1.2;
      }
    }

    // Update all particles
    const pos = pd.pPos;
    const vel = pd.pVel;
    const alphas = pd.pAlphas;
    const sizes = pd.pSizes;
    const count = pd.particleCount;

    for (let i = 0; i < count; i++) {
      pos[i*3+1] -= vel[i] * 0.016;
      pos[i*3] *= 0.99;
      pos[i*3+2] *= 0.99;
      alphas[i] *= 0.97;
      sizes[i] *= 0.995;

      if (alphas[i] < 0.01 || pos[i*3+1] < -20) {
        pd.resetParticle(i);
        alphas[i] = 0.6 + Math.random() * 0.4;
        if (isActive) {
          pos[i*3+1] = -Math.random() * 2;
          pVel[i] = 8 + thrust * 15 + Math.random() * 5;
        }
      }
    }

    pd.particles.geometry.attributes.position.needsUpdate = true;
    pd.particles.geometry.attributes.size.needsUpdate = true;
    pd.particles.geometry.attributes.alpha.needsUpdate = true;

    // Glow sprites
    const glowScale = 4 + thrust * 8;
    pd.glow.scale.set(glowScale, glowScale * 2, 1);
    pd.glow.material.opacity = 0.3 + thrust * 0.6;
    pd.innerGlow.scale.set(glowScale * 0.4, glowScale, 1);
    pd.innerGlow.material.opacity = thrust * 0.5;

    // Color shift with altitude (blue at high alt)
    const altColor = Math.min(alt / 50, 1);
    const r = 1 - altColor * 0.5;
    const g = 0.4 - altColor * 0.2;
    const b = 0.0 + altColor * 0.8;
    pd.glow.material.color.setRGB(r, g, b);
    pd.particles.material.color.setRGB(r, g * 0.8, b);

    // Hide exhaust for stage 2 at high altitude
    const visible = isActive && alt < 200;
    pd.particles.visible = visible;
    pd.glow.visible = visible;
    pd.innerGlow.visible = visible;
  }

  // ── Reset ──
  function reset() {
    rocketGroup.position.set(0, 2.5, 0);
    rocketGroup.rotation.set(0, 0, 0);
    state.cameraTarget.set(60, 20, 80);
    state.cameraLookAt.set(0, 2.5, 0);
    state.altitude = 0;
    state.stage = 1;

    // Reset particles
    const pd = rocketGroup.userData;
    for (let i = 0; i < pd.particleCount; i++) {
      pd.resetParticle(i);
      pd.pPos[i*3+1] = -Math.random() * 2;
      pd.pAlphas[i] = 0;
    }
    pd.particles.geometry.attributes.position.needsUpdate = true;
    pd.particles.geometry.attributes.size.needsUpdate = true;
    pd.particles.geometry.attributes.alpha.needsUpdate = true;
    pd.glow.visible = true;
    pd.particles.visible = true;
    pd.innerGlow.visible = true;
    pd.glow.material.opacity = 0.1;
    pd.innerGlow.material.opacity = 0.05;
    pd.glow.scale.set(2, 4, 1);
  }

  // ── Animation loop ──
  function animate() {
    requestAnimationFrame(animate);

    // Smooth camera follow
    camera.position.lerp(state.cameraTarget, 0.03);
    state.cameraLookAt.lerp(
      new THREE.Vector3(
        rocketGroup.position.x,
        rocketGroup.position.y + 3,
        0
      ),
      0.03
    );
    camera.lookAt(state.cameraLookAt);

    renderer.render(scene, camera);
  }
  animate();

  // Initial reset
  reset();

  return { renderer, scene, camera, update, reset, resize };
}

// ── Helper: glow texture ──
function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.2, 'rgba(255,200,100,0.8)');
  gradient.addColorStop(0.5, 'rgba(255,100,0,0.3)');
  gradient.addColorStop(1, 'rgba(255,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}
