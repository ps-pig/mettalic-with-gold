/* ============================================================
   ELITE OFFICE SERVICES — MAIN.JS v4
   Black + Metallic Gold 3D Prism + Parallax + Interactivity
   ============================================================ */
'use strict';

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }
function easeOut3(t) { return 1 - Math.pow(1 - t, 3); }

/* ============================================================
   LOADER — Assembling Metallic Gold Triangle
   ============================================================ */
(function initLoader() {
  const canvas = document.getElementById('loaderCanvas');
  const loaderEl = document.getElementById('loader');
  if (!canvas || !window.THREE) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(180, 180);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 5);

  const gold = new THREE.Color(0xD4AF37);
  const verts = [
    new THREE.Vector3(0, 1.4, 0),
    new THREE.Vector3(-1.2, -0.7, 0),
    new THREE.Vector3(1.2, -0.7, 0)
  ];

  const outerGeo = new THREE.BufferGeometry().setFromPoints([verts[0],verts[1],verts[1],verts[2],verts[2],verts[0]]);
  const outerMat = new THREE.LineBasicMaterial({ color: gold });
  const outerLine = new THREE.LineSegments(outerGeo, outerMat);
  scene.add(outerLine);

  const iv = verts.map(v => v.clone().multiplyScalar(0.6));
  const innerGeo = new THREE.BufferGeometry().setFromPoints([iv[0],iv[1],iv[1],iv[2],iv[2],iv[0]]);
  const innerMat = new THREE.LineBasicMaterial({ color: gold, transparent: true, opacity: 0.3 });
  scene.add(new THREE.LineSegments(innerGeo, innerMat));

  const N = 72;
  const pPositions = new Float32Array(N * 3);
  const pTargets = [];
  const pOrigins = [];

  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2.5 + Math.random() * 1.5;
    pOrigins.push(new THREE.Vector3(Math.cos(a)*r, Math.sin(a)*r, (Math.random()-0.5)*0.5));
    const edge = i % 3;
    const t = (i/3) / (N/3);
    const vA = verts[edge], vB = verts[(edge+1)%3];
    pTargets.push(new THREE.Vector3(lerp(vA.x,vB.x,t), lerp(vA.y,vB.y,t), 0));
    pPositions[i*3] = pOrigins[i].x;
    pPositions[i*3+1] = pOrigins[i].y;
    pPositions[i*3+2] = pOrigins[i].z;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions.slice(), 3));
  const pMat = new THREE.PointsMaterial({ color: gold, size: 0.07, transparent: true, opacity: 0.9 });
  const pts = new THREE.Points(pGeo, pMat);
  scene.add(pts);

  let phase = 0, phaseTimer = 0, prog = 0;
  let done = false;
  const clock = new THREE.Clock();
  document.body.style.overflow = 'hidden';

  (function anim() {
    if (done) return;
    const dt = clamp(clock.getDelta(), 0, 0.05);
    phaseTimer += dt;
    outerLine.rotation.z += 0.01;

    if (phase === 0) {
      prog = clamp(phaseTimer / 2.2, 0, 1);
      const pa = pGeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        const e = easeOut3(prog);
        pa[i*3]   = lerp(pOrigins[i].x, pTargets[i].x, e);
        pa[i*3+1] = lerp(pOrigins[i].y, pTargets[i].y, e);
        pa[i*3+2] = lerp(pOrigins[i].z, pTargets[i].z, e);
      }
      pGeo.attributes.position.needsUpdate = true;
      if (phaseTimer >= 2.2) { phase = 1; phaseTimer = 0; }
    } else if (phase === 1) {
      const s = 0.95 + Math.sin(phaseTimer * 5) * 0.05;
      outerLine.scale.set(s, s, 1);
      if (phaseTimer >= 0.7) { phase = 2; phaseTimer = 0; }
    } else if (phase === 2) {
      prog = 1 - clamp(phaseTimer / 1.5, 0, 1);
      const pa = pGeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        const e = easeOut3(prog);
        pa[i*3]   = lerp(pOrigins[i].x, pTargets[i].x, e);
        pa[i*3+1] = lerp(pOrigins[i].y, pTargets[i].y, e);
        pa[i*3+2] = lerp(pOrigins[i].z, pTargets[i].z, e);
      }
      pGeo.attributes.position.needsUpdate = true;
      if (phaseTimer >= 1.5) { done = true; loaderEl.classList.add('hidden'); document.body.style.overflow = ''; return; }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(anim);
  })();
})();


/* ============================================================
   HERO BACKGROUND — Subtle ambient gold triangles on black
   ============================================================ */
(function initHeroBg() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || !window.THREE) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.set(0, 0, 30);

  const tris = [];
  for (let i = 0; i < 8; i++) {
    const s = 3 + Math.random() * 5;
    const pts = [new THREE.Vector3(0,s,0), new THREE.Vector3(-s*.87,-s*.5,0), new THREE.Vector3(s*.87,-s*.5,0), new THREE.Vector3(0,s,0)];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: 0xD4AF37, transparent: true, opacity: 0.025 + Math.random()*0.04 });
    const line = new THREE.Line(geo, mat);
    line.position.set((Math.random()-.5)*60,(Math.random()-.5)*40,-8-Math.random()*12);
    line.rotation.z = Math.random()*Math.PI;
    scene.add(line);
    tris.push({ mesh: line, vx:(Math.random()-.5)*.004, vy:(Math.random()-.5)*.003, vr:(Math.random()-.5)*.002 });
  }

  function resize() {
    const w = canvas.parentElement.offsetWidth, h = canvas.parentElement.offsetHeight;
    renderer.setSize(w, h); camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', resize);

  (function anim() {
    requestAnimationFrame(anim);
    tris.forEach(({mesh,vx,vy,vr}) => {
      mesh.position.x += vx; mesh.position.y += vy; mesh.rotation.z += vr;
      if (mesh.position.x > 35) mesh.position.x = -35;
      if (mesh.position.x < -35) mesh.position.x = 35;
      if (mesh.position.y > 25) mesh.position.y = -25;
      if (mesh.position.y < -25) mesh.position.y = 25;
    });
    renderer.render(scene, camera);
  })();
})();


/* ============================================================
   HERO RIGHT — METALLIC GOLD & BLACK 3D TRIANGULAR PRISM
   ============================================================ */
(function initHeroTriangle() {
  const canvas = document.getElementById('heroTriangleCanvas');
  if (!canvas || !window.THREE) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(0, 0.5, 10);

  /* Lighting — warm gold key + cool rim for metallic contrast */
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));
  const keyLight = new THREE.DirectionalLight(0xfff0d0, 2.6);
  keyLight.position.set(5, 8, 8); keyLight.castShadow = true; scene.add(keyLight);
  const fillLight = new THREE.PointLight(0xD4AF37, 2.2, 25);
  fillLight.position.set(-5, 2, 6); scene.add(fillLight);
  const rimLight = new THREE.PointLight(0xFFFFFF, 0.8, 20);
  rimLight.position.set(0, -6, -4); scene.add(rimLight);
  const topLight = new THREE.SpotLight(0xfff5e0, 3.2);
  topLight.position.set(0, 12, 6); topLight.angle = 0.35; topLight.penumbra = 0.5;
  topLight.castShadow = true; scene.add(topLight);

  /* Face texture generator — Black + Metallic Gold */
  const FACE_DATA = [
    {
      label: 'BEVERAGES', subtitle: 'Coffee · Tea · Juice',
      icon: (ctx, cx, cy, s) => {
        ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = s*0.05;
        ctx.beginPath(); ctx.moveTo(cx-s*.35, cy-s*.2); ctx.lineTo(cx-s*.35, cy+s*.35);
        ctx.lineTo(cx+s*.35, cy+s*.35); ctx.lineTo(cx+s*.35, cy-s*.2); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx+s*.35, cy+s*.075, s*.135, -Math.PI/2, Math.PI/2); ctx.stroke();
        ctx.lineWidth = s*0.03;
        [-s*.15, 0, s*.15].forEach((dx) => {
          ctx.beginPath();
          ctx.moveTo(cx+dx, cy-s*.25);
          ctx.bezierCurveTo(cx+dx-s*.05,cy-s*.38, cx+dx+s*.05,cy-s*.48, cx+dx,cy-s*.6);
          ctx.stroke();
        });
      }
    },
    {
      label: 'SNACKS', subtitle: 'Nuts · Biscuits · Bars',
      icon: (ctx, cx, cy, s) => {
        ctx.fillStyle = '#D4AF37';
        const grid = [[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]];
        grid.forEach(([gx, gy], i) => {
          const r = s * 0.09;
          const bx = cx + gx * s * 0.22;
          const by = cy + gy * s * 0.22;
          ctx.globalAlpha = 0.5 + (i%3)*0.2;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(bx-r,by-r,r*2,r*2,r*0.3) : ctx.rect(bx-r,by-r,r*2,r*2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }
    },
    {
      label: 'TECHNOLOGY', subtitle: 'Laptops · Devices · IT',
      icon: (ctx, cx, cy, s) => {
        ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = s*0.045;
        const sw = s*.65, sh = s*.42;
        ctx.strokeRect(cx-sw/2, cy-sh-s*.08, sw, sh);
        ctx.beginPath(); ctx.moveTo(cx-sw*.7, cy+s*.1); ctx.lineTo(cx+sw*.7, cy+s*.1);
        ctx.lineTo(cx+sw*.5, cy-s*.08); ctx.lineTo(cx-sw*.5, cy-s*.08); ctx.closePath(); ctx.stroke();
        ctx.lineWidth = s*0.02; ctx.globalAlpha = 0.4;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(cx-sw*.38, cy-sh+s*.04+i*s*.1);
          ctx.lineTo(cx+sw*(i===2?.1:.38), cy-sh+s*.04+i*s*.1);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    },
    {
      label: 'ELITE SERVICES', subtitle: 'Quality · Precision · Trust',
      icon: (ctx, cx, cy, s) => {
        ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = s*0.055;
        ctx.beginPath();
        ctx.moveTo(cx, cy-s*.45);
        ctx.lineTo(cx-s*.4, cy+s*.22);
        ctx.lineTo(cx+s*.4, cy+s*.22);
        ctx.closePath(); ctx.stroke();
        ctx.lineWidth = s*0.025; ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(cx, cy-s*.22);
        ctx.lineTo(cx-s*.19, cy+s*.1);
        ctx.lineTo(cx+s*.19, cy+s*.1);
        ctx.closePath(); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  ];

  function makeFaceTexture(data) {
    const SIZE = 512;
    const c = document.createElement('canvas');
    c.width = c.height = SIZE;
    const ctx = c.getContext('2d');

    const grad = ctx.createRadialGradient(SIZE*0.5, SIZE*0.35, SIZE*0.05, SIZE*0.5, SIZE*0.5, SIZE*0.75);
    grad.addColorStop(0, '#1A1A1A');
    grad.addColorStop(0.6, '#0A0A0A');
    grad.addColorStop(1, '#000000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, SIZE, SIZE);

    ctx.strokeStyle = '#D4AF37';
    ctx.globalAlpha = 0.04;
    ctx.lineWidth = 1;
    for (let i = 0; i < SIZE; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(SIZE, i); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = '#D4AF37';
    ctx.globalAlpha = 0.07;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(SIZE/2, SIZE*.08); ctx.lineTo(SIZE*.08, SIZE*.85); ctx.lineTo(SIZE*.92, SIZE*.85); ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 1;

    const borderGrad = ctx.createLinearGradient(0,0,SIZE,SIZE);
    borderGrad.addColorStop(0, '#FFF6D9');
    borderGrad.addColorStop(0.25, '#D4AF37');
    borderGrad.addColorStop(0.5, '#9C7A1F');
    borderGrad.addColorStop(0.75, '#D4AF37');
    borderGrad.addColorStop(1, '#FFF6D9');
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, SIZE-12, SIZE-12);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(212,175,55,0.3)';
    ctx.strokeRect(14, 14, SIZE-28, SIZE-28);

    data.icon(ctx, SIZE/2, SIZE*0.4, SIZE*0.55);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    ctx.beginPath(); ctx.moveTo(SIZE*.2, SIZE*.68); ctx.lineTo(SIZE*.8, SIZE*.68); ctx.stroke();
    ctx.globalAlpha = 1;

    const textGrad = ctx.createLinearGradient(0, SIZE*.7, SIZE, SIZE*.8);
    textGrad.addColorStop(0, '#FFF6D9');
    textGrad.addColorStop(0.5, '#D4AF37');
    textGrad.addColorStop(1, '#9C7A1F');
    ctx.fillStyle = textGrad;
    ctx.font = `600 ${SIZE*0.072}px Cinzel, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(data.label, SIZE/2, SIZE*.77);

    ctx.fillStyle = 'rgba(245,240,230,0.4)';
    ctx.font = `300 ${SIZE*0.044}px Inter, sans-serif`;
    ctx.fillText(data.subtitle, SIZE/2, SIZE*.88);

    return new THREE.CanvasTexture(c);
  }

  const faceTextures = FACE_DATA.map(makeFaceTexture);

  /* Triangular prism geometry */
  const H = 3.2;
  const R = 2.6;

  const topVerts = [];
  const botVerts = [];
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI / 3) - Math.PI / 2;
    topVerts.push(new THREE.Vector3(Math.cos(a)*R, H/2, Math.sin(a)*R));
    botVerts.push(new THREE.Vector3(Math.cos(a)*R, -H/2, Math.sin(a)*R));
  }

  function buildRectFace(v0t, v1t, v0b, v1b, texture) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array([
      v0b.x, v0b.y, v0b.z,
      v1b.x, v1b.y, v1b.z,
      v0t.x, v0t.y, v0t.z,
      v1b.x, v1b.y, v1b.z,
      v1t.x, v1t.y, v1t.z,
      v0t.x, v0t.y, v0t.z,
    ]);
    const uvs = new Float32Array([
      0,0, 1,0, 0,1,
      1,0, 1,1, 0,1,
    ]);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      metalness: 0.5,
      roughness: 0.4,
      envMapIntensity: 1.2,
      transparent: false,
    });
    return new THREE.Mesh(geo, mat);
  }

  function buildCapFace(vA, vB, vC, isTop) {
    const geo = new THREE.BufferGeometry();
    const positions = isTop
      ? new Float32Array([vA.x,vA.y,vA.z, vC.x,vC.y,vC.z, vB.x,vB.y,vB.z])
      : new Float32Array([vA.x,vA.y,vA.z, vB.x,vB.y,vB.z, vC.x,vC.y,vC.z]);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color: 0x000000,
      metalness: 0.75,
      roughness: 0.3,
      emissive: new THREE.Color(0xD4AF37),
      emissiveIntensity: 0.1,
    });
    return new THREE.Mesh(geo, mat);
  }

  const prismGroup = new THREE.Group();
  scene.add(prismGroup);

  const rectFaces = [];
  for (let i = 0; i < 3; i++) {
    const j = (i+1)%3;
    const face = buildRectFace(topVerts[i], topVerts[j], botVerts[i], botVerts[j], faceTextures[i]);
    face.castShadow = true; face.receiveShadow = true;
    prismGroup.add(face);
    rectFaces.push(face);
  }

  const topCap = buildCapFace(topVerts[0], topVerts[1], topVerts[2], true);
  const botCap = buildCapFace(botVerts[0], botVerts[1], botVerts[2], false);
  prismGroup.add(topCap, botCap);

  const face3 = buildRectFace(topVerts[0], topVerts[1], botVerts[0], botVerts[1], faceTextures[3]);
  face3.material.opacity = 0;
  face3.material.transparent = true;
  prismGroup.add(face3);

  /* Metallic gold edges */
  function addEdge(from, to) {
    const dir = to.clone().sub(from);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(0.05, 0.05, len, 12);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xD4AF37,
      emissive: new THREE.Color(0xD4AF37),
      emissiveIntensity: 0.5,
      metalness: 1.0, roughness: 0.08,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(from.clone().add(to).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize());
    prismGroup.add(mesh);
    return mesh;
  }

  const edges = [];
  for (let i = 0; i < 3; i++) {
    edges.push(addEdge(topVerts[i], botVerts[i]));
    edges.push(addEdge(topVerts[i], topVerts[(i+1)%3]));
    edges.push(addEdge(botVerts[i], botVerts[(i+1)%3]));
  }

  [...topVerts, ...botVerts].forEach(v => {
    const geo = new THREE.SphereGeometry(0.11, 16, 16);
    const mat = new THREE.MeshStandardMaterial({ color: 0xD4AF37, emissive: new THREE.Color(0xD4AF37), emissiveIntensity: 0.8, metalness: 1.0, roughness: 0.05 });
    const m = new THREE.Mesh(geo, mat); m.position.copy(v);
    prismGroup.add(m);
  });

  /* Particles — assemble/disassemble (gold octahedra) */
  const NUM = 140;
  const partGroup = new THREE.Group();
  scene.add(partGroup);

  const partMeshes = [], partOrigins = [], partTargets = [], partSeeds = [];

  for (let i = 0; i < NUM; i++) {
    const faceIdx = i % 3;
    const t = Math.random();
    const vA = topVerts[faceIdx], vB = topVerts[(faceIdx+1)%3];
    const vC = botVerts[faceIdx], vD = botVerts[(faceIdx+1)%3];
    const u = Math.random();
    const tgt = new THREE.Vector3(
      lerp(lerp(vA.x,vB.x,t), lerp(vC.x,vD.x,t), u),
      lerp(lerp(vA.y,vB.y,t), lerp(vC.y,vD.y,t), u),
      lerp(lerp(vA.z,vB.z,t), lerp(vC.z,vD.z,t), u),
    );
    partTargets.push(tgt);

    const phi = Math.random()*Math.PI*2, theta = Math.random()*Math.PI;
    const r = 6 + Math.random()*5;
    partOrigins.push(new THREE.Vector3(Math.sin(theta)*Math.cos(phi)*r, Math.sin(theta)*Math.sin(phi)*r, Math.cos(theta)*r));
    partSeeds.push(Math.random());

    const geo = new THREE.OctahedronGeometry(0.04 + Math.random()*0.06, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xD4AF37, emissive: new THREE.Color(0xD4AF37),
      emissiveIntensity: 0.7, metalness: 1.0, roughness: 0.1,
      transparent: true, opacity: 0.85
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(partOrigins[i]);
    partGroup.add(m);
    partMeshes.push(m);
  }

  /* Ambient glow ring */
  const ringGeo = new THREE.TorusGeometry(3.8, 0.03, 8, 100);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xD4AF37, transparent: true, opacity: 0.18 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = 1.4; scene.add(ring);

  /* Reflection plane — pure black mirror floor */
  const planeGeo = new THREE.PlaneGeometry(20, 20);
  const planeMat = new THREE.MeshStandardMaterial({
    color: 0x000000, transparent: true, opacity: 0.5,
    metalness: 0.9, roughness: 0.15,
  });
  const plane = new THREE.Mesh(planeGeo, planeMat);
  plane.rotation.x = -Math.PI/2;
  plane.position.y = -H/2 - 0.05;
  plane.receiveShadow = true;
  scene.add(plane);

  /* Face labels and interaction */
  const FACE_LABELS = ['Beverages', 'Snacks', 'Technology', 'Elite'];
  const facePills = document.querySelectorAll('.face-pill');
  const faceLabelText = document.getElementById('faceLabelText');
  let currentFaceView = 0;

  function setFaceActive(idx) {
    currentFaceView = idx;
    facePills.forEach((p,i) => p.classList.toggle('active', i===idx));
    if (faceLabelText) faceLabelText.textContent = FACE_LABELS[idx];
  }

  facePills.forEach((pill, i) => {
    pill.addEventListener('click', () => {
      const targetY = (i * 2 * Math.PI / 3);
      snapTargetY = targetY;
      setFaceActive(i);
    });
  });

  function getActiveFace(ry) {
    const norm = ((ry % (Math.PI*2)) + Math.PI*2) % (Math.PI*2);
    const seg = Math.PI*2 / 3;
    return Math.round(norm / seg) % 3;
  }

  /* Mouse & touch drag */
  let isDragging = false, prevMX = 0, prevMY = 0;
  let velX = 0, velY = 0;
  let autoRotY = 0, manualRotX = 0, manualRotY = 0;
  let snapTargetY = null;

  canvas.addEventListener('mousedown', e => { isDragging = true; prevMX = e.clientX; prevMY = e.clientY; velX = velY = 0; snapTargetY = null; });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    const dx = e.clientX - prevMX, dy = e.clientY - prevMY;
    velY += dx * 0.014; velX += dy * 0.009;
    prevMX = e.clientX; prevMY = e.clientY;
  });
  canvas.addEventListener('touchstart', e => { isDragging = true; prevMX = e.touches[0].clientX; prevMY = e.touches[0].clientY; velX = velY = 0; snapTargetY = null; }, { passive: true });
  window.addEventListener('touchend', () => { isDragging = false; });
  window.addEventListener('touchmove', e => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - prevMX, dy = e.touches[0].clientY - prevMY;
    velY += dx * 0.014; velX += dy * 0.009;
    prevMX = e.touches[0].clientX; prevMY = e.touches[0].clientY;
  }, { passive: true });

  let hoverMX = 0, hoverMY = 0;
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    hoverMX = (e.clientX - r.left) / r.width * 2 - 1;
    hoverMY = -((e.clientY - r.top) / r.height * 2 - 1);
  });

  let scrollTilt = 0;
  window.addEventListener('scroll', () => { scrollTilt = window.scrollY * 0.0008; });

  function resize() {
    const wrap = canvas.parentElement;
    const w = wrap.offsetWidth || 500, h = wrap.offsetHeight || 520;
    renderer.setSize(w, h); camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', resize);

  /* Animation phases */
  let phase = 0, phaseTimer = 0, assembleP = 0;
  const ASSEMBLE_DUR = 3.0, HOLD_DUR = 2.2, DISSEMBLE_DUR = 2.5, HOLD2_DUR = 0.8;
  const clock = new THREE.Clock();

  function updateParticles(p) {
    const ep = easeOut3(p);
    partMeshes.forEach((m, i) => {
      const s = partSeeds[i];
      const wave = Math.sin(p * Math.PI * 2 + s * 5) * (1-ep) * 0.5;
      m.position.x = lerp(partOrigins[i].x, partTargets[i].x, ep) + wave;
      m.position.y = lerp(partOrigins[i].y, partTargets[i].y, ep) + wave * 0.5;
      m.position.z = lerp(partOrigins[i].z, partTargets[i].z, ep);
      m.rotation.x += 0.05; m.rotation.y += 0.04;
      m.material.opacity = 0.15 + ep * 0.75;
    });
  }

  (function anim() {
    requestAnimationFrame(anim);
    const dt = clamp(clock.getDelta(), 0, 0.05);
    phaseTimer += dt;

    if (phase === 0) {
      assembleP = clamp(phaseTimer/ASSEMBLE_DUR,0,1);
      if (phaseTimer >= ASSEMBLE_DUR) { phase=1; phaseTimer=0; }
    } else if (phase === 1) {
      assembleP = 1;
      if (phaseTimer >= HOLD_DUR) { phase=2; phaseTimer=0; }
    } else if (phase === 2) {
      assembleP = 1 - clamp(phaseTimer/DISSEMBLE_DUR,0,1);
      if (phaseTimer >= DISSEMBLE_DUR) { phase=3; phaseTimer=0; }
    } else if (phase === 3) {
      assembleP = 0;
      if (phaseTimer >= HOLD2_DUR) { phase=0; phaseTimer=0; }
    }

    updateParticles(assembleP);

    const faceOpacity = easeOut3(assembleP);
    rectFaces.forEach(f => {
      if (f.material.transparent) return;
      f.material.opacity = faceOpacity;
    });
    topCap.material.opacity = faceOpacity * 0.9;
    botCap.material.opacity = faceOpacity * 0.9;
    topCap.material.transparent = botCap.material.transparent = true;
    edges.forEach(e => { e.material.emissiveIntensity = 0.25 + faceOpacity * 0.7; });

    if (!isDragging) {
      if (snapTargetY !== null) {
        manualRotY = lerp(manualRotY, snapTargetY, 0.08);
        if (Math.abs(manualRotY - snapTargetY) < 0.005) { manualRotY = snapTargetY; snapTargetY = null; }
      } else {
        autoRotY += 0.003;
      }
      velX *= 0.94; velY *= 0.94;
    } else {
      velX *= 0.9; velY *= 0.9;
    }
    manualRotX = clamp(manualRotX + velX, -0.7, 0.7);
    manualRotY += velY;

    const finalRotY = autoRotY + manualRotY;
    const finalRotX = manualRotX + scrollTilt * 0.3 + Math.sin(clock.elapsedTime * 0.3) * 0.04;

    prismGroup.rotation.y = finalRotY;
    prismGroup.rotation.x = finalRotX;
    partGroup.rotation.y = finalRotY;
    partGroup.rotation.x = finalRotX;

    const activeFace = getActiveFace(finalRotY);
    setFaceActive(activeFace);

    ring.rotation.z += 0.004;
    ring.material.opacity = 0.12 + Math.sin(clock.elapsedTime*1.2)*0.06;

    fillLight.intensity = 1.8 + Math.sin(clock.elapsedTime*0.8)*0.5;

    camera.position.x = lerp(camera.position.x, hoverMX*0.5, 0.04);
    camera.position.y = lerp(camera.position.y, 0.5 + hoverMY*0.3, 0.04);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  })();
})();


/* ============================================================
   PARALLAX BACKGROUND LAYERS
   ============================================================ */
(function initParallax() {
  const dotsEl = document.getElementById('parallaxDots');
  const linesEl = document.getElementById('parallaxLines');
  if (!dotsEl || !linesEl) return;

  dotsEl.innerHTML = `<svg style="position:absolute;inset:0;width:100%;height:100%;opacity:0.18" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    ${Array.from({length:80},(_,i)=>{
      const x = (i%10)*160+40+Math.sin(i*1.3)*30, y = Math.floor(i/10)*110+50+Math.cos(i*1.7)*20;
      return `<circle cx="${x}" cy="${y}" r="1.5" fill="#D4AF37" opacity="${0.2+Math.sin(i)*0.15}"/>`;
    }).join('')}
  </svg>`;

  linesEl.innerHTML = `<svg style="position:absolute;inset:0;width:100%;height:100%;opacity:0.05" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    ${Array.from({length:6},(_,i)=>{
      const y = i*160+80;
      return `<line x1="0" y1="${y}" x2="1440" y2="${y+40}" stroke="#D4AF37" stroke-width="0.5"/>`;
    }).join('')}
    ${Array.from({length:4},(_,i)=>{
      const x = i*360+80;
      return `<line x1="${x}" y1="0" x2="${x+60}" y2="900" stroke="#D4AF37" stroke-width="0.5"/>`;
    }).join('')}
  </svg>`;

  const tiltCards = document.querySelectorAll('.parallax-card');

  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    dotsEl.style.transform = `translateY(${sy * 0.12}px)`;
    linesEl.style.transform = `translateY(${sy * 0.06}px)`;

    const heroContent = document.getElementById('heroContentParallax');
    if (heroContent) heroContent.style.transform = `translateY(${sy * 0.08}px)`;
    const heroTri = document.getElementById('heroTriParallax');
    if (heroTri) heroTri.style.transform = `translateY(${sy * 0.04}px)`;

    document.querySelectorAll('.section-header').forEach(el => {
      const rect = el.getBoundingClientRect();
      const mid = window.innerHeight / 2;
      const dist = rect.top - mid;
      el.style.transform = `translateY(${dist * 0.04}px)`;
    });
  }, { passive: true });

  tiltCards.forEach(card => {
    const depth = parseFloat(card.dataset.depth || 20);
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width/2;
      const cy = rect.top + rect.height/2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      card.style.transform = `perspective(800px) rotateY(${dx*depth*0.5}deg) rotateX(${-dy*depth*0.5}deg) translateZ(8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateY(0) rotateX(0) translateZ(0)';
    });
  });
})();


/* ============================================================
   PRODUCT CANVASES — animated triangle backgrounds (gold/black)
   ============================================================ */
function makeProductCanvas(id, color) {
  const canvas = document.getElementById(id);
  if (!canvas || !window.THREE) return;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(0, 0, 12);
  const meshes = [];
  for (let i = 0; i < 18; i++) {
    const s = 0.5 + Math.random()*1.5;
    const pts = [new THREE.Vector3(0,s,0),new THREE.Vector3(-s*.87,-s*.5,0),new THREE.Vector3(s*.87,-s*.5,0),new THREE.Vector3(0,s,0)];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color, transparent:true, opacity:0.06+Math.random()*0.14 });
    const line = new THREE.Line(geo, mat);
    line.position.set((Math.random()-.5)*20,(Math.random()-.5)*12,-2-Math.random()*4);
    line.rotation.z = Math.random()*Math.PI*2;
    scene.add(line);
    meshes.push({ mesh:line, vx:(Math.random()-.5)*.008, vy:(Math.random()-.5)*.008, vr:(Math.random()-.5)*.006 });
  }
  function resize() { const w=canvas.offsetWidth||800,h=canvas.offsetHeight||280; renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix(); }
  resize(); window.addEventListener('resize', resize);
  (function anim() { requestAnimationFrame(anim); meshes.forEach(({mesh,vx,vy,vr})=>{ mesh.position.x+=vx; mesh.position.y+=vy; mesh.rotation.z+=vr; if(Math.abs(mesh.position.x)>14)mesh.position.x*=-.95; if(Math.abs(mesh.position.y)>8)mesh.position.y*=-.95; }); renderer.render(scene,camera); })();
}
makeProductCanvas('bevCanvas',0xD4AF37);
makeProductCanvas('snackCanvas',0xD4AF37);
makeProductCanvas('techCanvas',0xD4AF37);


/* ============================================================
   ABOUT CANVAS — Rotating gold wireframe icosahedron
   ============================================================ */
(function initAbout() {
  const canvas = document.getElementById('aboutCanvas');
  if (!canvas || !window.THREE) return;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50,1,0.1,100);
  camera.position.set(0,0,6);
  const gold = new THREE.Color(0xD4AF37);
  const geo = new THREE.IcosahedronGeometry(2,1);
  const edges = new THREE.EdgesGeometry(geo);
  const mat = new THREE.LineBasicMaterial({ color:gold, transparent:true, opacity:0.4 });
  const ico = new THREE.LineSegments(edges, mat); scene.add(ico);
  const geo2 = new THREE.IcosahedronGeometry(1.2,1);
  const ico2 = new THREE.LineSegments(new THREE.EdgesGeometry(geo2), new THREE.LineBasicMaterial({color:gold,transparent:true,opacity:0.18})); scene.add(ico2);

  // Faint metallic point light
  const light = new THREE.PointLight(0xD4AF37, 1.2, 20);
  light.position.set(3,3,3); scene.add(light);
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));

  function resize(){ const w=canvas.offsetWidth||500,h=canvas.offsetHeight||480; renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix(); }
  resize(); window.addEventListener('resize',resize);
  const clk = new THREE.Clock();
  (function anim(){ requestAnimationFrame(anim); const t=clk.getElapsedTime(); ico.rotation.y+=.007; ico.rotation.x+=.004; ico2.rotation.y-=.005; ico2.rotation.x-=.003; ico.material.opacity=.32+Math.sin(t)*.08; renderer.render(scene,camera); })();
})();


/* ============================================================
   TICKER MARQUEE — pause on hover handled via CSS, init only
   ============================================================ */
(function initTicker() {
  // CSS animation drives the scroll; nothing additional needed,
  // but ensure duplicate group width matches for seamless loop.
  const track = document.querySelector('.ticker-track');
  if (!track) return;
})();


/* ============================================================
   NAVIGATION
   ============================================================ */
(function initNav() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!navbar) return;
  window.addEventListener('scroll', () => { navbar.classList.toggle('scrolled', window.scrollY > 60); });
  if (hamburger) hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  if (mobileMenu) mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));
})();


/* ============================================================
   PRODUCT TABS
   ============================================================ */
(function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.product-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById('tab-'+btn.dataset.tab);
      if (panel) panel.classList.add('active');
    });
  });
})();


/* ============================================================
   TESTIMONIALS SLIDER
   ============================================================ */
(function initTestimonials() {
  const track = document.getElementById('testimonialTrack');
  if (!track) return;
  const cards = track.querySelectorAll('.testimonial-card');
  let cur = 0;
  cards.forEach((c,i) => c.style.transform = `translateX(${i*100}%)`);
  function goTo(idx) {
    cur = (idx+cards.length)%cards.length;
    cards.forEach((c,i) => c.style.transform = `translateX(${(i-cur)*100}%)`);
    document.querySelectorAll('.t-dots .dot').forEach((d,i) => d.classList.toggle('active',i===cur));
  }
  document.getElementById('tPrev')?.addEventListener('click', () => goTo(cur-1));
  document.getElementById('tNext')?.addEventListener('click', () => goTo(cur+1));
  document.querySelectorAll('.t-dots .dot').forEach((d,i) => d.addEventListener('click',()=>goTo(i)));
  setInterval(() => goTo(cur+1), 5000);
})();


/* ============================================================
   REVEAL ON SCROLL
   ============================================================ */
(function initReveal() {
  const els = document.querySelectorAll('.about-text,.pillar,.product-card,.why-card,.contact-item,.section-header,.footer-col,.face-indicators,.testimonial-card,.service-card,.process-item,.about-tags');
  els.forEach((el,i) => { el.classList.add('reveal'); if(i%3===1)el.classList.add('reveal-delay-1'); if(i%3===2)el.classList.add('reveal-delay-2'); });
  const obs = new IntersectionObserver(entries => { entries.forEach(e => { if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);} }); }, { threshold:0.1 });
  els.forEach(el => obs.observe(el));
})();


/* ============================================================
   CONTACT FORM
   ============================================================ */
(function initContact() {
  const form = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit span');
    btn.textContent = 'Sending...';
    setTimeout(() => {
      form.reset();
      success.classList.add('visible');
      btn.textContent = 'Send Enquiry';
      setTimeout(() => success.classList.remove('visible'), 5000);
    }, 1200);
  });
})();


/* ============================================================
   SMOOTH SCROLL
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior:'smooth', block:'start' }); }
  });
});
