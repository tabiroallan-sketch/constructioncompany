import * as THREE from 'three';

export default class ServicesThreeScene {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.animationId = null;
    this.isDestroyed = false;
    this.clock = new THREE.Clock();

    this.init();
  }

  init() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0a0a, 0.04);

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.set(0, 2, 9);
    this.camera.lookAt(0, 0, 0);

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
    this.container.appendChild(this.renderer.domElement);

    this.createMaterials();
    this.createLights();
    this.createBlueprintGrid();
    this.createBuildingBlocks();
    this.createParticles();
    this.bindEvents();
    this.animate();
  }

  createMaterials() {
    this.materials = {
      outline: new THREE.MeshBasicMaterial({
        color: 0x5B6E7A,
        wireframe: true,
        transparent: true,
        opacity: 0.15,
      }),
      solid: new THREE.MeshStandardMaterial({
        color: 0x5B6E7A,
        metalness: 0.6,
        roughness: 0.3,
        transparent: true,
        opacity: 0.08,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: 0x8A8280,
        metalness: 0.3,
        roughness: 0.7,
        transparent: true,
        opacity: 0.12,
      }),
      emissive: new THREE.MeshStandardMaterial({
        color: 0x00BFFF,
        emissive: 0x00BFFF,
        emissiveIntensity: 0.08,
        transparent: true,
        opacity: 0.06,
      }),
    };
  }

  createLights() {
    const ambient = new THREE.AmbientLight(0x404060, 0.4);
    this.scene.add(ambient);

    const directional = new THREE.DirectionalLight(0x5B6E7A, 1.5);
    directional.position.set(5, 10, 5);
    this.scene.add(directional);

    const fill = new THREE.DirectionalLight(0x4A5043, 0.6);
    fill.position.set(-5, 3, -5);
    this.scene.add(fill);
  }

  createBlueprintGrid() {
    this.gridGroup = new THREE.Group();
    this.scene.add(this.gridGroup);

    const mat = new THREE.LineBasicMaterial({
      color: 0x00BFFF,
      transparent: true,
      opacity: 0.06,
    });

    const points = [];
    const size = 7;
    const divs = 14;
    const step = size / divs;

    for (let i = -divs / 2; i <= divs / 2; i++) {
      const x = i * step;
      points.push(new THREE.Vector3(x, 0, -size / 2));
      points.push(new THREE.Vector3(x, 0, size / 2));
    }
    for (let i = -divs / 2; i <= divs / 2; i++) {
      const z = i * step;
      points.push(new THREE.Vector3(-size / 2, 0, z));
      points.push(new THREE.Vector3(size / 2, 0, z));
    }

    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const grid = new THREE.LineSegments(geo, mat);
    grid.position.y = -1.3;
    this.gridGroup.add(grid);

    const mat2 = mat.clone();
    mat2.opacity = 0.03;
    const grid2 = grid.clone();
    grid2.position.y = 4;
    grid2.material = mat2;
    this.gridGroup.add(grid2);

    const vertMat = new THREE.LineBasicMaterial({
      color: 0x00BFFF,
      transparent: true,
      opacity: 0.03,
    });
    const vertPoints = [];
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2;
      const r = 2 + Math.random() * 2.5;
      vertPoints.push(new THREE.Vector3(Math.cos(angle) * r, -1.5, Math.sin(angle) * r));
      vertPoints.push(new THREE.Vector3(Math.cos(angle) * r, 4.5, Math.sin(angle) * r));
    }
    const vertGeo = new THREE.BufferGeometry().setFromPoints(vertPoints);
    const vertLines = new THREE.LineSegments(vertGeo, vertMat);
    this.gridGroup.add(vertLines);
  }

  createBuildingBlocks() {
    this.blocks = [];
    const blockConfigs = [
      { pos: [-1.2, -0.5, 0], size: [0.8, 1.2, 0.8], rotSpeed: 0.003, floatSpeed: 0.2, floatAmp: 0.15 },
      { pos: [1.4, -0.2, 0.5], size: [0.6, 0.8, 0.6], rotSpeed: -0.004, floatSpeed: 0.25, floatAmp: 0.12 },
      { pos: [-0.8, 0.3, -1.0], size: [0.5, 0.6, 0.5], rotSpeed: 0.005, floatSpeed: 0.3, floatAmp: 0.1 },
      { pos: [0.6, -0.8, -0.8], size: [0.7, 0.5, 0.7], rotSpeed: -0.002, floatSpeed: 0.15, floatAmp: 0.18 },
      { pos: [-0.3, 0.8, 0.8], size: [0.4, 0.4, 0.4], rotSpeed: 0.006, floatSpeed: 0.35, floatAmp: 0.08 },
      { pos: [1.0, 0.0, -0.3], size: [0.5, 0.9, 0.5], rotSpeed: -0.003, floatSpeed: 0.2, floatAmp: 0.14 },
    ];

    blockConfigs.forEach((cfg) => {
      const group = new THREE.Group();
      group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);

      const outlineGeo = new THREE.BoxGeometry(cfg.size[0], cfg.size[1], cfg.size[2]);
      const outline = new THREE.Mesh(outlineGeo, this.materials.outline);
      group.add(outline);

      const solid = new THREE.Mesh(outlineGeo.clone(), this.materials.solid);
      group.add(solid);

      const accentGeo = new THREE.BoxGeometry(cfg.size[0] * 0.3, 0.02, cfg.size[2] * 0.3);
      const accent = new THREE.Mesh(accentGeo, this.materials.emissive);
      accent.position.y = cfg.size[1] / 2 + 0.01;
      group.add(accent);

      group.userData = {
        rotSpeed: cfg.rotSpeed,
        floatSpeed: cfg.floatSpeed,
        floatAmp: cfg.floatAmp,
        offset: Math.random() * Math.PI * 2,
        baseY: cfg.pos[1],
      };

      this.gridGroup.add(group);
      this.blocks.push(group);
    });
  }

  createParticles() {
    const count = 300;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const offsets = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1 + Math.random() * 3;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = -1.5 + Math.random() * 5;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      sizes[i] = 0.01 + Math.random() * 0.03;
      speeds[i] = 0.1 + Math.random() * 0.3;
      offsets[i] = Math.random() * Math.PI * 2;
    }

    this.particlePositions = positions;
    this.particleSpeeds = speeds;
    this.particleOffsets = offsets;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(0, 191, 255, 0.6)');
    gradient.addColorStop(1, 'rgba(0, 191, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    const texture = new THREE.CanvasTexture(canvas);

    const mat = new THREE.PointsMaterial({
      color: 0x00BFFF,
      map: texture,
      size: 0.04,
      transparent: true,
      opacity: 0.3,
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

    this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

    const camX = this.mouseX * 2;
    const camY = 2 + this.mouseY * 1;
    this.camera.position.x += (camX - this.camera.position.x) * 0.02;
    this.camera.position.y += (camY - this.camera.position.y) * 0.02;
    this.camera.lookAt(0, 0, 0);

    if (this.gridGroup) {
      this.gridGroup.rotation.y += 0.002;
    }

    if (this.blocks) {
      this.blocks.forEach((block) => {
        const d = block.userData;
        block.position.y = d.baseY + Math.sin(elapsed * d.floatSpeed + d.offset) * d.floatAmp;
        block.rotation.y += d.rotSpeed;
        block.rotation.x += d.rotSpeed * 0.3;
      });
    }

    if (this.particles && this.particlePositions) {
      const pos = this.particlePositions;
      for (let i = 0; i < pos.length / 3; i++) {
        pos[i * 3 + 1] += this.particleSpeeds[i] * delta;
        pos[i * 3] += Math.sin(elapsed * 0.3 + this.particleOffsets[i]) * 0.005;
        pos[i * 3 + 2] += Math.cos(elapsed * 0.3 + this.particleOffsets[i] * 1.2) * 0.005;

        if (pos[i * 3 + 1] > 4.5) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 1 + Math.random() * 3;
          pos[i * 3] = Math.cos(angle) * radius;
          pos[i * 3 + 1] = -1.5;
          pos[i * 3 + 2] = Math.sin(angle) * radius;
        }
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.isDestroyed = true;
    if (this.animationId) cancelAnimationFrame(this.animationId);

    if (this._mouseHandler) {
      this.container.removeEventListener('mousemove', this._mouseHandler);
    }
    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler);
    }

    if (this.renderer) this.renderer.dispose();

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
