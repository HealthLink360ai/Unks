// Real-time 3D product viewer (Three.js). Framework-free so the same code runs in the
// Next.js site and the single-file prototype. Models are built in code from the brief's
// packaging direction; swap in photographed or modelled GLB files later without changing callers.

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Part = "coffee" | "tea" | "apron";

const COL = {
  green: "#1b3a2d",
  greenDark: "#142c22",
  burgundy: "#6b1f2a",
  gold: "#b8954f",
  goldText: "#d9bd84",
  ivory: "#f5f0e8",
};

export type Viewer = {
  dispose: () => void;
  turn: (radians: number) => void;
  reset: () => void;
};

const FONT = '"Cormorant Garamond", "Cormorant", Georgia, serif';
const SANS = '"DM Sans", system-ui, sans-serif';

let logoImg: HTMLImageElement | null = null;
async function loadLogo(src: string) {
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    await img.decode();
    logoImg = img;
  } catch {
    logoImg = null;
  }
}

/** Draws the brush-script logo centred at (cx, cy) with the given width; falls back to type. */
function drawLogo(c: CanvasRenderingContext2D, cx: number, cy: number, w: number, fallbackSize: number) {
  if (logoImg) {
    const h = (w * logoImg.naturalHeight) / logoImg.naturalWidth;
    c.drawImage(logoImg, cx - w / 2, cy - h / 2, w, h);
  } else {
    c.font = `italic 500 ${fallbackSize}px ${FONT}`;
    c.textAlign = "center";
    c.fillText("Unk\u2019s", cx, cy + fallbackSize / 3);
  }
}

async function fontsReady() {
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`italic 500 120px ${FONT}`),
        document.fonts.load(`500 24px ${SANS}`),
      ]),
      new Promise((r) => setTimeout(r, 1200)),
    ]);
  } catch {
    /* fall back to system fonts */
  }
}

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const chars = [...text];
  const width = chars.reduce((n, ch) => n + ctx.measureText(ch).width + spacing, -spacing);
  let cx = x - width / 2;
  for (const ch of chars) {
    ctx.fillText(ch, cx + ctx.measureText(ch).width / 2, y);
    cx += ctx.measureText(ch).width + spacing;
  }
}

function tinLabel(body: string, line: string) {
  return canvasTexture(768, 1024, (c) => {
    c.fillStyle = body;
    c.fillRect(0, 0, 768, 1024);
    c.strokeStyle = COL.goldText;
    c.lineWidth = 4;
    c.strokeRect(70, 120, 628, 784);
    c.lineWidth = 1.5;
    c.strokeRect(86, 136, 596, 752);
    c.fillStyle = COL.goldText;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    drawLogo(c, 384, 420, 380, 200);
    c.font = `500 30px ${SANS}`;
    spaced(c, line, 384, 640, 9);
    c.fillRect(334, 690, 100, 2);
    c.font = `italic 400 40px ${FONT}`;
    c.fillText("The Morning Ritual", 384, 770);
  });
}

function tinBack(body: string) {
  return canvasTexture(768, 1024, (c) => {
    c.fillStyle = body;
    c.fillRect(0, 0, 768, 1024);
    c.fillStyle = COL.goldText;
    c.textAlign = "center";
    c.font = `italic 400 64px ${FONT}`;
    c.fillText("Bring Unkle Home.", 384, 470);
    c.font = `500 26px ${SANS}`;
    spaced(c, "EAT. PLAY. HEAL.", 384, 560, 8);
  });
}

function bodyMaterial(color: string, map?: THREE.Texture) {
  return new THREE.MeshPhysicalMaterial({
    color: map ? "#ffffff" : color,
    map,
    metalness: 0.35,
    roughness: 0.38,
    clearcoat: 0.7,
    clearcoatRoughness: 0.25,
  });
}

function goldMaterial() {
  return new THREE.MeshPhysicalMaterial({ color: COL.gold, metalness: 1, roughness: 0.32, clearcoat: 0.3 });
}

function buildTin(kind: "coffee" | "tea") {
  // Painted metal reads lighter under studio light, so the 3D tea tin uses a deeper burgundy.
  const body = kind === "coffee" ? COL.green : "#4a121b";
  const line = kind === "coffee" ? "SIGNATURE COFFEE" : "SIGNATURE HIBISCUS TEA";
  const group = new THREE.Group();
  const W = 1.2, H = 1.6, D = 0.82;
  const plain = bodyMaterial(body);
  // BoxGeometry face order: +x, -x, +y, -y, +z (front), -z (back)
  const mats = [plain, plain, plain, plain, bodyMaterial(body, tinLabel(body, line)), bodyMaterial(body, tinBack(body))];
  const bodyMesh = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 5, 0.07), mats);
  bodyMesh.position.y = H / 2;
  bodyMesh.castShadow = true;
  group.add(bodyMesh);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(W + 0.06, 0.26, D + 0.06, 5, 0.06), goldMaterial());
  lid.position.y = H + 0.07;
  lid.castShadow = true;
  group.add(lid);
  const seam = new THREE.Mesh(
    new RoundedBoxGeometry(W + 0.065, 0.018, D + 0.065, 3, 0.008),
    new THREE.MeshStandardMaterial({ color: "#5a4423", metalness: 0.8, roughness: 0.5 }),
  );
  seam.position.y = H - 0.055;
  group.add(seam);
  return group;
}

function buildApron() {
  const group = new THREE.Group();
  // Bounds of the apron outline, in model units.
  const X0 = -0.82, X1 = 0.82, Y0 = -1.1, Y1 = 1.12;
  const W = X1 - X0, H = Y1 - Y0;
  const TW = 1024, TH = Math.round((1024 * H) / W);
  const tx = (x: number) => ((x - X0) / W) * TW;
  const ty = (y: number) => ((Y1 - y) / H) * TH;

  // The outline is drawn into the texture; pixels outside it are transparent (alphaTest),
  // so a finely divided plane can drape smoothly without faceting.
  const tex = canvasTexture(TW, TH, (c) => {
    c.beginPath();
    c.moveTo(tx(-0.36), ty(1.12));
    c.lineTo(tx(0.36), ty(1.12));
    c.quadraticCurveTo(tx(0.42), ty(0.62), tx(0.82), ty(0.42));
    c.lineTo(tx(0.78), ty(-1.02));
    c.quadraticCurveTo(tx(0), ty(-1.12), tx(-0.78), ty(-1.02));
    c.lineTo(tx(-0.82), ty(0.42));
    c.quadraticCurveTo(tx(-0.42), ty(0.62), tx(-0.36), ty(1.12));
    c.closePath();
    c.save();
    c.clip();
    c.fillStyle = COL.green;
    c.fillRect(0, 0, TW, TH);
    c.globalAlpha = 0.07;
    c.fillStyle = "#000";
    for (let y = 0; y < TH; y += 6) c.fillRect(0, y, TW, 2);
    for (let x = 0; x < TW; x += 6) c.fillRect(x, 0, 2, TH);
    c.globalAlpha = 1;
    c.fillStyle = COL.goldText;
    c.textAlign = "center";
    drawLogo(c, TW / 2, ty(0.6), 300, 120);
    c.setLineDash([14, 10]);
    c.strokeStyle = COL.goldText;
    c.lineWidth = 4;
    c.strokeRect(tx(-0.3), ty(-0.12), tx(0.3) - tx(-0.3), ty(-0.55) - ty(-0.12));
    c.beginPath();
    c.moveTo(TW / 2, ty(-0.12));
    c.lineTo(TW / 2, ty(-0.55));
    c.stroke();
    c.setLineDash([]);
    c.restore();
    // hemmed edge
    c.strokeStyle = COL.greenDark;
    c.lineWidth = 10;
    c.stroke();
  });

  const geo = new THREE.PlaneGeometry(W, H, 48, 64);
  geo.translate(0, (Y0 + Y1) / 2, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    // gentle curve across the body, slight lean at the hem, and soft vertical folds below the waist
    const fold = y < 0.3 ? 0.018 * Math.sin(x * 9) * (0.3 - y) : 0;
    p.setZ(i, -0.22 * x * x + (y < 0 ? 0.05 * y * y : 0) + fold);
  }
  geo.computeVertexNormals();
  const fabric = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
  const apron = new THREE.Mesh(geo, fabric);
  apron.castShadow = true;
  group.add(apron);

  const strapMat = new THREE.MeshStandardMaterial({ color: COL.greenDark, roughness: 0.85 });
  const neck = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, 1.1, -0.03),
    new THREE.Vector3(-0.26, 1.5, -0.12),
    new THREE.Vector3(0, 1.72, -0.16),
    new THREE.Vector3(0.26, 1.5, -0.12),
    new THREE.Vector3(0.3, 1.1, -0.03),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(neck, 48, 0.022, 10, false), strapMat));
  for (const side of [-1, 1]) {
    const tie = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.8, 0.4, -0.16),
      new THREE.Vector3(side * 0.95, 0.2, -0.22),
      new THREE.Vector3(side * 0.92, -0.25, -0.2),
      new THREE.Vector3(side * 0.98, -0.6, -0.16),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(tie, 40, 0.02, 8, false), strapMat));
    const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 12, 24), goldMaterial());
    grommet.position.set(side * 0.3, 1.06, -0.05);
    group.add(grommet);
  }
  group.position.y = 1.12;
  return group;
}

/** Mounts a viewer into `container`. Throws if WebGL is unavailable. */
export async function mountViewer(
  container: HTMLElement,
  parts: Part[],
  opts: { autoRotate?: boolean; label?: string; logoSrc?: string } = {},
): Promise<Viewer> {
  await Promise.all([fontsReady(), opts.logoSrc && !logoImg ? loadLogo(opts.logoSrc) : null]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", opts.label ?? "3D product view");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;

  scene.add(new THREE.HemisphereLight("#fff6e6", "#3a2a1c", 0.6));
  const key = new THREE.DirectionalLight("#fff1d6", 2.2);
  key.position.set(2.5, 4.5, 3.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight("#cdb27a", 0.8);
  rim.position.set(-3, 2.5, -3);
  scene.add(rim);

  const product = new THREE.Group();
  const spacing = 1.75;
  parts.forEach((part, i) => {
    const m = part === "apron" ? buildApron() : buildTin(part);
    m.position.x = (i - (parts.length - 1) / 2) * spacing;
    if (parts.length > 1) m.rotation.y = (i - (parts.length - 1) / 2) * -0.18;
    product.add(m);
  });
  scene.add(product);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const box = new THREE.Box3().setFromObject(product);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const fit = () => {
    const aspect = Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1);
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const distH = (size.y * 1.25) / (2 * Math.tan(vFov / 2));
    const distW = (Math.max(size.x, size.z) * 1.35) / (2 * Math.tan(vFov / 2) * aspect);
    return Math.max(distH, distW) + size.z;
  };
  const home = () => {
    const d = fit();
    camera.position.set(center.x + d * 0.32, center.y + d * 0.22, center.z + d * 0.92);
    controls.target.copy(center);
    controls.update();
  };

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.48;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  controls.autoRotate = (opts.autoRotate ?? true) && !reduce;
  controls.autoRotateSpeed = 1.1;
  let resumeTimer = 0;
  const pause = () => {
    controls.autoRotate = false;
    window.clearTimeout(resumeTimer);
  };
  const resume = () => {
    if ((opts.autoRotate ?? true) && !reduce) resumeTimer = window.setTimeout(() => (controls.autoRotate = true), 4000);
  };
  controls.addEventListener("start", pause);
  controls.addEventListener("end", resume);

  const resize = () => {
    const w = Math.max(container.clientWidth, 1), h = Math.max(container.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  home();
  const ro = new ResizeObserver(() => {
    resize();
  });
  ro.observe(container);

  // Only animate while the viewer is on screen.
  let visible = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    renderer.setAnimationLoop(visible ? loop : null);
  });
  io.observe(container);
  function loop() {
    controls.update();
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(loop);

  return {
    turn(radians: number) {
      pause();
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), radians);
      camera.position.copy(controls.target).add(offset);
      controls.update();
      resume();
    },
    reset() {
      home();
    },
    dispose() {
      window.clearTimeout(resumeTimer);
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const m = mesh.material as THREE.Material | THREE.Material[] | undefined;
        for (const mat of Array.isArray(m) ? m : m ? [m] : []) {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
