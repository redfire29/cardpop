import * as THREE from 'three';
import {
  resolveThemeColors,
  type CardProject,
  type MotionPreset,
  type StageBg,
} from '../types/card';
import { CardTextureCompositor } from './CardTextureCompositor';
import {
  borderStyleToIndex,
  createCardHoloMaterial,
  foilTypeToIndex,
} from './shaders/cardHoloShader';

const CARD_WIDTH = 2.52;
const CARD_HEIGHT = CARD_WIDTH * (1056 / 756); // 3.52

export class CardSceneEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private compositor: CardTextureCompositor;

  private cardGroup: THREE.Group;
  private baseMesh: THREE.Mesh;
  private backMesh: THREE.Mesh;
  private fgMesh: THREE.Mesh;
  private uiMesh: THREE.Mesh;

  private baseTexture: THREE.CanvasTexture;
  private fgTexture: THREE.CanvasTexture;
  private uiTexture: THREE.CanvasTexture;

  private baseMat: THREE.ShaderMaterial;
  private fgMat: THREE.ShaderMaterial;
  private uiMat: THREE.MeshBasicMaterial;

  private targetTilt = new THREE.Vector2(0, 0);
  private currentTilt = new THREE.Vector2(0, 0);
  private autoMotion = false;
  private motionPreset: MotionPreset = 'figure8';
  private startTime = performance.now();
  private rafId: number | null = null;
  private disposed = false;

  private resizeObserver: ResizeObserver;
  private currentProject: CardProject | null = null;
  private updateSeq = 0;

  constructor(container: HTMLElement) {
    this.container = container;
    this.compositor = new CardTextureCompositor();

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.renderer.setSize(width, height);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    this.camera.position.set(0, 0, 7.15);

    // 貼圖建立
    this.baseTexture = this.makeCanvasTexture(this.compositor.baseCanvas);
    this.fgTexture = this.makeCanvasTexture(this.compositor.fgCanvas);
    this.uiTexture = this.makeCanvasTexture(this.compositor.uiCanvas);

    // 材質建立
    this.baseMat = createCardHoloMaterial(this.baseTexture, {
      clipRounded: true,
      applyHolo: true,
    });
    this.fgMat = createCardHoloMaterial(this.fgTexture, {
      clipRounded: false,
      applyHolo: false,
    });
    this.uiMat = new THREE.MeshBasicMaterial({
      map: this.uiTexture,
      transparent: true,
      depthWrite: false,
    });

    // 網格群組
    this.cardGroup = new THREE.Group();
    const planeGeo = new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT, 1, 1);

    this.baseMesh = new THREE.Mesh(planeGeo, this.baseMat);
    this.baseMesh.renderOrder = 1;

    // 背面實心微厚底板（避免角度大時看到透明邊緣）
    const backMat = new THREE.MeshBasicMaterial({
      color: 0x161224,
      side: THREE.BackSide,
    });
    this.backMesh = new THREE.Mesh(planeGeo, backMat);
    this.backMesh.position.z = -0.012;

    this.fgMesh = new THREE.Mesh(planeGeo, this.fgMat);
    this.fgMesh.renderOrder = 2;
    this.fgMesh.visible = false;

    this.uiMesh = new THREE.Mesh(planeGeo, this.uiMat);
    this.uiMesh.renderOrder = 3;
    this.uiMesh.position.z = 0.016;

    this.cardGroup.add(this.backMesh, this.baseMesh, this.fgMesh, this.uiMesh);
    this.scene.add(this.cardGroup);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    requestAnimationFrame(() => this.handleResize());
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!this.disposed && this.currentProject) {
          this.compositor.composeAll(this.currentProject);
          this.uiTexture.needsUpdate = true;
        }
      });
    }

    this.startLoop();
  }

  private makeCanvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  public handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    const baseZ = 6.7;
    this.camera.position.z =
      aspect < 0.82 ? baseZ * (0.82 / Math.max(0.45, aspect)) : baseZ;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public async updateProject(project: CardProject): Promise<void> {
    if (this.disposed) return;
    const seq = ++this.updateSeq;
    this.currentProject = project;
    await this.compositor.preloadImages(project);
    if (this.disposed || seq !== this.updateSeq) return;

    this.compositor.composeAll(project);
    this.baseTexture.needsUpdate = true;
    this.fgTexture.needsUpdate = true;
    this.uiTexture.needsUpdate = true;

    const foilIdx = foilTypeToIndex(project.foilType);
    const borderIdx = borderStyleToIndex(project.borderStyle);
    const isFullArt = project.layoutMode === 'full-art' ? 1.0 : 0.0;

    this.baseMat.uniforms.uFoilType.value = foilIdx;
    this.baseMat.uniforms.uIntensity.value = project.foilIntensity;
    this.baseMat.uniforms.uBorderStyle.value = borderIdx;
    this.baseMat.uniforms.uIsFullArt.value = isFullArt;

    const hasFg = Boolean(project.fgImage);
    this.fgMesh.visible = hasFg;
    if (hasFg) {
      const depth = project.parallaxDepth;
      const fgZ = 0.018 + depth * 0.14;
      this.fgMesh.position.z = fgZ;
      const popScale = project.popOut ? 1.0 + depth * 0.045 : 1.0;
      this.fgMesh.scale.set(popScale, popScale, 1);

      this.fgMat.uniforms.uFoilType.value = foilIdx;
      this.fgMat.uniforms.uIntensity.value = project.foilIntensity;
      this.fgMat.uniforms.uBorderStyle.value = 0.0;
      this.fgMat.uniforms.uIsFullArt.value = isFullArt;
      this.fgMat.uniforms.uClipRounded.value =
        project.popOut || project.layoutMode === 'framed' ? 0.0 : 1.0;
      this.fgMat.uniforms.uApplyHolo.value = project.holoOnForeground ? 1.0 : 0.0;

      this.uiMesh.position.z = fgZ + 0.014;
    } else {
      this.uiMesh.position.z = 0.016;
    }
  }

  public setTargetTilt(rx: number, ry: number): void {
    this.targetTilt.set(
      THREE.MathUtils.clamp(rx, -0.45, 0.45),
      THREE.MathUtils.clamp(ry, -0.45, 0.45)
    );
  }

  public resetTilt(): void {
    this.targetTilt.set(0, 0);
  }

  public setAutoMotion(enabled: boolean, preset: MotionPreset): void {
    this.autoMotion = enabled;
    this.motionPreset = preset;
    if (enabled) {
      this.startTime = performance.now();
    }
  }

  private computeMotionPose(
    phase: number, // 0..1 完整循環
    preset: MotionPreset
  ): { rx: number; ry: number; posY: number } {
    const t = phase * Math.PI * 2;
    switch (preset) {
      case 'sweep':
        return {
          rx: 0.08 * Math.cos(t),
          ry: 0.34 * Math.sin(t),
          posY: 0.03 * Math.sin(t * 2),
        };
      case 'float':
        return {
          rx: 0.16 * Math.sin(t),
          ry: 0.14 * Math.cos(t),
          posY: 0.07 * Math.sin(t),
        };
      case 'figure8':
      default:
        return {
          rx: 0.24 * Math.sin(t * 2),
          ry: 0.32 * Math.sin(t),
          posY: 0.035 * Math.cos(t * 2),
        };
    }
  }

  private applyPose(rx: number, ry: number, posY: number, timeSec: number): void {
    this.cardGroup.rotation.x = rx;
    this.cardGroup.rotation.y = ry;
    this.cardGroup.position.y = posY;

    this.baseMat.uniforms.uTilt.value.set(rx, ry);
    this.baseMat.uniforms.uTime.value = timeSec;
    this.fgMat.uniforms.uTilt.value.set(rx, ry);
    this.fgMat.uniforms.uTime.value = timeSec;
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);

      const elapsedSec = (performance.now() - this.startTime) / 1000;
      if (this.autoMotion) {
        const phase = (elapsedSec / 3.6) % 1;
        const pose = this.computeMotionPose(phase, this.motionPreset);
        this.currentTilt.set(pose.rx, pose.ry);
        this.applyPose(pose.rx, pose.ry, pose.posY, elapsedSec);
      } else {
        this.currentTilt.lerp(this.targetTilt, 0.14);
        this.applyPose(this.currentTilt.x, this.currentTilt.y, 0, elapsedSec);
      }

      this.renderer.render(this.scene, this.camera);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  /**
   * 供匯出器逐幀輸出精確進度畫面（含舞台背景與卡片陰影），並還原互動預覽尺寸
   */
  public renderDeterministicFrames(
    outCanvas: HTMLCanvasElement,
    stageBg: StageBg,
    preset: MotionPreset,
    phases: number[] | null, // null 代表擷取目前即時姿態（PNG 靜態）
    onFrame: (frameIndex: number) => void
  ): void {
    const outW = outCanvas.width;
    const outH = outCanvas.height;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;

    // 暫存原有狀態
    const prevSize = new THREE.Vector2();
    this.renderer.getSize(prevSize);
    const prevPixelRatio = this.renderer.getPixelRatio();
    const prevAspect = this.camera.aspect;
    const prevCamZ = this.camera.position.z;
    const prevPos = this.cardGroup.position.y;
    const prevRotX = this.cardGroup.rotation.x;
    const prevRotY = this.cardGroup.rotation.y;

    const aspect = outW / outH;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(outW, outH, false);
    this.camera.aspect = aspect;
    this.camera.position.z =
      aspect < 0.82 ? 5.95 * (0.82 / Math.max(0.5, aspect)) : 5.95;
    this.camera.updateProjectionMatrix();

    const themeHex = this.currentProject
      ? resolveThemeColors(
          this.currentProject.themeId,
          this.currentProject.customThemeColor
        ).primary
      : '#9B89FF';

    const drawSingle = (rx: number, ry: number, posY: number, timeSec: number) => {
      this.applyPose(rx, ry, posY, timeSec);
      this.renderer.render(this.scene, this.camera);

      outCtx.clearRect(0, 0, outW, outH);
      this.paintStageBackground(outCtx, outW, outH, stageBg, themeHex);

      // 非透明背景時加上柔和舞台陰影增加立體浮空感
      if (stageBg !== 'transparent') {
        outCtx.save();
        const shadowGrad = outCtx.createRadialGradient(
          outW * 0.5,
          outH * 0.905,
          outW * 0.04,
          outW * 0.5,
          outH * 0.905,
          outW * 0.38
        );
        shadowGrad.addColorStop(
          0,
          stageBg === 'solid-light' ? 'rgba(30,27,46,0.26)' : 'rgba(0,0,0,0.48)'
        );
        shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
        outCtx.fillStyle = shadowGrad;
        outCtx.beginPath();
        outCtx.ellipse(outW * 0.5, outH * 0.905, outW * 0.36, outH * 0.042, 0, 0, Math.PI * 2);
        outCtx.fill();
        outCtx.restore();
      }

      outCtx.drawImage(this.renderer.domElement, 0, 0, outW, outH);
    };

    if (phases === null) {
      drawSingle(
        this.currentTilt.x,
        this.currentTilt.y,
        0,
        (performance.now() - this.startTime) / 1000
      );
      onFrame(0);
    } else {
      phases.forEach((p, idx) => {
        const pose = this.computeMotionPose(p, preset);
        drawSingle(pose.rx, pose.ry, pose.posY, p * 3.6);
        onFrame(idx);
      });
    }

    // 還原預覽畫布尺寸
    this.renderer.setPixelRatio(prevPixelRatio);
    this.renderer.setSize(prevSize.x, prevSize.y, false);
    this.camera.aspect = prevAspect;
    this.camera.position.z = prevCamZ;
    this.camera.updateProjectionMatrix();
    this.applyPose(prevRotX, prevRotY, prevPos, (performance.now() - this.startTime) / 1000);
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * 單幀異步渲染準備與繪製（供 GIF / MP4 非阻塞迴圈使用）
   */
  public prepareExportViewport(width: number, height: number): () => void {
    const prevSize = new THREE.Vector2();
    this.renderer.getSize(prevSize);
    const prevPixelRatio = this.renderer.getPixelRatio();
    const prevAspect = this.camera.aspect;
    const prevCamZ = this.camera.position.z;
    const prevPos = this.cardGroup.position.y;
    const prevRotX = this.cardGroup.rotation.x;
    const prevRotY = this.cardGroup.rotation.y;

    const aspect = width / height;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = aspect;
    this.camera.position.z =
      aspect < 0.82 ? 5.95 * (0.82 / Math.max(0.5, aspect)) : 5.95;
    this.camera.updateProjectionMatrix();

    return () => {
      if (this.disposed) return;
      this.renderer.setPixelRatio(prevPixelRatio);
      this.renderer.setSize(prevSize.x, prevSize.y, false);
      this.camera.aspect = prevAspect;
      this.camera.position.z = prevCamZ;
      this.camera.updateProjectionMatrix();
      this.applyPose(
        prevRotX,
        prevRotY,
        prevPos,
        (performance.now() - this.startTime) / 1000
      );
      this.renderer.render(this.scene, this.camera);
    };
  }

  public renderSingleExportFrame(
    outCanvas: HTMLCanvasElement,
    stageBg: StageBg,
    preset: MotionPreset,
    phase: number
  ): void {
    const outW = outCanvas.width;
    const outH = outCanvas.height;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;

    const themeHex = this.currentProject
      ? resolveThemeColors(
          this.currentProject.themeId,
          this.currentProject.customThemeColor
        ).primary
      : '#9B89FF';

    const pose = this.computeMotionPose(phase, preset);
    this.applyPose(pose.rx, pose.ry, pose.posY, phase * 3.6);
    this.renderer.render(this.scene, this.camera);

    outCtx.clearRect(0, 0, outW, outH);
    this.paintStageBackground(outCtx, outW, outH, stageBg, themeHex);

    if (stageBg !== 'transparent') {
      outCtx.save();
      const shadowGrad = outCtx.createRadialGradient(
        outW * 0.5,
        outH * 0.905,
        outW * 0.04,
        outW * 0.5,
        outH * 0.905,
        outW * 0.38
      );
      shadowGrad.addColorStop(
        0,
        stageBg === 'solid-light' ? 'rgba(30,27,46,0.24)' : 'rgba(0,0,0,0.46)'
      );
      shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      outCtx.fillStyle = shadowGrad;
      outCtx.beginPath();
      outCtx.ellipse(outW * 0.5, outH * 0.905, outW * 0.36, outH * 0.042, 0, 0, Math.PI * 2);
      outCtx.fill();
      outCtx.restore();
    }

    outCtx.drawImage(this.renderer.domElement, 0, 0, outW, outH);
  }

  private paintStageBackground(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    stageBg: StageBg,
    themeHex: string
  ): void {
    if (stageBg === 'transparent') return;
    if (stageBg === 'solid-dark') {
      ctx.fillStyle = '#0D0B16';
      ctx.fillRect(0, 0, w, h);
      return;
    }
    if (stageBg === 'solid-light') {
      ctx.fillStyle = '#F7F6F3';
      ctx.fillRect(0, 0, w, h);
      return;
    }
    if (stageBg === 'theme-gradient') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#1B1633');
      g.addColorStop(0.5, themeHex);
      g.addColorStop(1, '#151126');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      return;
    }

    // dark-glow
    ctx.fillStyle = '#120F24';
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.48, w * 0.68);
    glow.addColorStop(0, `${themeHex}66`);
    glow.addColorStop(0.55, '#271E4D55');
    glow.addColorStop(1, 'rgba(18,15,36,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  /**
   * 產生輕量卡片正面縮圖 DataURL 供「我的卡冊」列表顯示
   */
  public captureThumbnailDataUrl(): string {
    const thumb = document.createElement('canvas');
    thumb.width = 240;
    thumb.height = 335;
    const ctx = thumb.getContext('2d');
    if (ctx) {
      ctx.drawImage(this.compositor.baseCanvas, 0, 0, 240, 335);
      ctx.drawImage(this.compositor.fgCanvas, 0, 0, 240, 335);
      ctx.drawImage(this.compositor.uiCanvas, 0, 0, 240, 335);
    }
    return thumb.toDataURL('image/webp', 0.85);
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver.disconnect();
    this.baseTexture.dispose();
    this.fgTexture.dispose();
    this.uiTexture.dispose();
    this.baseMat.dispose();
    this.fgMat.dispose();
    this.uiMat.dispose();
    this.baseMesh.geometry.dispose();
    (this.backMesh.material as THREE.Material).dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
