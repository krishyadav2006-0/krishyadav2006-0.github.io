// The 3D microchip on the first screen: a chip in the middle of a circuit, with signals running out of it.
import {
  AdditiveBlending, AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, EdgesGeometry, Group, InstancedMesh, LineBasicMaterial, LineSegments,
  Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NormalBlending, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Points, Scene, ShaderMaterial,
  SRGBColorSpace, Vector2, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const BLUE = new Color('#3f7bff'), VIOLET = new Color('#8f5fff'), CYAN = new Color('#5fe6f5');

/** Flat ribbons that leave the chip on all four sides, turn at 45 degrees and fade out. */
function circuit() {
  const pos: number[] = [], along: number[] = [], seed: number[] = [], index: number[] = [];
  const perSide = 13, half = .016;
  let random = 7;
  const next = () => { random = (random * 16807) % 2147483647; return random / 2147483647; };
  for (let side = 0; side < 4; side++) for (let i = 0; i < perSide; i++) {
    const lane = (i - (perSide - 1) / 2) * .27, sign = Math.sign(lane) || 1, id = next();
    const bend = .5 + Math.abs(lane) * .55 + next() * .4, jog = (.35 + Math.abs(lane) * .95) * (.7 + next() * .5);
    const points = [new Vector2(2.02, lane), new Vector2(2.02 + bend, lane), new Vector2(2.02 + bend + jog, lane + sign * jog), new Vector2(6.5 + next() * 4.5, lane + sign * jog)];
    let travelled = 0;
    for (let s = 0; s < points.length - 1; s++) {
      const a = points[s], b = points[s + 1], dir = b.clone().sub(a), length = dir.length();
      if (length < .01) continue;
      dir.normalize();
      const nx = -dir.y * half, ny = dir.x * half, start = pos.length / 3;
      for (const [p, d] of [[a, travelled], [b, travelled + length]] as const) for (const k of [1, -1]) {
        const x = p.x + nx * k, z = p.y + ny * k, angle = side * Math.PI / 2;
        pos.push(x * Math.cos(angle) - z * Math.sin(angle), 0, x * Math.sin(angle) + z * Math.cos(angle));
        along.push(d); seed.push(id);
      }
      index.push(start, start + 1, start + 2, start + 1, start + 3, start + 2);
      travelled += length;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  geometry.setAttribute('along', new BufferAttribute(new Float32Array(along), 1));
  geometry.setAttribute('seed', new BufferAttribute(new Float32Array(seed), 1));
  geometry.setIndex(index);
  return geometry;
}

/** The K on the glass lid. */
function monogram() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d')!;
  c.strokeStyle = '#fff'; c.lineWidth = 44; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(176, 126); c.lineTo(176, 386); c.moveTo(346, 126); c.lineTo(212, 256); c.lineTo(346, 386); c.stroke();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export type ChipScene = { setLight(light: boolean): void; dispose(): void };

export function startChip(canvas: HTMLCanvasElement, calm: boolean, light: boolean): ChipScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const scene = new Scene(), camera = new PerspectiveCamera(34, 1, .1, 60);
  const pmrem = new PMREMGenerator(renderer), room = new RoomEnvironment();
  const env = pmrem.fromScene(room, .04);
  scene.environment = env.texture;
  scene.environmentIntensity = .35;
  room.dispose(); pmrem.dispose();

  const world = new Group(), chip = new Group();
  scene.add(world);
  world.add(chip);

  // Circuit
  const wires = new ShaderMaterial({
    transparent: true, depthWrite: false, side: 2,
    uniforms: { time: { value: 0 }, dim: { value: .3 }, a: { value: BLUE }, b: { value: VIOLET }, c: { value: CYAN } },
    vertexShader: 'attribute float along; attribute float seed; varying float d; varying float s; void main(){ d=along; s=seed; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float time,dim; uniform vec3 a,b,c; varying float d; varying float s;
      void main(){ float head=fract(time*(.09+s*.12)+s*7.)*13.; float tail=smoothstep(head-1.5,head,d)*step(d,head);
      float fade=1.-smoothstep(3.,9.5,d); vec3 col=mix(a,b,step(.5,fract(s*5.)));
      gl_FragColor=vec4(mix(col,mix(col,c,.8),tail),(dim+tail*1.2)*fade);
      #include <colorspace_fragment>
      }`,
  });
  const board = new Mesh(circuit(), wires);
  board.position.y = -.2;
  world.add(board);

  // Body, pins and core
  const dark = new MeshStandardMaterial({ color: '#141824', metalness: .75, roughness: .34 });
  const body = new Mesh(new RoundedBoxGeometry(3.7, .3, 3.7, 4, .1), dark);
  chip.add(body);
  const pins = new InstancedMesh(new BoxGeometry(.34, .06, .12), new MeshStandardMaterial({ color: '#c3cce4', metalness: 1, roughness: .22 }), 52);
  const m = new Matrix4();
  for (let side = 0, n = 0; side < 4; side++) for (let i = 0; i < 13; i++, n++) {
    m.makeRotationY(-side * Math.PI / 2).multiply(new Matrix4().makeTranslation(1.95, -.1, (i - 6) * .27));
    pins.setMatrixAt(n, m);
  }
  chip.add(pins);
  const core = new ShaderMaterial({
    uniforms: { time: wires.uniforms.time, point: { value: new Vector2(.5, .5) }, a: { value: BLUE }, b: { value: VIOLET }, c: { value: CYAN } },
    vertexShader: 'varying vec2 p; void main(){ p=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float time; uniform vec2 point; uniform vec3 a,b,c; varying vec2 p;
      float h(vec2 v){ return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5); }
      void main(){ vec2 g=p*18., cell=floor(g), f=abs(fract(g)-.5); float r=h(cell);
      float on=pow(.5+.5*sin(time*(.5+r*1.6)+r*40.),3.); float near=smoothstep(.42,0.,distance(p,point));
      float tile=smoothstep(.43,.36,max(f.x,f.y)); vec3 col=mix(a,b,smoothstep(0.,1.,p.x*.6+p.y*.4)); col=mix(col,c,near*.8);
      gl_FragColor=vec4(vec3(.015,.02,.05)+col*tile*(.13+on*.75+near*1.1),1.);
      #include <colorspace_fragment>
      }`,
  });
  const die = new Mesh(new PlaneGeometry(2.5, 2.5), core);
  die.rotation.x = -Math.PI / 2;
  die.position.y = .156;
  chip.add(die);

  // Glass lid
  const lid = new Group();
  const pane = new RoundedBoxGeometry(2.9, .1, 2.9, 4, .05);
  const glass = new Mesh(pane, new MeshPhysicalMaterial({ color: '#b9ccff', metalness: 0, roughness: .06, transparent: true, opacity: .13, clearcoat: 1, envMapIntensity: 2.4 }));
  const rim = new LineSegments(new EdgesGeometry(new BoxGeometry(2.9, .1, 2.9)), new LineBasicMaterial({ color: '#a9c1ff', transparent: true, opacity: .6 }));
  const mark = new Mesh(new PlaneGeometry(1.9, 1.9), new MeshBasicMaterial({ map: monogram(), transparent: true, depthWrite: false }));
  mark.rotation.x = -Math.PI / 2;
  mark.position.y = .06;
  lid.add(glass, rim, mark);
  chip.add(lid);

  // Dust
  const count = innerWidth < 700 ? 220 : 520, dust = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) dust.set([(Math.random() - .5) * 20, Math.random() * 7 - .4, (Math.random() - .5) * 16], i * 3);
  const dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute('position', new BufferAttribute(dust, 3));
  const motes = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time: wires.uniforms.time, ratio: { value: 1 }, tint: { value: new Color('#9db8ff') } },
    vertexShader: 'uniform float time,ratio; varying float k; void main(){ vec3 q=position; q.y=mod(q.y+.4+time*.1,7.)-.4; q.x+=sin(time*.25+position.z*3.)*.18; vec4 v=modelViewMatrix*vec4(q,1.); k=smoothstep(0.,1.,q.y+.4)*smoothstep(6.6,5.,q.y); gl_PointSize=ratio*(20./-v.z); gl_Position=projectionMatrix*v; }',
    fragmentShader: 'uniform vec3 tint; varying float k; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(tint,smoothstep(.5,.1,r)*k*.6); }',
  });
  scene.add(new Points(dustGeometry, motes));

  scene.add(new AmbientLight('#8aa0ff', .5));
  const left = new PointLight(BLUE, 60), right = new PointLight(VIOLET, 60), top = new PointLight('#ffffff', 26);
  left.position.set(-4, 3, 2); right.position.set(4, 2.4, -2); top.position.set(0, 5, 3);
  scene.add(left, right, top);

  const setLight = (on: boolean) => {
    wires.blending = on ? NormalBlending : AdditiveBlending;
    wires.uniforms.dim.value = on ? .42 : .3;
    motes.uniforms.tint.value.set(on ? '#4a6fd8' : '#9db8ff');
    wires.needsUpdate = true;
    if (calm) draw(0);
  };

  let width = 0, height = 0;
  const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  const resize = () => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, width < 700 ? 1.5 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    motes.uniforms.ratio.value = ratio;
    camera.aspect = width / height;
    // On wide screens the chip sits right of the words, on narrow ones above them.
    const wide = width >= 1024;
    camera.position.set(0, 7.4, wide ? 9.6 : 11.5);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(width, height, wide ? -width * .235 : 0, wide ? -height * .02 : height * .29, width, height);
    camera.updateProjectionMatrix();
    const size = wide ? Math.min(1.12, width / height * .62) : Math.min(1, width / 610);
    world.scale.setScalar(size);
    if (calm) draw(0);
  };
  const move = (e: PointerEvent) => { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; };

  const born = performance.now();
  function draw(time: number) {
    const t = calm ? 12 : (time - born) / 1000, open = Math.min(1, Math.max(0, scrollY / (innerHeight || 1)));
    now.x += (aim.x - now.x) * .05; now.y += (aim.y - now.y) * .05;
    wires.uniforms.time.value = t;
    core.uniforms.point.value.set(.5 + now.x * .45, .5 - now.y * .45);
    const arrive = calm ? 1 : 1 - Math.pow(1 - Math.min(1, t / 2.2), 4);
    world.rotation.set(now.y * .13, .62 + now.x * .24 + open * .7 + (1 - arrive) * -1.6 + Math.sin(t * .22) * .06, 0);
    chip.position.y = Math.sin(t * .9) * .05;
    lid.position.y = .62 + Math.sin(t * .9 + 1) * .07 + open * 2.1 + (1 - arrive) * 3;
    lid.rotation.y = open * -.5;
    renderer.render(scene, camera);
  }

  let frame = 0, seen = true;
  const loop = (time: number) => { draw(time); frame = requestAnimationFrame(loop); };
  const play = () => { cancelAnimationFrame(frame); if (!calm && seen && !document.hidden) frame = requestAnimationFrame(loop); };
  const watcher = new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); });
  const sizer = new ResizeObserver(resize);
  watcher.observe(canvas); sizer.observe(canvas);
  document.addEventListener('visibilitychange', play);
  addEventListener('pointermove', move, { passive: true });
  setLight(light);
  resize();
  play();

  return {
    setLight,
    dispose() {
      cancelAnimationFrame(frame);
      watcher.disconnect(); sizer.disconnect();
      document.removeEventListener('visibilitychange', play);
      removeEventListener('pointermove', move);
      scene.traverse(o => { if (o instanceof Mesh || o instanceof Points || o instanceof LineSegments) { o.geometry.dispose(); [o.material].flat().forEach(x => x.dispose()); } });
      env.dispose(); renderer.dispose();
    },
  };
}
