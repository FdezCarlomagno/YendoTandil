/**
 * Escena Three.js del globo de puntos. Se importa diferido y solo en dispositivos capaces.
 * Se renderiza a demanda: solo cuando algo cambia (giro inicial, transición entre paradas).
 */
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Color,
  Vector3,
  WebGLRenderer,
} from 'three';
import { gsap } from '../motion';
import { toXYZ } from './globe-dots';
import { STOPS, HOME } from '../../data/stops';

const DEG = Math.PI / 180;

const pointVertex = /* glsl */ `
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aScale;
  varying float vFacing;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(world.xyz);
    vFacing = dot(n, normalize(cameraPosition - world.xyz));
    gl_PointSize = uSize * aScale * uPixelRatio;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const pointFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vFacing;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.36, d) * mix(0.35, 1.0, smoothstep(0.0, 0.6, vFacing));
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`;

function pointsMaterial(color: string, size: number, pixelRatio: number) {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color(color) },
      uSize: { value: size },
      uPixelRatio: { value: pixelRatio },
      uOpacity: { value: 1 },
    },
    vertexShader: pointVertex,
    fragmentShader: pointFragment,
    transparent: true,
    depthWrite: false,
  });
}

function arcPoints(a: [number, number], b: [number, number], segments = 72) {
  const va = new Vector3(...toXYZ(a[0], a[1]));
  const vb = new Vector3(...toXYZ(b[0], b[1]));
  const angle = va.angleTo(vb);
  const lift = 0.08 + angle * 0.14;
  const pts: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    // slerp entre los dos puntos + altura en forma de arco
    const s = Math.sin(angle);
    const p = va
      .clone()
      .multiplyScalar(Math.sin((1 - t) * angle) / s)
      .add(vb.clone().multiplyScalar(Math.sin(t * angle) / s));
    p.setLength(1 + lift * Math.sin(Math.PI * t));
    pts.push(p.x, p.y, p.z);
  }
  return pts;
}

export function createGlobe(canvas: HTMLCanvasElement, dots: Float32Array) {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0, 4.15);

  const globe = new Group();
  scene.add(globe);

  // Oclusor invisible: tapa los puntos de atrás sin pintar color (se ve el fondo CSS).
  const occluder = new Mesh(new SphereGeometry(0.995, 48, 32), new MeshBasicMaterial({ colorWrite: false }));
  occluder.renderOrder = 0;
  globe.add(occluder);

  // Tierra como puntos
  const positions = new Float32Array((dots.length / 2) * 3);
  const scales = new Float32Array(dots.length / 2);
  for (let i = 0, j = 0; i < dots.length; i += 2, j++) {
    const [x, y, z] = toXYZ(dots[i], dots[i + 1]);
    positions.set([x, y, z], j * 3);
    scales[j] = 0.85 + ((j * 2654435761) % 100) / 400; // variación sutil y estable
  }
  const landGeo = new BufferGeometry();
  landGeo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  landGeo.setAttribute('aScale', new Float32BufferAttribute(scales, 1));
  const landMat = pointsMaterial('#0e1b3d', 3.1, pixelRatio);
  const land = new Points(landGeo, landMat);
  land.renderOrder = 1;
  globe.add(land);

  // Destinos
  const uniqueStops = STOPS.filter((s, i, arr) => arr.findIndex((o) => o.code === s.code) === i);
  const destPos: number[] = [];
  const destScale: number[] = [];
  uniqueStops.forEach((s) => {
    destPos.push(...toXYZ(s.lat, s.lng, 1.004));
    destScale.push(s.code === HOME.code ? 3.4 : 2.4);
  });
  const destGeo = new BufferGeometry();
  destGeo.setAttribute('position', new Float32BufferAttribute(destPos, 3));
  destGeo.setAttribute('aScale', new Float32BufferAttribute(destScale, 1));
  const dest = new Points(destGeo, pointsMaterial('#ff5a36', 4, pixelRatio));
  dest.renderOrder = 3;
  globe.add(dest);

  // Arcos Tandil → destino (se dibujan al llegar a cada parada)
  const arcs = new Map<string, { line: Line; mat: LineBasicMaterial; count: number }>();
  uniqueStops
    .filter((s) => s.code !== HOME.code)
    .forEach((s) => {
      const geo = new BufferGeometry();
      const pts = arcPoints([HOME.lat, HOME.lng], [s.lat, s.lng]);
      geo.setAttribute('position', new Float32BufferAttribute(pts, 3));
      geo.setDrawRange(0, 0);
      const mat = new LineBasicMaterial({ color: '#ff5a36', transparent: true, opacity: 0.95 });
      const line = new Line(geo, mat);
      line.renderOrder = 2;
      globe.add(line);
      arcs.set(s.code, { line, mat, count: pts.length / 3 });
    });

  const rot = { x: 0, y: 0 };
  let dirty = true;
  let spinning = false;

  function setSize(size: number) {
    renderer.setSize(size, size, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
    dirty = true;
  }

  function lookAt(lat: number, lng: number, duration = 1.4) {
    // Giro más corto posible en Y
    const targetY = -lng * DEG;
    let delta = (targetY - rot.y) % (Math.PI * 2);
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    // Centro entre el destino y Tandil en latitud para que el arco se vea entero
    const targetX = Math.max(-0.6, Math.min(0.6, ((lat + HOME.lat) / 2) * DEG));
    gsap.to(rot, {
      x: targetX,
      y: rot.y + delta,
      duration,
      ease: 'power3.inOut',
      overwrite: true,
      onUpdate: () => (dirty = true),
    });
  }

  function showStop(code: string) {
    arcs.forEach((a, k) => {
      gsap.to(a.mat, { opacity: k === code ? 0.95 : 0.28, duration: 0.6, onUpdate: () => (dirty = true) });
    });
    const arc = arcs.get(code);
    if (arc && arc.line.geometry.drawRange.count === 0) {
      const o = { n: 0 };
      gsap.to(o, {
        n: arc.count,
        duration: 1.6,
        delay: 0.3,
        ease: 'power2.inOut',
        onUpdate: () => {
          arc.line.geometry.setDrawRange(0, Math.round(o.n));
          dirty = true;
        },
      });
    }
  }

  function setSpin(on: boolean) {
    spinning = on;
  }

  // --- Arrastre con el mouse / dedo, con inercia al soltar ---
  const clampX = gsap.utils.clamp(-0.9, 0.9);
  const clampV = gsap.utils.clamp(-0.05, 0.05); // tope de inercia: un tirón brusco no lo revolea
  let dragging = false;
  let vel = { x: 0, y: 0 };
  function grab() {
    gsap.killTweensOf(rot);
    dragging = true;
    vel = { x: 0, y: 0 };
  }
  /** dx, dy en radianes */
  function dragBy(dx: number, dy: number) {
    rot.y += dx;
    rot.x = clampX(rot.x + dy);
    vel = { x: clampV(dy), y: clampV(dx) };
    dirty = true;
  }
  function release() {
    dragging = false;
    gsap.to(rot, {
      y: rot.y + vel.y * 14,
      x: clampX(rot.x + vel.x * 14),
      duration: 1.4,
      ease: 'power3.out',
      onUpdate: () => (dirty = true),
    });
  }

  let frame = 0;
  function tick() {
    if (document.hidden) return;
    // Giro en reposo a 30 fps: suficiente para algo tan lento y la mitad de trabajo.
    if (spinning && !dragging && ++frame % 2 === 0) {
      rot.y += 0.0032;
      dirty = true;
    }
    if (!dirty) return;
    globe.rotation.set(rot.x, rot.y, 0);
    renderer.render(scene, camera);
    dirty = false;
  }
  gsap.ticker.add(tick);

  // Vista inicial: Sudamérica con Tandil al frente
  rot.y = -(-59.13 + 18) * DEG;
  rot.x = -14 * DEG;

  return { setSize, lookAt, showStop, setSpin, grab, dragBy, release };
}
