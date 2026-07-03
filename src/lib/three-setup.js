import * as THREE from 'three';

export default class ThreeScene {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.group = null;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.animationId = null;
    this.isDestroyed = false;
    this.clock = new THREE.Clock();
    this.craneHook = null;
    this.craneCable = null;
    this.particlePositions = null;
    this.particleVelocities = null;
    this.particleGeo = null;
    this.blueprintLines = null;
    this.orbitLight = null;
    this.pulseLight = null;

    this.init();
  }

  init() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0a0a, 0.035);

    this.camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    this.camera.position.set(6, 3.5, 10);
    this.camera.lookAt(0, 0.5, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.createMaterials();
    this.createLights();
    this.createGround();
    this.createTowerStructure();
    this.createCrane();
    this.createBlueprintLines();
    this.createConcreteParticles();
    this.bindEvents();
    this.animate();
  }

  createMaterials() {
    this.materials = {
      steel: new THREE.MeshStandardMaterial({
        color: 0x6B7D8A,
        metalness: 0.75,
        roughness: 0.25,
      }),
      steelDark: new THREE.MeshStandardMaterial({
        color: 0x4A5A65,
        metalness: 0.8,
        roughness: 0.2,
      }),
      concrete: new THREE.MeshStandardMaterial({
        color: 0x8A8280,
        metalness: 0.05,
        roughness: 0.9,
      }),
      craneRed: new THREE.MeshStandardMaterial({
        color: 0xC45A3C,
        metalness: 0.3,
        roughness: 0.6,
      }),
      craneWhite: new THREE.MeshStandardMaterial({
        color: 0xD4D0CC,
        metalness: 0.2,
        roughness: 0.5,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: 0x1A2630,
        metalness: 0.9,
        roughness: 0.05,
        transparent: true,
        opacity: 0.3,
      }),
      emissive: new THREE.MeshStandardMaterial({
        color: 0x5B6E7A,
        emissive: 0x5B6E7A,
        emissiveIntensity: 0.15,
        metalness: 0.6,
        roughness: 0.3,
      }),
    };
  }

  createLights() {
    const ambient = new THREE.AmbientLight(0x404060, 0.3);
    this.scene.add(ambient);

    this.orbitLight = new THREE.DirectionalLight(0xFFE4B5, 2.0);
    this.orbitLight.position.set(8, 15, 6);
    this.orbitLight.castShadow = true;
    this.orbitLight.shadow.mapSize.width = 1024;
    this.orbitLight.shadow.mapSize.height = 1024;
    this.scene.add(this.orbitLight);

    const fillLight = new THREE.DirectionalLight(0x5B6E7A, 0.8);
    fillLight.position.set(-6, 4, -8);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x4A5043, 0.6);
    rimLight.position.set(0, -2, -10);
    this.scene.add(rimLight);

    this.pulseLight = new THREE.PointLight(0xFF8C5A, 1.5, 12);
    this.pulseLight.position.set(0, 3, 2);
    this.scene.add(this.pulseLight);

    const blueLight = new THREE.PointLight(0x5B6E7A, 0.5, 8);
    blueLight.position.set(-2, 1, 3);
    this.scene.add(blueLight);

    const hemiLight = new THREE.HemisphereLight(0x5B6E7A, 0x3A3632, 0.4);
    this.scene.add(hemiLight);
  }

  createGround() {
    const groundGeo = new THREE.PlaneGeometry(30, 30);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1A1917,
      roughness: 1,
      metalness: 0,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.5;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  createTowerStructure() {
    this.towerGroup = new THREE.Group();
    this.scene.add(this.towerGroup);

    const cols = 4;
    const spacing = 1.6;
    const height = 4.5;
    const offset = (cols - 1) * spacing * 0.5;

    // Vertical columns
    for (let x = 0; x < cols; x++) {
      for (let z = 0; z < cols; z++) {
        const isEdge = x === 0 || x === cols - 1 || z === 0 || z === cols - 1;
        if (!isEdge) continue;

        // Skip some columns for under-construction look
        if (Math.random() > 0.7) continue;

        const columnHeight = height * (0.3 + Math.random() * 0.7);
        const colGeo = new THREE.BoxGeometry(0.15, columnHeight, 0.15);
        const col = new THREE.Mesh(colGeo, this.materials.steel);
        col.position.set(
          x * spacing - offset,
          -1.5 + columnHeight / 2,
          z * spacing - offset
        );
        col.castShadow = true;
        this.towerGroup.add(col);

        // I-beam flanges (wider sides)
        const flangeGeo = new THREE.BoxGeometry(0.04, columnHeight, 0.04);
        const positions = [
          [0.08, 0, 0], [-0.08, 0, 0],
          [0, 0, 0.08], [0, 0, -0.08],
        ];
        positions.forEach((p) => {
          const flange = new THREE.Mesh(flangeGeo, this.materials.steelDark);
          flange.position.set(
            col.position.x + p[0],
            col.position.y,
            col.position.z + p[2]
          );
          this.towerGroup.add(flange);
        });
      }
    }

    // Horizontal beams at various heights
    for (let level = 0; level < 4; level++) {
      const yPos = -1.5 + (level + 1) * (height / 5);

      for (let x = 0; x < cols - 1; x++) {
        for (let z = 0; z < cols - 1; z++) {
          if (Math.random() > 0.6) continue;

          const beamGeo = new THREE.BoxGeometry(spacing - 0.15, 0.06, 0.06);
          const beam1 = new THREE.Mesh(beamGeo, this.materials.steelDark);
          beam1.position.set(
            x * spacing - offset + spacing / 2,
            yPos,
            z * spacing - offset
          );
          this.towerGroup.add(beam1);

          const beam2 = new THREE.Mesh(beamGeo, this.materials.steelDark);
          beam2.rotation.y = Math.PI / 2;
          beam2.position.set(
            x * spacing - offset,
            yPos,
            z * spacing - offset + spacing / 2
          );
          this.towerGroup.add(beam2);
        }
      }
    }

    // Glass panels on some faces
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x1A2630,
      metalness: 0.95,
      roughness: 0.05,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
    });

    for (let side = 0; side < 4; side++) {
      for (let level = 0; level < 3; level++) {
        if (Math.random() > 0.5) continue;
        const panelGeo = new THREE.PlaneGeometry(
          spacing * 0.85,
          height / 5 * 0.85
        );
        const panel = new THREE.Mesh(panelGeo, glassMat);
        const angle = (side / 4) * Math.PI * 2;
        const yPos = -1.5 + (level + 1) * (height / 5);
        panel.position.set(
          Math.cos(angle) * offset,
          yPos,
          Math.sin(angle) * offset
        );
        panel.lookAt(0, yPos, 0);
        this.towerGroup.add(panel);
      }
    }

    // Cross bracing (diagonal lines using cylinders)
    for (let i = 0; i < 8; i++) {
      const startX = (Math.random() - 0.5) * spacing * (cols - 1);
      const startZ = (Math.random() - 0.5) * spacing * (cols - 1);
      const endX = startX + (Math.random() - 0.5) * spacing * 2;
      const endZ = startZ + (Math.random() - 0.5) * spacing * 2;

      const dx = endX - startX;
      const dz = endZ - startZ;
      const length = Math.sqrt(dx * dx + dz * dz);
      if (length < 0.5) continue;

      const braceGeo = new THREE.CylinderGeometry(0.015, 0.015, length, 4);
      const brace = new THREE.Mesh(braceGeo, this.materials.steelDark);
      brace.position.set(
        (startX + endX) / 2,
        -1.5 + Math.random() * height * 0.5,
        (startZ + endZ) / 2
      );
      brace.rotation.y = Math.atan2(dz, dx) - Math.PI / 2;
      this.towerGroup.add(brace);
    }

    // Floating steel beams around site (being lifted)
    const beams = [
      { pos: [1.5, 2.0, 1.2], rot: [0.2, 0.5, 0.1], size: [1.2, 0.06, 0.06] },
      { pos: [-1.8, 1.2, -1.0], rot: [0.3, -0.3, 0.2], size: [0.06, 1.0, 0.06] },
      { pos: [0.5, 3.0, -1.5], rot: [-0.1, 0.8, 0.3], size: [0.9, 0.06, 0.06] },
    ];

    this.floatingBeams = [];
    beams.forEach((b) => {
      const beamGeo = new THREE.BoxGeometry(b.size[0], b.size[1], b.size[2]);
      const beam = new THREE.Mesh(beamGeo, this.materials.emissive);
      beam.position.set(b.pos[0], b.pos[1], b.pos[2]);
      beam.rotation.set(b.rot[0], b.rot[1], b.rot[2]);
      beam.userData = {
        floatSpeed: 0.3 + Math.random() * 0.2,
        floatOffset: Math.random() * Math.PI * 2,
        baseY: b.pos[1],
        rotSpeed: 0.2 + Math.random() * 0.1,
      };
      this.towerGroup.add(beam);
      this.floatingBeams.push(beam);
    });
  }

  createCrane() {
    this.craneGroup = new THREE.Group();
    this.scene.add(this.craneGroup);

    const baseHeight = 5.5;
    const boomLength = 3.5;
    const counterBoom = 1.2;

    // Mast
    const mastGeo = new THREE.BoxGeometry(0.15, baseHeight, 0.15);
    const mast = new THREE.Mesh(mastGeo, this.materials.craneRed);
    mast.position.set(0, -1.5 + baseHeight / 2, 0);
    mast.castShadow = true;
    this.craneGroup.add(mast);

    // Mast lattice (lighter colored bars at intervals)
    for (let i = 0; i < 8; i++) {
      const yPos = -1.5 + (i + 1) * (baseHeight / 9);
      const latticeGeo = new THREE.BoxGeometry(0.25, 0.03, 0.25);
      const lattice = new THREE.Mesh(latticeGeo, this.materials.steelDark);
      lattice.position.set(0, yPos, 0);
      this.craneGroup.add(lattice);
    }

    // Boom (jib)
    const boomGeo = new THREE.BoxGeometry(boomLength, 0.06, 0.08);
    const boom = new THREE.Mesh(boomGeo, this.materials.craneWhite);
    boom.position.set(boomLength / 2, baseHeight - 1.5, 0);
    boom.castShadow = true;
    this.craneGroup.add(boom);

    // Counter-jib
    const counterGeo = new THREE.BoxGeometry(counterBoom, 0.06, 0.08);
    const counterJib = new THREE.Mesh(counterGeo, this.materials.craneWhite);
    counterJib.position.set(-counterBoom / 2, baseHeight - 1.5, 0);
    this.craneGroup.add(counterJib);

    // Tower top cap
    const capGeo = new THREE.BoxGeometry(0.3, 0.08, 0.3);
    const cap = new THREE.Mesh(capGeo, this.materials.craneRed);
    cap.position.set(0, baseHeight - 1.5 + 0.04, 0);
    this.craneGroup.add(cap);

    // Cable
    const cablePoints = [
      new THREE.Vector3(boomLength, baseHeight - 1.5, 0),
      new THREE.Vector3(boomLength, baseHeight - 1.5 - 2.5, 0),
    ];
    const cableGeo = new THREE.BufferGeometry().setFromPoints(cablePoints);
    const cableMat = new THREE.LineBasicMaterial({
      color: 0x8A8280,
      transparent: true,
      opacity: 0.5,
    });
    this.craneCable = new THREE.Line(cableGeo, cableMat);
    this.craneGroup.add(this.craneCable);

    // Hook
    const hookGroup = new THREE.Group();
    hookGroup.position.set(boomLength, baseHeight - 1.5 - 2.5, 0);
    this.craneGroup.add(hookGroup);
    this.craneHook = hookGroup;

    const hookBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.1, 0.08),
      this.materials.steel
    );
    hookGroup.add(hookBody);

    const hookArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.015, 8, 16, Math.PI),
      this.materials.steel
    );
    hookArc.rotation.x = Math.PI / 2;
    hookArc.position.y = -0.07;
    hookGroup.add(hookArc);

    // Sway animation data
    this.craneData = {
      hookBaseY: baseHeight - 1.5 - 2.5,
      boomLength,
      baseHeight,
      hookSway: 0,
    };
  }

  createBlueprintLines() {
    const blueprintGroup = new THREE.Group();
    this.scene.add(blueprintGroup);

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x00BFFF,
      transparent: true,
      opacity: 0.06,
    });

    const lineMat2 = new THREE.LineBasicMaterial({
      color: 0x4A90D9,
      transparent: true,
      opacity: 0.04,
    });

    const points = [];
    // Horizontal grid
    const gridSize = 8;
    const divisions = 16;
    const step = gridSize / divisions;

    for (let i = -divisions / 2; i <= divisions / 2; i++) {
      const x = i * step;
      points.push(new THREE.Vector3(x, 0, -gridSize / 2));
      points.push(new THREE.Vector3(x, 0, gridSize / 2));
    }
    for (let i = -divisions / 2; i <= divisions / 2; i++) {
      const z = i * step;
      points.push(new THREE.Vector3(-gridSize / 2, 0, z));
      points.push(new THREE.Vector3(gridSize / 2, 0, z));
    }

    // Raise grid above ground level
    const gridGeo1 = new THREE.BufferGeometry().setFromPoints(points);
    const grid1 = new THREE.LineSegments(gridGeo1, lineMat);
    grid1.position.y = -1.4;
    blueprintGroup.add(grid1);

    const grid2 = grid1.clone();
    grid2.position.y = 3.5;
    grid2.material = lineMat2;
    blueprintGroup.add(grid2);

    // Vertical blueprint lines (architectural)
    const vertMat = new THREE.LineBasicMaterial({
      color: 0x00BFFF,
      transparent: true,
      opacity: 0.03,
    });
    const vertPoints = [];
    for (let i = 0; i < 40; i++) {
      const angle = (i / 40) * Math.PI * 2;
      const radius = 2 + Math.random() * 3;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      vertPoints.push(new THREE.Vector3(x, -1.5, z));
      vertPoints.push(new THREE.Vector3(x, 4, z));
    }
    const vertGeo = new THREE.BufferGeometry().setFromPoints(vertPoints);
    const vertLines = new THREE.LineSegments(vertGeo, vertMat);
    blueprintGroup.add(vertLines);

    // Diagonal blueprint measurement lines
    const diagMat = new THREE.LineBasicMaterial({
      color: 0x4A90D9,
      transparent: true,
      opacity: 0.02,
    });
    const diagPoints = [];
    for (let i = 0; i < 20; i++) {
      const x = (Math.random() - 0.5) * 6;
      const z = (Math.random() - 0.5) * 6;
      diagPoints.push(new THREE.Vector3(
        (Math.random() - 0.5) * 8, -1.5 + Math.random() * 5, (Math.random() - 0.5) * 8
      ));
      diagPoints.push(new THREE.Vector3(
        (Math.random() - 0.5) * 8, -1.5 + Math.random() * 5, (Math.random() - 0.5) * 8
      ));
    }
    const diagGeo = new THREE.BufferGeometry().setFromPoints(diagPoints);
    const diagLines = new THREE.LineSegments(diagGeo, diagMat);
    blueprintGroup.add(diagLines);

    this.blueprintLines = blueprintGroup;
    this.blueprintGrid1 = grid1;
    this.blueprintGrid2 = grid2;
  }

  createConcreteParticles() {
    const count = 600;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count);
    const sizes = new Float32Array(count);
    const offsets = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spawn around construction area
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.5 + Math.random() * 3;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = -1.5 + Math.random() * 5;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      velocities[i] = 0.2 + Math.random() * 0.4;
      sizes[i] = 0.02 + Math.random() * 0.04;
      offsets[i] = Math.random() * Math.PI * 2;
    }

    this.particlePositions = positions;
    this.particleVelocities = velocities;
    this.particleSizes = sizes;
    this.particleOffsets = offsets;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    this.particleGeo = geo;

    // Create canvas texture for soft round particle
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(200, 195, 190, 1)');
    gradient.addColorStop(0.3, 'rgba(180, 175, 170, 0.8)');
    gradient.addColorStop(1, 'rgba(150, 145, 140, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    const texture = new THREE.CanvasTexture(canvas);

    const mat = new THREE.PointsMaterial({
      color: 0xC8C3BE,
      map: texture,
      size: 0.06,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  bindEvents() {
    const handleMouse = (e) => {
      const rect = this.container.getBoundingClientRect();
      this.targetMouseX = (e.clientX - rect.left) / rect.width - 0.5;
      this.targetMouseY = (e.clientY - rect.top) / rect.height - 0.5;
    };

    this.container.addEventListener('mousemove', handleMouse, { passive: true });
    this._mouseHandler = handleMouse;

    this._resizeHandler = () => this.resize();
    window.addEventListener('resize', this._resizeHandler, { passive: true });
  }

  resize() {
    if (this.isDestroyed) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    if (this.isDestroyed) return;
    this.animationId = requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    // Smooth mouse interpolation
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    // Camera position follows mouse with depth parallax
    const camTargetX = this.mouseX * 3;
    const camTargetY = 3.5 + this.mouseY * 1.5;
    this.camera.position.x += (camTargetX - this.camera.position.x) * 0.02;
    this.camera.position.y += (camTargetY - this.camera.position.y) * 0.02;
    this.camera.lookAt(0, 0.5, 0);

    // Tower group subtle rotation
    if (this.towerGroup) {
      this.towerGroup.rotation.y += 0.001;
      this.towerGroup.position.x = this.mouseX * 0.3;
    }

    // Floating beams
    if (this.floatingBeams) {
      this.floatingBeams.forEach((beam) => {
        const data = beam.userData;
        beam.position.y = data.baseY +
          Math.sin(elapsed * data.floatSpeed + data.floatOffset) * 0.3;
        beam.rotation.x += data.rotSpeed * delta;
        beam.rotation.z += data.rotSpeed * delta * 0.5;
      });
    }

    // Crane hook movement
    if (this.craneHook) {
      const hookY = this.craneData.hookBaseY +
        Math.sin(elapsed * 0.3) * 0.6;
      this.craneHook.position.y = hookY;
      this.craneHook.position.x = this.craneData.boomLength +
        Math.sin(elapsed * 0.2) * 0.15;

      // Update cable
      if (this.craneCable) {
        const positions = this.craneCable.geometry.attributes.position;
        positions.setXYZ(0,
          this.craneData.boomLength,
          this.craneData.baseHeight - 1.5,
          0
        );
        positions.setXYZ(1,
          this.craneHook.position.x,
          hookY + 0.05,
          0
        );
        positions.needsUpdate = true;
      }
    }

    // Concrete particles
    if (this.particles && this.particlePositions) {
      const pos = this.particlePositions;
      const vel = this.particleVelocities;
      const offsets = this.particleOffsets;

      for (let i = 0; i < pos.length / 3; i++) {
        pos[i * 3 + 1] += vel[i] * delta * (0.5 + 0.5 * Math.sin(elapsed + offsets[i]));

        // Horizontal drift
        pos[i * 3] += Math.sin(elapsed * 0.5 + offsets[i]) * 0.01;
        pos[i * 3 + 2] += Math.cos(elapsed * 0.5 + offsets[i] * 1.3) * 0.01;

        // Reset when too high
        if (pos[i * 3 + 1] > 4) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 0.5 + Math.random() * 3;
          pos[i * 3] = Math.cos(angle) * radius;
          pos[i * 3 + 1] = -1.5;
          pos[i * 3 + 2] = Math.sin(angle) * radius;
        }
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    // Blueprint lines rotation
    if (this.blueprintLines) {
      this.blueprintLines.rotation.y += 0.001;
      if (this.blueprintGrid2) {
        this.blueprintGrid2.rotation.z = Math.sin(elapsed * 0.1) * 0.02;
      }
    }

    // Animated lighting
    if (this.orbitLight) {
      const orbitAngle = elapsed * 0.15;
      this.orbitLight.position.x = Math.cos(orbitAngle) * 10;
      this.orbitLight.position.z = Math.sin(orbitAngle) * 10;
      this.orbitLight.position.y = 8 + Math.sin(elapsed * 0.1) * 2;
    }

    if (this.pulseLight) {
      this.pulseLight.intensity = 1.0 + Math.sin(elapsed * 0.8) * 0.5;
      this.pulseLight.position.x = Math.sin(elapsed * 0.3) * 2;
      this.pulseLight.position.z = Math.cos(elapsed * 0.4) * 2;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.isDestroyed = true;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    if (this._mouseHandler) {
      this.container.removeEventListener('mousemove', this._mouseHandler);
    }
    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler);
    }

    if (this.renderer) {
      this.renderer.dispose();
    }

    if (this.scene) {
      this.scene.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
          child.geometry?.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material?.dispose();
          }
        }
        if (child instanceof THREE.Line) {
          child.geometry?.dispose();
          child.material?.dispose();
        }
      });
    }

    if (this.container.contains(this.renderer?.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
