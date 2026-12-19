import * as THREE from 'three';
import { AssemblyMotion } from './motion';
import { applyDrift, createHomeFraming, placeBolts, placePart } from './pose';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildConnectionIntoRoot,
  CAD_SHADED_DARK,
  CAD_SHADED_LIGHT,
  COLOR_CODED_MAP,
  createSharedPbrTextures,
  disposeSharedPbrTextures,
  ensureCadEdgesBuilt,
  getBoltFinishPalette,
  type BuiltPartEntry,
  type SharedPbrTextures,
} from './builders';
import {
  clampStepIndex,
  computeExplodeStages,
  computeResponsiveFov,
  computeResponsiveOrthoHalfH,
  getConnectionById,
  smoothstep,
} from './catalog';
import type {
  BoltFinish,
  CameraPreset,
  EndPlateVariant,
  EngineSnapshot,
  MaterialMode,
  PartSummary,
} from './types';

// Pre-allocated scratch math objects (ZERO per-frame GC allocations)
const _worldNormal = new THREE.Vector3();
const _lineStart = new THREE.Vector3();
const _lineEnd = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _prevCamPos = new THREE.Vector3();
const _prevTarget = new THREE.Vector3();

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      (ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) ?? ''
    );
    return /swiftshader|llvmpipe|softpipe|mesa|software|angle.*swiftshader/i.test(rendererStr);
  } catch {
    return false;
  }
}

function isEffectivelyVisible(obj: THREE.Object3D): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

export class SteelConnections3DEngine {
  private container: HTMLElement;
  private onStateChange: (snapshot: EngineSnapshot) => void;

  private scene: THREE.Scene;
  private renderer: THREE.WebGLRenderer;
  private perspCamera: THREE.PerspectiveCamera;
  private orthoCamera: THREE.OrthographicCamera;
  private activeCamera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  private controls: OrbitControls;
  private envRT: THREE.WebGLRenderTarget;
  private sharedTextures: SharedPbrTextures;

  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private gridHelper: THREE.GridHelper;
  private shadowFloor: THREE.Mesh;

  private modelRoot: THREE.Group | null = null;
  private partsList: BuiltPartEntry[] = [];
  private forceArrowsGroup: THREE.Group | null = null;
  private forceArrowsRevGroup: THREE.Group | null = null;
  private cadLinesGroup: THREE.Group | null = null;
  private edgeLineMat: THREE.LineBasicMaterial;
  private partsSummaryCache: PartSummary[] | null = null;
  private partAppliedOpacity = new WeakMap<BuiltPartEntry, number>();

  private defaultTarget = new THREE.Vector3(0.3, 0, 0);
  private defaultCamPos = new THREE.Vector3(4.5, 3.0, 5.0);
  private camAnim: {
    from: THREE.Spherical;
    to: THREE.Spherical;
    look: THREE.Vector3;
    zoom: number;
    time: number;
  } | null = null;
  private requiredHalfHeight = (_aspect: number) => 0;

  private connectionId: string;
  private selectedPartId: string | null = null;
  private motion!: AssemblyMotion;
  private animSpeed = 1;
  private appliedDrift = 0;
  private poseDirty = false;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private showCadLines = true;
  private showGrid = true;
  private materialMode: MaterialMode = 'realistic';
  private boltFinish: BoltFinish = 'zinc';
  private endPlateVariant: EndPlateVariant = '8es';
  private isOrtho = false;
  private showForceFlow = false;
  private showStressZones = false;
  private reverseLoad = false;
  private deformFactor = 0;
  private isDark = false;
  private hasBoltParts = false;
  private isSoftwareGl = false;
  private contextLost = false;

  private lastAutoEmitPct = -1;
  private lastAutoEmitTime = 0;
  private rafId: number | null = null;
  private paceTimerId: number | null = null;
  private inTick = false;
  private renderRequestedInTick = false;
  private isControlsUpdating = false;
  private lastFrameTime = 0;
  private disposed = false;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private lastHoverCheck = 0;
  private resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    initialConnectionId: string,
    initialDark: boolean,
    onStateChange: (snapshot: EngineSnapshot) => void
  ) {
    this.container = container;
    this.isDark = initialDark;
    this.onStateChange = onStateChange;
    this.connectionId = getConnectionById(initialConnectionId).id;

    this.scene = new THREE.Scene();
    this.scene.background = null;

    const initW = Math.max(container.clientWidth, 1);
    const initH = Math.max(container.clientHeight, 1);
    const initAspect = initW / initH;
    const initFov = computeResponsiveFov(40, initAspect);
    const initHalfH = computeResponsiveOrthoHalfH(2.6, initAspect);

    this.perspCamera = new THREE.PerspectiveCamera(initFov, initAspect, 0.1, 100);
    this.perspCamera.position.copy(this.defaultCamPos);

    this.orthoCamera = new THREE.OrthographicCamera(
      -initHalfH * initAspect,
      initHalfH * initAspect,
      initHalfH,
      -initHalfH,
      0.1,
      100
    );
    this.orthoCamera.position.copy(this.defaultCamPos);
    this.activeCamera = this.perspCamera;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    // Disable synchronous shader validation/infoLog readback (prevents 1–2s main-thread GPU stalls)
    this.renderer.debug.checkShaderErrors = false;
    this.renderer.domElement.style.touchAction = 'none';
    this.isSoftwareGl = detectSoftwareWebGL(this.renderer.getContext());

    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(initW, initH);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.cursor = 'grab';
    container.appendChild(this.renderer.domElement);

    // RoomEnvironment IBL PMREM (mandatory for metallic steel PBR gleam on every GPU)
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    this.envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.sharedTextures = createSharedPbrTextures(maxAniso);
    this.edgeLineMat = new THREE.LineBasicMaterial({
      color: this.isDark ? 0x93c5fd : 0x334155,
      transparent: true,
      opacity: this.isDark ? 0.55 : 0.45,
    });

    this.controls = new OrbitControls(this.activeCamera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.5;
    this.controls.minZoom = 0.3;
    this.controls.maxZoom = 5;
    this.controls.maxDistance = 18;
    this.controls.target.copy(this.defaultTarget);
    this.controls.addEventListener('start', () => {
      this.camAnim = null;
      this.renderer.domElement.style.cursor = 'grabbing';
      this.requestRender();
    });
    this.controls.addEventListener('end', () => {
      this.renderer.domElement.style.cursor = 'grab';
      this.requestRender();
    });
    this.controls.addEventListener('change', () => {
      if (!this.isControlsUpdating) {
        this.requestRender();
      }
    });

    // Studio 3-point + hemisphere lighting
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.95);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfffaf2, 1.55);
    this.keyLight.position.set(4, 8, 3);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 26;
    const dShadow = 4.5;
    this.keyLight.shadow.camera.left = -dShadow;
    this.keyLight.shadow.camera.right = dShadow;
    this.keyLight.shadow.camera.top = dShadow;
    this.keyLight.shadow.camera.bottom = -dShadow;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xdbeafe, 0.72);
    this.fillLight.position.set(-6, 4, -5);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffffff, 0.52);
    this.rimLight.position.set(-4, 2, -6);
    this.scene.add(this.rimLight);

    this.gridHelper = this.createThemedGrid(this.isDark);
    this.scene.add(this.gridHelper);

    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.ShadowMaterial({ opacity: this.isDark ? 0.24 : 0.14 });
    this.shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    this.shadowFloor.rotation.x = -Math.PI / 2;
    this.shadowFloor.position.y = -2.16;
    this.shadowFloor.receiveShadow = !this.isSoftwareGl;
    this.shadowFloor.userData.ignoreRaycast = true;
    this.scene.add(this.shadowFloor);

    this.applyThemeVisuals(false);

    // Pointer & WebGL context listeners
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    this.resizeObserver = new ResizeObserver(() => this.updateSize());
    this.resizeObserver.observe(container);

    // Build initial connection
    this.loadConnection(this.connectionId);
  }

  private createThemedGrid(isDark: boolean): THREE.GridHelper {
    const grid = new THREE.GridHelper(
      16,
      32,
      isDark ? 0x335d85 : 0x94a3b8,
      isDark ? 0x1a334b : 0xcbd5e1
    );
    grid.position.y = -2.15;
    grid.material.transparent = true;
    grid.material.opacity = 0.55;
    grid.material.depthWrite = false;
    grid.visible = this.showGrid;
    grid.userData.ignoreRaycast = true;
    return grid;
  }

  private applyThemeVisuals(recreateGrid = true): void {
    this.renderer.toneMappingExposure = this.isDark ? 1.15 : 1.04;

    this.hemiLight.color.setHex(this.isDark ? 0xdbeafe : 0xffffff);
    this.hemiLight.groundColor.setHex(this.isDark ? 0x16293d : 0xcbd5e1);
    this.hemiLight.intensity = 0.55;

    this.keyLight.color.setHex(this.isDark ? 0xfff6e8 : 0xfff9ee);
    this.keyLight.intensity = this.isDark ? 2.45 : 2.15;
    this.fillLight.color.setHex(this.isDark ? 0x7dd3fc : 0xdbeafe);
    this.fillLight.intensity = this.isDark ? 0.85 : 0.72;
    this.rimLight.color.setHex(this.isDark ? 0xbae6fd : 0xffffff);
    this.rimLight.intensity = this.isDark ? 1.65 : 1.25;

    const floorMat = this.shadowFloor.material as THREE.ShadowMaterial;
    floorMat.opacity = this.isDark ? 0.34 : 0.16;

    if (recreateGrid) {
      // Replace grid helper cleanly for theme contrast
      this.scene.remove(this.gridHelper);
      this.gridHelper.geometry.dispose();
      if (Array.isArray(this.gridHelper.material)) {
        this.gridHelper.material.forEach((m) => m.dispose());
      } else {
        this.gridHelper.material.dispose();
      }
      this.gridHelper = this.createThemedGrid(this.isDark);
      this.scene.add(this.gridHelper);
    }

    // Update shared CAD edge & guide-line colors in-place in O(1)
    this.edgeLineMat.color.setHex(this.isDark ? 0x7dd3fc : 0x1e293b);
    this.edgeLineMat.opacity = this.isDark ? 0.85 : 0.82;

    if (this.cadLinesGroup && this.cadLinesGroup.children[0]) {
      const lineObj = this.cadLinesGroup.children[0] as THREE.LineSegments;
      const mat = lineObj.material as THREE.LineDashedMaterial;
      mat.color.setHex(this.isDark ? 0x38bdf8 : 0x2563eb);
    }
  }

  public setTheme(isDark: boolean): void {
    if (this.isDark === isDark || this.disposed) return;
    this.isDark = isDark;
    this.applyThemeVisuals();
    if (this.materialMode === 'cad') {
      this.refreshMaterials();
    }
    this.requestRender();
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.contextLost = true;
    this.cancelScheduledFrame();
    this.emitState();
  };

  private handleContextRestored = (): void => {
    this.contextLost = false;
    this.emitState();
    this.requestRender();
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.disposed || !this.modelRoot) return;
    if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) >= 6) return;

    const partId = this.pickPartAtClientPos(e.clientX, e.clientY);
    if (partId) {
      this.selectPart(partId);
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.disposed || !this.modelRoot || e.buttons !== 0) return;
    const now = performance.now();
    if (now - this.lastHoverCheck < 70) return;
    this.lastHoverCheck = now;

    const hitId = this.pickPartAtClientPos(e.clientX, e.clientY);
    this.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
  };

  private pickPartAtClientPos(clientX: number, clientY: number): string | null {
    if (!this.modelRoot) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.activeCamera);
    const hits = this.raycaster.intersectObjects(this.modelRoot.children, true);
    const validHit = hits.find(
      (h) =>
        !h.object.userData.ignoreRaycast &&
        Boolean(h.object.userData.partId) &&
        isEffectivelyVisible(h.object)
    );
    return validHit ? String(validHit.object.userData.partId) : null;
  }

  public updateSize(): void {
    if (this.disposed) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    // Ignore transient zero/collapsed layout frames (e.g. during mobile fullscreen transitions)
    if (w < 8 || h < 8) return;
    const asp = w / h;

    this.updateProjection(asp);
    this.renderer.setSize(w, h, false);
    this.requestRender();
  }

  private updateProjection(asp = this.perspCamera.aspect): void {
    // Preserve user zoom as the viewport changes and pull back for separated members.
    this.perspCamera.fov = computeResponsiveFov(40, asp);
    const halfHeight = this.defaultCamPos.distanceTo(this.defaultTarget)
      * Math.tan(THREE.MathUtils.degToRad(this.perspCamera.fov / 2));
    const scale = Math.max(1, this.requiredHalfHeight(asp) / halfHeight);
    this.perspCamera.zoom = 1 / scale;
    this.perspCamera.aspect = asp;
    this.perspCamera.updateProjectionMatrix();

    const halfH = computeResponsiveOrthoHalfH(2.05, asp) * scale;
    this.orthoCamera.top = halfH;
    this.orthoCamera.bottom = -halfH;
    this.orthoCamera.left = -halfH * asp;
    this.orthoCamera.right = halfH * asp;
    this.orthoCamera.updateProjectionMatrix();
  }

  private disposeCurrentModel(): void {
    if (!this.modelRoot) return;
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();

    this.modelRoot.traverse((obj) => {
      if ((obj as THREE.InstancedMesh).isInstancedMesh) {
        (obj as THREE.InstancedMesh).dispose();
      }
      const geo = (obj as THREE.Mesh).geometry;
      if (geo && !disposedGeos.has(geo)) {
        geo.dispose();
        disposedGeos.add(geo);
      }
      const mat = (obj as THREE.Mesh).material;
      if (mat) {
        if (Array.isArray(mat)) {
          mat.forEach((m) => {
            if (m !== this.edgeLineMat && !disposedMats.has(m)) {
              m.dispose();
              disposedMats.add(m);
            }
          });
        } else if (mat !== this.edgeLineMat && !disposedMats.has(mat)) {
          mat.dispose();
          disposedMats.add(mat);
        }
      }
    });

    this.scene.remove(this.modelRoot);
    this.renderer.renderLists.dispose();
    this.modelRoot = null;
    this.partsList = [];
    this.partsSummaryCache = null;
    this.partAppliedOpacity = new WeakMap<BuiltPartEntry, number>();
    this.forceArrowsGroup = null;
    this.forceArrowsRevGroup = null;
    this.cadLinesGroup = null;
    this.selectedPartId = null;
  }

  public loadConnection(connId: string, preserveVisualState = false): void {
    if (this.disposed) return;
    const conn = getConnectionById(connId);
    const isSameConn = conn.id === this.connectionId && preserveVisualState;
    this.connectionId = conn.id;

    this.disposeCurrentModel();
    this.modelRoot = new THREE.Group();
    this.scene.add(this.modelRoot);

    const built = buildConnectionIntoRoot({
      connId: conn.id,
      modelRoot: this.modelRoot,
      textures: this.sharedTextures,
      boltFinish: this.boltFinish,
      endPlateVariant: this.endPlateVariant,
      isCadMode: this.materialMode === 'cad',
      edgeLineMat: this.edgeLineMat,
    });

    this.partsList = built.parts;
    this.hasBoltParts = this.partsList.some(part =>
      part.boltSets.length > 0 || part.materials.some(mat => ['head','shank','washer'].includes(mat.userData.boltMatRole))
    );
    this.partsSummaryCache = null;
    this.forceArrowsGroup = built.forceArrowsGroup;
    this.forceArrowsRevGroup = built.forceArrowsRevGroup;
    this.defaultTarget.copy(built.defaultTarget);
    this.defaultCamPos.subVectors(built.defaultCamPos, built.defaultTarget)
      .setLength(5.65).add(this.defaultTarget);
    if (!isSameConn) {
      this.motion = new AssemblyMotion(conn.steps.length - 1);
      this.lastAutoEmitPct = 0;
      this.deformFactor = this.appliedDrift = 0;
      this.showForceFlow = this.showStressZones = this.reverseLoad = false;
      this.controls.target.copy(this.defaultTarget);
      this.activeCamera.position.copy(this.defaultCamPos);
      this.orthoCamera.zoom = 1;
      this.isControlsUpdating = true;
      this.controls.update();
      this.isControlsUpdating = false;
      this.camAnim = null;
    }

    this.requiredHalfHeight = createHomeFraming(this.partsList, this.defaultCamPos, this.defaultTarget);
    this.buildCadGuidelines();
    this.applyPose();
    this.refreshMaterials();
    this.renderer.shadowMap.needsUpdate = true;
    this.emitState();
    this.requestRender();
  }

  private buildCadGuidelines(): void {
    if (!this.modelRoot) return;
    this.cadLinesGroup = new THREE.Group();
    this.cadLinesGroup.userData.ignoreRaycast = true;
    this.cadLinesGroup.visible = false;
    this.modelRoot.add(this.cadLinesGroup);

    let totalLines = this.partsList.length;
    for (const part of this.partsList) {
      for (const set of part.boltSets) totalLines += set.positions.length;
    }
    const positions = new Float32Array(Math.max(1, totalLines) * 2 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('lineDistance', new THREE.BufferAttribute(new Float32Array(positions.length / 3), 1));
    const mat = new THREE.LineDashedMaterial({
      color: this.isDark ? 0x38bdf8 : 0x2563eb,
      dashSize: 0.08,
      gapSize: 0.05,
      transparent: true,
      opacity: 0.72,
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.userData.ignoreRaycast = true;
    lines.frustumCulled = false;
    this.cadLinesGroup.add(lines);
  }

  private updateCadGuidelines(): void {
    if (!this.cadLinesGroup || !this.cadLinesGroup.children[0]) return;
    const show = this.showCadLines && this.motion.explosion > 0.015;
    this.cadLinesGroup.visible = show;
    if (!show) return;

    const lines = this.cadLinesGroup.children[0] as THREE.LineSegments;
    const attr = lines.geometry.attributes.position as THREE.BufferAttribute;
    let idx = 0;
    // Use the rendered cap and nut, including the orientation of diagonal braces.
    for (const { group, boltSets } of this.partsList) {
      if (!group.visible) continue;
      for (const set of boltSets) {
        _worldNormal.copy(set.normal).applyQuaternion(group.quaternion);
        for (let i = 0; i < set.positions.length; i++) {
          const translation = i * 16 + 12;
          _lineStart.fromArray(set.capInst.instanceMatrix.array, translation)
            .applyQuaternion(group.quaternion).add(group.position).addScaledVector(_worldNormal, 0.02);
          _lineEnd.fromArray(set.nutInst.instanceMatrix.array, translation)
            .applyQuaternion(group.quaternion).add(group.position).addScaledVector(_worldNormal, -0.02);
          attr.setXYZ(idx++, _lineStart.x, _lineStart.y, _lineStart.z);
          attr.setXYZ(idx++, _lineEnd.x, _lineEnd.y, _lineEnd.z);
        }
      }
    }

    for (let i = 0; i < this.partsList.length; i++) {
      const p = this.partsList[i];
      if (p.group.visible && p.group.position.distanceTo(p.basePos) > 0.04) {
        attr.setXYZ(idx++, p.basePos.x, p.basePos.y, p.basePos.z);
        attr.setXYZ(idx++, p.group.position.x, p.group.position.y, p.group.position.z);
      }
    }

    lines.geometry.setDrawRange(0, idx);
    attr.needsUpdate = true;
    // Reuse the distance attribute; computeLineDistances allocates a new GPU buffer per call.
    const distances = lines.geometry.attributes.lineDistance;
    for (let i = 0; i < idx; i += 2) {
      _lineStart.fromBufferAttribute(attr, i);
      _lineEnd.fromBufferAttribute(attr, i + 1);
      distances.setX(i + 1, _lineStart.distanceTo(_lineEnd));
    }
    distances.needsUpdate = true;
  }

  private applyPartOpacity(part: BuiltPartEntry, opacity: number, isVis: boolean): void {
    const prevOp = this.partAppliedOpacity.get(part);
    if (prevOp !== undefined && Math.abs(prevOp - opacity) < 1e-4) {
      return;
    }
    this.partAppliedOpacity.set(part, opacity);

    // Keep transparent = false when completely invisible (isVis=false) so hidden step parts never trigger shader recompilation
    const shouldBeTransparent = isVis && opacity < 0.99;
    for (let i = 0; i < part.materials.length; i++) {
      const mat = part.materials[i];
      if (mat.transparent !== shouldBeTransparent) {
        mat.transparent = shouldBeTransparent;
        mat.depthWrite = !shouldBeTransparent;
        mat.needsUpdate = true;
      }
      mat.opacity = opacity;
    }

    const shadowsEnabled = !this.isSoftwareGl && isVis && opacity > 0.2;
    for (let i = 0; i < part.meshes.length; i++) {
      const mesh = part.meshes[i];
      const isHoleOrWeld = mesh.userData.boltMatRole === 'hole' || part.category === 'weld' || part.category === 'hole';
      mesh.castShadow = shadowsEnabled && !isHoleOrWeld;
      mesh.receiveShadow = shadowsEnabled && mesh.userData.boltMatRole !== 'hole';
    }
  }

  private applyPose(): void {
    const stages = computeExplodeStages(this.motion.explosion);
    const columnTravel = -(this.partsList.find(p => p.id === 'column')?.explodeVec.x ?? 0);
    for (const part of this.partsList) {
      const pose = placePart(part, this.motion.position, stages);
      part.group.visible = pose.opacity > 0.01;
      this.applyPartOpacity(part, pose.opacity, part.group.visible);
      applyDrift(part, this.appliedDrift);
      for (const bolts of part.boltSets) {
        placeBolts(bolts, pose.fastener, stages, columnTravel, pose.ridesWithPlate);
      }
    }
    this.updateProjection();
    this.updateCadGuidelines();
    this.renderer.shadowMap.needsUpdate = true;
    this.poseDirty = false;
  }

  private updateArrows(): void {
    const growth = this.motion.step === this.motion.lastStep
      ? smoothstep(this.motion.lastStep - 1, this.motion.lastStep, this.motion.position) : 1;
    for (const arrows of [this.forceArrowsGroup, this.forceArrowsRevGroup]) {
      if (!arrows) continue;
      arrows.visible = this.showForceFlow && (arrows === this.forceArrowsRevGroup) === this.reverseLoad && growth > 0;
      if (arrows.visible) {
        for (const arrow of arrows.children) arrow.scale.y = growth;
      }
    }
  }

  private refreshMaterials(): void {
    const isCad = this.materialMode === 'cad';
    if (isCad) {
      ensureCadEdgesBuilt(this.partsList, this.edgeLineMat);
    }
    const cadPalette = this.isDark ? CAD_SHADED_DARK : CAD_SHADED_LIGHT;

    for (let i = 0; i < this.partsList.length; i++) {
      const p = this.partsList[i];
      const isSel = this.selectedPartId === p.id;
      for (let e = 0; e < p.edgeLines.length; e++) {
        p.edgeLines[e].visible = isCad;
      }

      for (let m = 0; m < p.materials.length; m++) {
        const mat = p.materials[m];
        const boltRole = mat.userData.boltMatRole as string | undefined;
        let targetHex = Number(mat.userData.origColor ?? 0x7d8b99);
        let targetMetal = Number(mat.userData.origMetalness ?? mat.metalness);
        let targetRough = Number(mat.userData.origRoughness ?? mat.roughness);
        let targetEnv = Number(mat.userData.origEnvMapIntensity ?? mat.envMapIntensity);

        if (this.materialMode === 'colorcoded' && boltRole !== 'hole' && COLOR_CODED_MAP[p.category]) {
          targetHex = COLOR_CODED_MAP[p.category];
          targetMetal = 0.28;
          targetRough = 0.52;
          targetEnv = 0.65;
        } else if (isCad) {
          if (boltRole === 'hole') {
            targetHex = cadPalette.hole;
            targetMetal = 0.08;
            targetRough = 0.9;
            targetEnv = 0.2;
          } else if (!boltRole && cadPalette[p.category]) {
            targetHex = cadPalette[p.category];
            targetMetal = p.category === 'weld' ? 0.35 : 0.1;
            targetRough = p.category === 'weld' ? 0.45 : 0.82;
            targetEnv = 0.35;
          }
        }

        if (this.showStressZones && p.structuralRole && boltRole !== 'hole') {
          if (p.structuralRole === 'tension') targetHex = this.reverseLoad ? 0x2563eb : 0xe11d48;
          else if (p.structuralRole === 'compression') targetHex = this.reverseLoad ? 0xe11d48 : 0x2563eb;
          else if (p.structuralRole === 'shear') targetHex = 0xd97706;
        }

        // Keep CAD outlines from flickering against coplanar faces while orbiting.
        // Leave the negative offset of the drilled hole markers intact.
        if (p.edgeLines.length && !boltRole) {
          mat.polygonOffset = isCad;
          mat.polygonOffsetFactor = 1;
          mat.polygonOffsetUnits = 1;
        }
        mat.color.setHex(targetHex);
        mat.metalness = targetMetal;
        mat.roughness = targetRough;
        mat.envMapIntensity = targetEnv;

        if (isSel) {
          mat.emissive.setHex(0x0284c7);
          mat.emissiveIntensity = 0.42;
        } else {
          mat.emissive.setHex(Number(mat.userData.origEmissive ?? 0x000000));
          mat.emissiveIntensity = Number(mat.userData.origEmissiveIntensity ?? 0);
        }
      }
    }

    this.updateArrows();
    this.poseDirty = true;
    this.renderer.shadowMap.needsUpdate = true;
  }

  // =========================================================================
  // PUBLIC CONTROLS API (called by React UI)
  // =========================================================================

  public selectPart(partId: string | null): void {
    this.selectedPartId = partId;
    this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public togglePartVisibility(partId: string): void {
    const part = this.partsList.find((p) => p.id === partId);
    if (!part) return;
    part.visibleUser = !part.visibleUser;
    this.partsSummaryCache = null;
    this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public showAllParts(): void {
    this.partsList.forEach((p) => {
      p.visibleUser = true;
    });
    this.partsSummaryCache = null;
    this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public setShowGrid(show: boolean): void {
    this.showGrid = show;
    this.gridHelper.visible = show;
    this.emitState();
    this.requestRender();
  }

  public setMaterialMode(mode: MaterialMode): void {
    this.materialMode = mode;
    this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public setBoltFinish(finish: BoltFinish): void {
    if (this.boltFinish === finish) return;
    this.boltFinish = finish;
    const bf = getBoltFinishPalette(finish);

    // If user is in flat color-coded mode, switch to realistic so galvanized vs oxide finish is immediately visible
    if (this.materialMode === 'colorcoded') {
      this.materialMode = 'realistic';
    }

    // Live in-place update across heads, nuts, shanks, and washers without resetting camera/step/explode
    for (let i = 0; i < this.partsList.length; i++) {
      const p = this.partsList[i];
      for (let m = 0; m < p.materials.length; m++) {
        const mat = p.materials[m];
        const role = mat.userData.boltMatRole as string | undefined;
        if (role === 'head') {
          mat.userData.origColor = bf.headColor;
          mat.userData.origMetalness = bf.headMetalness;
          mat.userData.origRoughness = bf.headRoughness;
          mat.userData.origEnvMapIntensity = bf.headEnvIntensity;
          mat.needsUpdate = true;
        } else if (role === 'shank') {
          mat.userData.origColor = bf.shankColor;
          mat.userData.origMetalness = bf.shankMetalness;
          mat.userData.origRoughness = bf.shankRoughness;
          mat.userData.origEnvMapIntensity = bf.shankEnvIntensity;
          mat.needsUpdate = true;
        } else if (role === 'washer') {
          mat.userData.origColor = bf.washerColor;
          mat.userData.origMetalness = bf.washerMetalness;
          mat.userData.origRoughness = bf.washerRoughness;
          mat.userData.origEnvMapIntensity = bf.washerEnvIntensity;
          mat.needsUpdate = true;
        }
      }
    }

    this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public setEndPlateVariant(variant: EndPlateVariant): void {
    if (this.endPlateVariant === variant) return;
    this.endPlateVariant = variant;
    this.loadConnection(this.connectionId, true);
  }

  public setCameraMode(ortho: boolean): void {
    if (this.isOrtho === ortho) return;
    this.isOrtho = ortho;
    this.camAnim = null;

    const oldCam = this.activeCamera;
    const dist = Math.max(0.5, oldCam.position.distanceTo(this.controls.target));
    const tangent = Math.tan(THREE.MathUtils.degToRad(this.perspCamera.fov / 2)) / this.perspCamera.zoom;
    if (ortho) {
      this.orthoCamera.zoom = this.orthoCamera.top / (tangent * dist);
      this.orthoCamera.position.copy(oldCam.position);
      this.orthoCamera.quaternion.copy(oldCam.quaternion);
      this.orthoCamera.updateProjectionMatrix();
      this.activeCamera = this.orthoCamera;
    } else {
      const effectiveDist = this.orthoCamera.top / (this.orthoCamera.zoom * tangent);
      _camDir.subVectors(oldCam.position, this.controls.target).normalize();
      this.perspCamera.position.copy(this.controls.target).addScaledVector(_camDir, effectiveDist);
      this.perspCamera.lookAt(this.controls.target);
      this.activeCamera = this.perspCamera;
    }

    this.controls.object = this.activeCamera;
    this.isControlsUpdating = true;
    this.controls.update();
    this.isControlsUpdating = false;
    this.emitState();
    this.requestRender();
  }

  public setCameraPreset(view: CameraPreset): void {
    // Orbit around the joint instead of cutting through it on a preset change.
    const from = new THREE.Spherical().setFromVector3(_camDir.subVectors(this.activeCamera.position, this.controls.target));
    const offset = _camDir.subVectors(this.defaultCamPos, this.defaultTarget);
    if (view === 'front') offset.set(0, 0, 5.65);
    if (view === 'side') offset.set(5.65, 0, 0);
    if (view === 'top') offset.set(0, 5.65, 0.001);
    const to = new THREE.Spherical().setFromVector3(offset);
    const delta = to.theta - from.theta;
    to.theta = from.theta + Math.atan2(Math.sin(delta), Math.cos(delta));
    this.camAnim = { from, to, look: this.controls.target.clone(), zoom: this.orthoCamera.zoom, time: 0 };
    this.requestRender();
  }

  private clearBehavior(): void {
    this.showForceFlow = this.showStressZones = false;
    this.deformFactor = this.appliedDrift = 0;
  }

  private commitMotion(): void {
    this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public setExplodePct(pct: number, animate = false): void {
    this.clearBehavior();
    this.motion.explodeTo(THREE.MathUtils.clamp(pct / 100, 0, 1), animate && !this.reducedMotion);
    this.commitMotion();
  }

  public toggleAutoExplode(): void {
    this.clearBehavior();
    this.motion.toggleLoop();
    this.commitMotion();
  }

  public setShowCadLines(show: boolean): void {
    this.showCadLines = show;
    this.updateCadGuidelines();
    this.emitState();
    this.requestRender();
  }

  public setStep(stepIdx: number): void {
    const conn = getConnectionById(this.connectionId);
    this.clearBehavior();
    this.motion.select(clampStepIndex(conn, stepIdx), this.reducedMotion);
    this.showForceFlow = this.motion.step === this.motion.lastStep;
    this.commitMotion();
  }

  public stepNext(): void {
    const conn = getConnectionById(this.connectionId);
    if (this.motion.step < conn.steps.length - 1) {
      this.setStep(this.motion.step + 1);
    }
  }

  public stepPrev(): void {
    if (this.motion.step > 0) {
      this.setStep(this.motion.step - 1);
    }
  }

  public togglePlay(): void {
    this.motion.togglePlay();
    if (this.motion.playing && this.motion.step !== this.motion.lastStep) this.clearBehavior();
    this.commitMotion();
  }

  public setAnimSpeed(speed: number): void {
    this.animSpeed = Math.max(0.25, Math.min(3, speed));
  }

  private ensureBehaviorReady(): void {
    this.motion.assemble();
    this.refreshMaterials();
  }

  public setShowForceFlow(show: boolean): void {
    this.showForceFlow = show;
    if (show) this.ensureBehaviorReady();
    else this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public setShowStressZones(show: boolean): void {
    this.showStressZones = show;
    if (show) this.ensureBehaviorReady();
    else this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public setReverseLoad(rev: boolean): void {
    this.reverseLoad = rev;
    this.refreshMaterials();
    this.emitState();
    this.requestRender();
  }

  public setDeformPct(pct: number): void {
    const clamped = Math.max(0, Math.min(100, pct));
    this.deformFactor = clamped / 100;
    if (this.deformFactor > 0) this.ensureBehaviorReady();
    this.emitState();
    this.requestRender();
  }

  public prepareBehaviorTab(): void {
    this.ensureBehaviorReady();
    this.emitState();
    this.requestRender();
  }

  public getSnapshot(): EngineSnapshot {
    const conn = getConnectionById(this.connectionId);
    if (!this.partsSummaryCache) {
      this.partsSummaryCache = this.partsList.map((p) => ({
        id: p.id,
        category: p.category,
        nameFa: p.nameFa,
        nameEn: p.nameEn,
        std: p.std,
        roleFa: p.roleFa,
        roleEn: p.roleEn,
        noteFa: p.noteFa,
        noteEn: p.noteEn,
        visibleUser: p.visibleUser,
        structuralRole: p.structuralRole,
      }));
    }

    return {
      connectionId: this.connectionId,
      parts: this.partsSummaryCache,
      selectedPartId: this.selectedPartId,
      currentStep: this.motion.step,
      totalSteps: conn.steps.length,
      isPlaying: this.motion.playing,
      explodePct: Math.round(this.motion.explosion * 100),
      autoExplode: this.motion.looping,
      showCadLines: this.showCadLines,
      showGrid: this.showGrid,
      materialMode: this.materialMode,
      boltFinish: this.boltFinish,
      endPlateVariant: this.endPlateVariant,
      isOrtho: this.isOrtho,
      showForceFlow: this.showForceFlow,
      showStressZones: this.showStressZones,
      reverseLoad: this.reverseLoad,
      deformPct: Math.round(this.deformFactor * 100),
      arrowsActive: this.showForceFlow,
      hasBolts: this.hasBoltParts,
      isSoftwareGl: this.isSoftwareGl,
      contextLost: this.contextLost,
    };
  }

  private emitState(): void {
    if (this.disposed) return;
    this.onStateChange(this.getSnapshot());
  }

  // =========================================================================
  // ON-DEMAND RENDERING + SOFTWARE WEBGL PACING (ZERO IDLE GPU DRAIN!)
  // =========================================================================

  public requestRender(): void {
    if (this.disposed || this.contextLost) return;
    if (this.inTick) {
      this.renderRequestedInTick = true;
      return;
    }
    if (this.rafId !== null || this.paceTimerId !== null) return;
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private cancelScheduledFrame(): void {
    this.renderRequestedInTick = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.paceTimerId !== null) {
      window.clearTimeout(this.paceTimerId);
      this.paceTimerId = null;
    }
  }

  private scheduleNextFrame(): void {
    if (this.disposed || this.contextLost) return;
    if (this.rafId !== null || this.paceTimerId !== null) return;
    if (this.isSoftwareGl) {
      // Pace software WebGL cleanly after draw so the main thread stays interactive
      this.paceTimerId = window.setTimeout(() => {
        this.paceTimerId = null;
        if (!this.disposed && !this.contextLost && this.rafId === null) {
          this.rafId = requestAnimationFrame(this.tick);
        }
      }, 28);
    } else {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number): void => {
    this.rafId = null;
    if (this.disposed || this.contextLost) return;

    this.inTick = true;
    this.renderRequestedInTick = false;

    const dt = THREE.MathUtils.clamp((now - this.lastFrameTime) / 1000, 0, 0.12);
    this.lastFrameTime = now;
    const lerpAlpha = 1 - Math.exp(-9 * dt);
    let needsMoreFrames = false;

    if (this.motion.moving) {
      const step = this.motion.step;
      const playing = this.motion.playing;
      const position = this.motion.position;
      const explosion = this.motion.explosion;
      this.motion.advance(dt * this.animSpeed);
      if (step !== this.motion.step) this.showForceFlow = this.motion.step === this.motion.lastStep;
      if (this.motion.position !== position || this.motion.explosion !== explosion) {
        this.poseDirty = true;
        this.updateArrows();
      }
      const pct = Math.round(this.motion.explosion * 100);
      if (step !== this.motion.step || playing !== this.motion.playing ||
          (pct !== this.lastAutoEmitPct && (now - this.lastAutoEmitTime >= 60 || pct === 0 || pct === 100)) ||
          !this.motion.moving) {
        this.lastAutoEmitPct = pct;
        this.lastAutoEmitTime = now;
        this.emitState();
      }
      needsMoreFrames = this.motion.moving;
    }

    if (this.camAnim) {
      const camera = this.camAnim;
      camera.time += dt;
      const t = this.reducedMotion ? 1 : smoothstep(0, 0.68, camera.time);
      const { from, to } = camera;
      this.controls.target.lerpVectors(camera.look, this.defaultTarget, t);
      this.activeCamera.position.setFromSphericalCoords(
        THREE.MathUtils.lerp(from.radius, to.radius, t),
        THREE.MathUtils.lerp(from.phi, to.phi, t),
        THREE.MathUtils.lerp(from.theta, to.theta, t)
      ).add(this.controls.target);
      if (this.isOrtho) {
        this.orthoCamera.zoom = THREE.MathUtils.lerp(camera.zoom, 1, t);
        this.orthoCamera.updateProjectionMatrix();
      }
      if (t === 1) this.camAnim = null;
      else needsMoreFrames = true;
    }

    const drift = this.deformFactor * (this.reverseLoad ? 1 : -1);
    if (this.appliedDrift !== drift) {
      this.appliedDrift = this.reducedMotion || Math.abs(this.appliedDrift - drift) < 0.001
        ? drift : THREE.MathUtils.lerp(this.appliedDrift, drift, lerpAlpha);
      this.poseDirty = true;
      needsMoreFrames = true;
    }
    if (this.poseDirty) this.applyPose();

    _prevCamPos.copy(this.activeCamera.position);
    _prevTarget.copy(this.controls.target);
    this.isControlsUpdating = true;
    this.controls.update();
    this.isControlsUpdating = false;
    if (
      _prevCamPos.distanceToSquared(this.activeCamera.position) > 1e-7 ||
      _prevTarget.distanceToSquared(this.controls.target) > 1e-7
    ) {
      needsMoreFrames = true;
    }

    this.renderer.render(this.scene, this.activeCamera);

    this.inTick = false;
    if (needsMoreFrames || this.renderRequestedInTick) {
      this.renderRequestedInTick = false;
      this.scheduleNextFrame();
    }
  };

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelScheduledFrame();

    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.disposeCurrentModel();
    this.controls.dispose();
    this.envRT.dispose();
    this.edgeLineMat.dispose();
    disposeSharedPbrTextures(this.sharedTextures);

    this.gridHelper.geometry.dispose();
    if (Array.isArray(this.gridHelper.material)) {
      this.gridHelper.material.forEach((m) => m.dispose());
    } else {
      this.gridHelper.material.dispose();
    }
    this.shadowFloor.geometry.dispose();
    (this.shadowFloor.material as THREE.Material).dispose();

    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
