import * as T from "three";
import {
  hex,
  water,
  dice,
  homes,
  shrines,
  owner,
  clamp,
  dist,
  around,
  at,
} from "./game.js";

const V = T.Vector3,
  pi = Math.PI,
  yOf = (h) => h * 0.36;
const cube = new T.BoxGeometry(),
  stone = new T.DodecahedronGeometry(1),
  leaf = new T.IcosahedronGeometry(1),
  facet = new T.OctahedronGeometry();
const prism = (a, b, n) => new T.CylinderGeometry(a, b, 1, n);
const col = prism(1, 1, 6),
  cone = prism(0.04, 1, 8),
  cap = prism(0.32, 1, 8),
  disk = prism(1, 1, 12);
const band = new T.TorusGeometry(1, 0.08, 5, 30);
const gold = 0xffce58,
  wood = 0x663827,
  ivory = 0xffe6aa;
const biomes = [
  [
    [0x90ba46, 0xacc94b, 0x9aca57, 0x79ad48],
    [0x11684f, 0x237e4a, 0x498f36, 0x98b931, 0xf48364],
    0xf7cb77,
  ],
  [
    [0xdead51, 0xefbc56, 0xe29b47, 0xca9f4b],
    [0x8e361d, 0xc44825, 0xf08921, 0xad612a, 0x7d8135],
    0xffda92,
  ],
  [
    [0xadd7ca, 0xd4e8d9, 0x9cc4bb, 0x92beae],
    [0x165868, 0x227e81, 0x276d6a, 0x557a87, 0x449487],
    0xcfdacd,
  ],
  [
    [0x697846, 0x8c9854, 0x886249, 0x788343],
    [0x712c34, 0xd6431b, 0xe47a29, 0x434a39, 0x87536c],
    0xc38d6c,
  ],
];
function batch() {
  let points = [],
    colors = [],
    normals = [],
    m = new T.Matrix4(),
    n = new T.Matrix3(),
    v = new V(),
    c = new T.Color(),
    q = new T.Quaternion(),
    e = new T.Euler();
  function add(geo, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    q.setFromEuler(e.set(rx, ry, rz, "YXZ"));
    m.compose(v.set(x, y, z), q, new V(w, h, d));
    n.getNormalMatrix(m);
    let a = geo.attributes,
      idx = geo.index;
    c.set(color);
    for (let i = 0; i < (idx ? idx.count : a.position.count); i++) {
      const j = idx ? idx.getX(i) : i;
      v.fromBufferAttribute(a.position, j).applyMatrix4(m);
      points.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, j).applyNormalMatrix(n);
      normals.push(v.x, v.y, v.z);
      colors.push(c.r, c.g, c.b);
    }
  }
  function mesh(material) {
    const g = new T.BufferGeometry();
    for (let [name, v] of [
      ["position", points],
      ["color", colors],
      ["normal", normals],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(v, 3));
    const o = new T.Mesh(g, material);
    o.castShadow = o.receiveShadow = true;
    return o;
  }
  return { add, mesh };
}
const std = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.95,
  flatShading: true,
});
const lit = new T.MeshBasicMaterial({ vertexColors: true });
const breeze = { value: 0 },
  meadow = std.clone();
meadow.onBeforeCompile = (shader) => {
  shader.uniforms.wind = breeze;
  shader.vertexShader =
    "uniform float wind;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n transformed.x+=0.019*sin(position.x*2.+wind*2.7+position.z)*max(0.,normal.y+.6);",
    );
};
const oceanVert = `
 varying vec2 v;
 void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const oceanFrag = `
 uniform float time;
 uniform float height;
 uniform float light;
 uniform sampler2D shore;
 varying vec2 v;
 float rand(vec2 p){return fract(sin(dot(mod(p,80.),vec2(13.45,72.23)))*24568.23);}
 float noise(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(rand(a),rand(a+vec2(1,0)),b.x),mix(rand(a+vec2(0,1)),rand(a+1.),b.x),b.y);
 }
 void main(){
 float t=time*.52;
 vec2 p=v+vec2(.045*sin(v.y*9.+t),.043*cos(v.x*8.-t));
 vec3 depth=texture2D(shore,p/32.+.5).rgb;
 float k=1.-smoothstep(.85,1.24,height);
 float d=max(depth.g* (1.-.24*smoothstep(1.7,2.4,height)),depth.r*k);
 float a=noise(p*.59+t*.04);
 float b=noise(p*vec2(4.,14.)+t);
 float rip=noise(p*vec2(1.65,7.)-t);
 float coast=d+.058*(b-.5)+.035*sin(t*3.+v.x*3.+v.y);
 float glow=max(.0,1.-length((v+vec2(3.,4.))*vec2(.068,.088)));
 vec3 c=mix(vec3(.021,.175,.273),vec3(.039,.482,.58),clamp(.24+a*.38+glow*.52-length(v)*.021,0.,1.));
 c+=vec3(.006,.07,.07)*rip;
 c=mix(c,vec3(.06,.746,.742),smoothstep(.035,.67,coast));
 c=mix(c,vec3(.52,.938,.801),smoothstep(.53,1.02,coast));
 float wave=smoothstep(.72,.86,coast)*(1.-smoothstep(.854,.97,coast));
 float froth=smoothstep(.795,.945,coast+.035*rip)+.27*wave;
 c=mix(c,vec3(.93,1.,.945),clamp(froth,0.,1.));
 c+=.26*smoothstep(.72,.94,b)*smoothstep(.51,.8,rip);
 c+=vec3(.22,.234,.144)*smoothstep(.46,.93,rip*b)*glow;
 c*=mix(vec3(.37,.46,.61),vec3(1.),light);
 gl_FragColor=vec4(c,1.);
 }`;
function coastMap() {
  let c = document.createElement("canvas");
  c.width = c.height = 768;
  let ctx = c.getContext("2d"),
    texture = new T.CanvasTexture(c);
  texture.flipY = false;
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = 88;
  function paint(g) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 768, 768);
    ctx.globalCompositeOperation = "lighten";
    for (let h of [1, 2]) {
      let b = stamp.getContext("2d"),
        f = b.createRadialGradient(44, 44, 0, 44, 44, 44),
        rgb = h === 1 ? "255,0,0" : "0,255,0";
      for (let [n, a] of [
        [0, 1],
        [0.27, 1],
        [0.33, 0.79],
        [0.5, 0.51],
        [1, 0],
      ])
        f.addColorStop(n, "rgba(" + rgb + "," + a + ")");
      b.clearRect(0, 0, 88, 88);
      b.fillStyle = f;
      b.fillRect(0, 0, 88, 88);
      for (let { id, x, z } of hex)
        if (Math.min(g.tiles[id].h, 2) === h)
          ctx.drawImage(stamp, 340 + x * 24, 340 + z * 24);
    }
    ctx.globalCompositeOperation = "source-over";
    texture.needsUpdate = true;
  }
  return { texture, paint };
}
function ground(g, palette, detail) {
  const land = batch(),
    light = batch(),
    plants = batch(),
    a = land.add,
    l = light.add,
    f = plants.add;
  const [grass, trees, sand] = biomes[g.climate],
    stoneColor = g.climate === 3 ? 0x51404a : 0xaa6745;
  function tree(x, y, z, k, r) {
    const hue = trees[Math.floor(r() * trees.length)],
      w = k * 0.23;
    a(col, wood, x, y + 0.31 * k, z, 0.05 * k, 0.65 * k, 0.05 * k);
    if (g.climate === 2 || r() < 0.52) {
      for (let j = 0; j < 3; j++)
        a(
          cone,
          j === 2 && g.climate === 2 ? 0xf9fcf6 : hue,
          x,
          y + k * (0.48 + j * 0.21),
          z,
          w * (1.22 - j * 0.2),
          k * 0.54,
          w * (1.22 - j * 0.2),
          0,
          j,
        );
    } else {
      a(
        leaf,
        hue,
        x,
        y + k * 0.65,
        z,
        w * 1.41,
        k * 0.39,
        w * 1.33,
        0.1,
        r() * 2,
        0.15,
      );
      a(
        leaf,
        hue,
        x - w * 0.73,
        y + k * 0.81,
        z + w * 0.15,
        w,
        k * 0.27,
        w,
        0.25,
        r() * 2,
        0.36,
      );
    }
  }
  function house(x, y, z, size, s, big) {
    const roof = palette[s],
      wall = s === 0 ? 0xffdda1 : 0xffc19b;
    function part(geo, c, u, v, w, i, j, k, ry = 0, rz = 0, shine = false) {
      (shine ? l : a)(
        geo,
        c,
        x + u * size,
        y + v * size,
        z + w * size,
        i * size,
        j * size,
        k * size,
        0,
        ry,
        rz,
      );
    }
    part(col, wood, 0, 0.048, 0, 0.335, 0.1, 0.335);
    part(col, wall, 0, 0.25, 0, 0.3, 0.41, 0.3);
    part(col, wood, 0, 0.42, 0, 0.32, 0.052, 0.32);
    part(cap, roof, 0, 0.6, 0, 0.42, 0.34, 0.42, 0.28);
    part(cone, big ? gold : roof, 0, 0.813, 0, 0.155, 0.16, 0.155, 0.28);
    part(col, wood, -0.18, 0.71, -0.1, 0.053, 0.29, 0.053);
    part(cube, wood, 0, 0.18, 0.27, 0.12, 0.28, 0.08);
    for (let side of [-1, 1]) {
      part(
        cube,
        wood,
        side * 0.174,
        0.264,
        0.216,
        0.122,
        0.16,
        0.051,
        side * 0.65,
      );
      part(
        cube,
        0xffcf5a,
        side * 0.18,
        0.268,
        0.226,
        0.083,
        0.103,
        0.057,
        side * 0.65,
        0,
        true,
      );
      part(
        cube,
        0xffc15e,
        side * 0.27,
        0.26,
        -0.04,
        0.074,
        0.108,
        0.103,
        0,
        0,
        true,
      );
    }
    if (big) {
      part(col, wood, 0, 1, 0, 0.023, 0.55, 0.023);
      part(cube, roof, 0.151, 1.2, 0, 0.3, 0.134, 0.021);
      part(facet, gold, 0, 1.32, 0, 0.05, 0.08, 0.05);
    }
  }
  for (let { id: i, x, z, near } of hex) {
    let t = g.tiles[i],
      h = t.h,
      y = yOf(h),
      r = dice(g.seed + i * 34673);
    if (!h) continue;
    let c =
      h === 1
        ? sand
        : h >= 5
          ? 0x989593
          : grass[Math.floor(r() * grass.length)];
    if (t.effect === "mud") c = 0xa96030;
    if (t.effect === "lava") c = 0x3e3341;
    if (t.effect === "spring") c = 0x60b885;
    const depth =
      near.length === 6 ? Math.min(...near.map((j) => g.tiles[j].h)) : 0;
    if (depth < h) {
      a(col, stoneColor, x, (y - 0.16) / 2, z, 0.575, y - 0.16, 0.575);
      a(col, h > 2 ? 0xdfa658 : sand, x, y - 0.144, z, 0.578, 0.14, 0.578);
      if (h >= 3) a(col, 0x764d3f, x, y - 0.279, z, 0.578, 0.062, 0.578);
    }
    a(col, c, x, y - 0.046, z, 0.579, 0.092, 0.579);
    if (t.road || t.field >= 0) {
      a(disk, 0xe6b16a, x, y + 0.006, z, 0.152, 0.014, 0.152);
      for (let j of near)
        if (g.tiles[j].road && g.tiles[j].h === h) {
          const dx = hex[j].x - x,
            dz = hex[j].z - z;
          a(
            cube,
            0xe7b969,
            x + dx * 0.25,
            y + 0.008,
            z + dz * 0.25,
            0.142,
            0.017,
            0.511,
            0,
            Math.atan2(dx, dz),
          );
        }
    }
    const holy = shrines.indexOf(i);
    if (holy >= 0) {
      let team = owner(g.flames[holy]),
        glow = team < 0 ? 0xffd568 : palette[team];
      a(disk, 0x445661, x, y + 0.068, z, 0.412, 0.12, 0.412);
      a(disk, 0xfde5aa, x, y + 0.15, z, 0.326, 0.07, 0.326);
      for (let side of [-1, 1]) {
        a(
          col,
          0x374b53,
          x + side * 0.245,
          y + 0.45,
          z,
          0.074,
          0.65,
          0.074,
          0,
          0,
          -side * 0.22,
        );
        a(facet, gold, x + side * 0.324, y + 0.835, z, 0.1, 0.22, 0.1);
      }
      l(band, glow, x, y + 0.78, z, 0.425, 0.425, 0.425);
      l(facet, glow, x, y + 0.79, z, 0.183, 0.36, 0.183);
      l(facet, 0xfff9d1, x, y + 0.82, z + 0.109, 0.082, 0.182, 0.098);
      for (let j = 0; j < 7; j++)
        l(
          disk,
          glow,
          x + 0.36 * Math.sin(j * 0.897),
          y + 0.149,
          z + 0.36 * Math.cos(j * 0.897),
          0.027,
          0.04,
          0.027,
        );
      continue;
    }
    if (t.house >= 0)
      house(
        x,
        y,
        z,
        homes.includes(i) ? 1.21 : 0.73 + r() * 0.19,
        t.house,
        homes.includes(i),
      );
    else if (t.field >= 0) {
      a(cube, 0x905232, x, y + 0.034, z, 0.67, 0.066, 0.619);
      for (let j = -2; j <= 2; j++) {
        a(cube, 0xe6a43b, x + j * 0.13, y + 0.075, z, 0.079, 0.12, 0.61);
        if (detail)
          for (let k = -2; k <= 2; k++)
            f(
              cone,
              0xffdf55,
              x + j * 0.13,
              y + 0.165,
              z + k * 0.12,
              0.046,
              0.2,
              0.043,
              0.15,
              0,
              -0.17,
            );
      }
      for (let d of [-0.32, 0.32])
        a(cube, wood, x + d, y + 0.12, z + 0.31, 0.05, 0.24, 0.05);
      a(cube, ivory, x, y + 0.158, z + 0.31, 0.69, 0.038, 0.03);
    } else if (!t.road && h >= 2 && Math.abs(z) > 0.2 && t.effect !== "lava") {
      if (h >= 5 || r() < 0.14) {
        for (let j = 0; j < 3; j++)
          a(
            leaf,
            j === 0 ? 0x757274 : 0xa6a49b,
            x + r() * 0.48 - 0.24,
            y + 0.05,
            z + r() * 0.4 - 0.2,
            0.24 + r() * 0.17,
            0.08 + r() * 0.44,
            0.27,
            r(),
            r(),
            0.12,
          );
      } else if (
        r() < 0.74 &&
        (!shrines.some((k) => dist(i, k) === 1) || z < -0.5)
      ) {
        tree(x, y, z, 0.66 + r() * 0.81, r);
        if (r() < 0.56) tree(x + 0.25, y, z + 0.23, 0.42 + r() * 0.32, r);
      }
    }
    if (t.effect === "lava" || t.effect === "spring") {
      for (let j = 0; j < 7; j++)
        l(
          leaf,
          t.effect === "lava" ? (j % 2 ? 0xff4e18 : gold) : 0x50eaff,
          x + r() * 0.5 - 0.25,
          y + 0.036,
          z + r() * 0.5 - 0.25,
          0.22,
          0.086,
          0.16,
          0,
          r() * 5,
        );
    }
    for (let j = 0; j < (detail ? 9 : 3); j++) {
      let k = r() * 6.28,
        dx = Math.sin(k) * 0.405,
        dz = Math.cos(k) * 0.405;
      if (h === 1) {
        if (r() < 0.32)
          a(leaf, 0xe1aa70, x + dx, y + 0.012, z + dz, 0.052, 0.036, 0.056);
        continue;
      }
      f(
        facet,
        j % 2 ? 0xd4d959 : 0x639434,
        x + dx,
        y + 0.064,
        z + dz,
        0.026,
        0.067 + r() * 0.046,
        0.035,
        0.15,
        k,
        0.22,
      );
      if (r() < 0.22)
        f(
          leaf,
          r() < 0.5 ? ivory : 0xff9859,
          x + dx,
          y + 0.12,
          z + dz,
          0.039,
          0.037,
          0.039,
        );
    }
    if (depth === 0 && h === 2 && !t.road && t.house < 0 && i % 4 === 0) {
      let j = near.find((k) => !g.tiles[k].h);
      if (j !== undefined) {
        const dx = hex[j].x - x,
          dz = hex[j].z - z,
          dir = Math.atan2(dx, dz);
        for (let u = 0.36; u < 1.24; u += 0.13)
          a(
            cube,
            0x9f6137,
            x + dx * u,
            y - 0.041,
            z + dz * u,
            0.38,
            0.077,
            0.117,
            0,
            dir,
          );
        for (let sign of [-0.17, 0.17])
          a(
            col,
            wood,
            x + dx * 1.12 + dz * sign,
            y * 0.56,
            z + dz * 1.12 - dx * sign,
            0.039,
            y + 0.19,
            0.039,
          );
      }
    }
  }
  const r = dice(g.seed);
  for (let j = 0; j < 39; j++) {
    const sign = j % 2 ? 1 : -1,
      x = sign * (6 + r() * 8),
      z = (j % 4 < 2 ? 1 : -1) * (6.6 + r() * 1.7);
    const k = 0.08 + r() * 0.51;
    a(stone, 0x526265, x, 0.12, z, k, k * 1.33, k * 0.82, r(), r());
  }
  return [land.mesh(std), plants.mesh(meadow), light.mesh(lit)];
}

export function createView(canvas, prefs) {
  let renderer;
  try {
    if (!prefs.simple)
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch {}
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 180);
  const world = new T.Group(),
    actors = new T.Group(),
    decor = new T.Group();
  const sun = new T.DirectionalLight(0xffe6bc, 2.14),
    sky = new T.HemisphereLight(0xfff9f0, 0xace2f7, 1.57);
  scene.add(sun, sky, world, actors, decor);
  sun.position.set(-7, 12, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 11,
    bottom: -11,
    near: 0.1,
    far: 36,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00043;
  sun.shadow.normalBias = 0.021;
  const shore = coastMap();
  const uniforms = {
    time: { value: 0 },
    height: { value: 0 },
    shore: { value: shore.texture },
    light: { value: 1 },
  };
  const sea = new T.Mesh(
    new T.PlaneGeometry(145, 145).rotateX(-pi / 2),
    new T.ShaderMaterial({
      vertexShader: oceanVert,
      fragmentShader: oceanFrag,
      uniforms,
    }),
  );
  scene.add(sea);
  let ctx;
  if (!renderer) ctx = canvas.getContext("2d");
  else renderer.shadowMap.type = T.PCFSoftShadowMap;
  let w,
    h,
    scale,
    last = "",
    order = [],
    palette,
    swarm = [],
    angle = -0.31,
    zoom = 1,
    panX = 0,
    panZ = 0,
    alt = 0.76,
    heading = 0;
  const pos = new V();
  function project(x, y, z) {
    pos.set(x, y, z).project(camera);
    return [((1 + pos.x) * w) / 2, ((1 - pos.y) * h) / 2];
  }
  function resize() {
    const ratio = Math.min(prefs.lite ? 1 : 1.75, devicePixelRatio);
    w = innerWidth;
    h = innerHeight;
    if (renderer) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      renderer.shadowMap.enabled = !prefs.lite;
    } else {
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    arrange();
  }
  function arrange() {
    heading = angle + (w < h * 0.83 ? -pi * 0.36 : 0);
    scale =
      Math.min(
        w / (w < h * 0.83 ? 16.8 : 23.6),
        h / (w < h * 0.83 ? 21 : 15.2),
      ) * zoom;
    const dx = Math.sin(heading),
      dz = Math.cos(heading);
    const cy = 0.59 - (h < 440 ? 36 : w < h * 0.83 ? 5 : 24) / scale;
    camera.position.set(
      panX + dx * 42,
      cy + Math.tan(alt) * 42,
      panZ + dz * 42,
    );
    camera.lookAt(panX, cy, panZ);
    Object.assign(camera, {
      left: -w / 2 / scale,
      right: w / 2 / scale,
      top: h / 2 / scale,
      bottom: -h / 2 / scale,
    });
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    order = hex.slice().sort((a, b) => (a.x - b.x) * dx + (a.z - b.z) * dz);
  }
  function move(rot, factor, u = 0, v = 0, tilt = 0) {
    angle += rot;
    zoom = clamp(zoom * factor, 0.6, 3.8);
    alt = clamp(alt + tilt, 0.47, 1.29);
    let x = u / scale,
      z = v / scale / Math.sin(alt);
    panX = clamp(panX - Math.cos(heading) * x - Math.sin(heading) * z, -11, 11);
    panZ = clamp(panZ + Math.sin(heading) * x - Math.cos(heading) * z, -7, 7);
    arrange();
  }
  function reset() {
    zoom = 1;
    angle = -0.31;
    alt = 0.76;
    panX = panZ = 0;
    arrange();
  }
  function center(i) {
    panX = hex[i].x;
    panZ = hex[i].z;
    arrange();
  }
  function level(g, i) {
    return yOf(Math.max(g.tiles[i].h, water(g)));
  }
  function point(g, i, lift = 0) {
    return project(hex[i].x, level(g, i) + lift, hex[i].z);
  }
  function polygon(g, i, s = 0.572, lift = 0.016) {
    return Array.from({ length: 6 }, (_, j) =>
      project(
        hex[i].x + s * Math.sin((j * pi) / 3),
        level(g, i) + lift,
        hex[i].z + s * Math.cos((j * pi) / 3),
      ),
    );
  }
  function pick(g, x, y) {
    let best = -1,
      score = Infinity;
    for (let { id: i } of order) {
      const [u, v] = point(g, i);
      let a = (x - u) / scale,
        b = (y - v) / scale / Math.sin(alt);
      let rx = Math.abs(a * Math.cos(heading) + b * Math.sin(heading)),
        rz = Math.abs(-a * Math.sin(heading) + b * Math.cos(heading));
      if (rx <= 0.501 && rz + rx * 0.577 <= 0.578) best = i;
    }
    for (let i of shrines) {
      let [u, v] = point(g, i, 0.65);
      if (Math.hypot(u - x, v - y) < scale * 0.305) best = i;
    }
    if (best === -1)
      for (let { id: i } of order) {
        let [u, v] = point(g, i),
          d = Math.hypot(x - u, y - v);
        if (d < score && d < scale * 0.78) {
          best = i;
          score = d;
        }
      }
    return best;
  }
  function rebuild(g) {
    for (const item of [...world.children]) {
      item.geometry.dispose();
      world.remove(item);
    }
    shore.paint(g);
    world.add(...ground(g, palette, !prefs.lite));
    if (swarm.length && swarm[0].color === palette[0]) return;
    for (let o of [...actors.children]) {
      o.traverse((child) => child.geometry?.dispose());
      actors.remove(o);
    }
    swarm = [];
    for (let s = 0; s < 2; s++)
      for (let n = 0; n < 16; n++) {
        const body = batch(),
          feet = batch(),
          o = new T.Group(),
          k = palette[s];
        body.add(cap, k, 0, 0.142, 0, 0.102, 0.164, 0.1);
        body.add(stone, 0xffdb9c, 0, 0.264, 0, 0.094, 0.093, 0.092);
        body.add(disk, n ? wood : gold, 0, 0.323, 0, 0.132, 0.029, 0.132);
        body.add(cone, n ? k : gold, 0, 0.389, 0, 0.109, 0.13, 0.105);
        for (let j of [-1, 1]) {
          body.add(
            leaf,
            0x331c16,
            j * 0.039,
            0.271,
            0.082,
            0.014,
            0.017,
            0.012,
          );
          body.add(
            col,
            ivory,
            j * 0.081,
            0.156,
            0,
            0.026,
            0.097,
            0.022,
            0,
            0,
            j * 0.41,
          );
        }
        if (!n) {
          body.add(col, wood, 0.141, 0.233, 0, 0.013, 0.45, 0.013);
          body.add(facet, gold, 0.141, 0.46, 0, 0.068, 0.123, 0.068);
          o.scale.setScalar(1.25);
        }
        feet.add(col, wood, 0, -0.045, 0, 0.032, 0.093, 0.033);
        let torso = body.mesh(std),
          foot = feet.mesh(std),
          other = foot.clone();
        o.add(torso, foot, other);
        actors.add(o);
        swarm.push({ o, torso, foot, other, color: k });
      }
  }
  const gulls = [],
    boats = [];
  for (let j = 0; j < 7; j++) {
    const b = batch();
    b.add(facet, 0xfff8dd, 0.106, 0, 0, 0.158, 0.018, 0.064, 0, 0.12, 0.19);
    b.add(facet, 0xfff8dd, -0.106, 0, 0, 0.158, 0.018, 0.064, 0, -0.12, -0.19);
    b.add(facet, 0xfff8dd, 0, 0, 0, 0.048, 0.057, 0.127);
    let o = b.mesh(std);
    decor.add(o);
    gulls.push(o);
  }
  for (let j = 0; j < 3; j++) {
    let b = batch();
    b.add(stone, wood, 0, 0, 0, 0.23, 0.123, 0.53);
    b.add(stone, ivory, 0, 0.064, 0, 0.204, 0.082, 0.433);
    b.add(col, wood, 0, 0.4, 0, 0.022, 0.78, 0.022);
    b.add(
      facet,
      j % 2 ? 0xf9b348 : 0xfff0ce,
      0,
      0.452,
      0.144,
      0.083,
      0.392,
      0.179,
    );
    let o = b.mesh(std);
    decor.add(o);
    boats.push(o);
  }
  function actor(g, s, n, inter, t) {
    let u = g.teams[s].people[n],
      p = hex[u.from],
      q = hex[u.i],
      a = u.i === u.from ? 1 : inter;
    const onStone = shrines.includes(u.i);
    const offset = onStone ? (s ? 1 : -1) * (0.18 + n * 0.224) : n * 2.4;
    const r = onStone ? 0.47 + (n % 2) * 0.128 : 0.108 + 0.021 * n;
    let x = p.x + (q.x - p.x) * a + Math.sin(offset) * r,
      z = p.z + (q.z - p.z) * a + Math.cos(offset) * r;
    let y = level(g, p.id) * (1 - a) + level(g, q.id) * a;
    return {
      x,
      z,
      y,
      rot:
        u.i === u.from ? 0.33 * Math.cos(n) : Math.atan2(q.x - p.x, q.z - p.z),
      walk: u.i === u.from ? 0 : Math.sin(t * 13 + n),
    };
  }
  const css = (n) => "#" + n.toString(16).padStart(6, "0");
  function basic(g, inter, t, day) {
    let c = ctx;
    function shape(pts, colour) {
      c.fillStyle = colour;
      c.beginPath();
      for (let [x, y] of pts) c.lineTo(x, y);
      c.closePath();
      c.fill();
    }
    function dot(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, pi * 2);
      c.fill();
    }
    let grad = c.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w);
    grad.addColorStop(0, "#23b4b1");
    grad.addColorStop(1, "#06485b");
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    for (let { id, x, z } of order) {
      let tile = g.tiles[id],
        height = tile.h;
      let [u, v] = point(g, id),
        k = scale;
      if (height <= water(g)) {
        if (height) shape(polygon(g, id, 0.577), "#43c5b7");
        continue;
      }
      let top = polygon(g, id, 0.584),
        base = polygon(g, id, 0.584, yOf(water(g) - height));
      for (let j = 0; j < 6; j++)
        shape(
          [base[j], base[(j + 1) % 6], top[(j + 1) % 6], top[j]],
          j % 2 ? "#a46740" : "#c68952",
        );
      shape(
        top,
        css(height === 1 ? biomes[g.climate][2] : biomes[g.climate][0][id % 4]),
      );
      if (tile.road) dot(u, v, k * 0.157, "#f8cb88");
      if (tile.field >= 0)
        for (let j = -2; j < 3; j++) {
          c.fillStyle = "#ffcb38";
          c.fillRect(u + j * k * 0.11, v - k * 0.18, k * 0.076, k * 0.41);
        }
      if (tile.house >= 0) {
        c.fillStyle = "#ffdf98";
        c.fillRect(u - k * 0.24, v - k * 0.33, k * 0.48, k * 0.34);
        shape(
          [
            [u - k * 0.37, v - k * 0.32],
            [u, v - k * 0.76],
            [u + k * 0.37, v - k * 0.32],
          ],
          css(palette[tile.house]),
        );
      } else if (shrines.includes(id)) {
        let m = owner(g.flames[shrines.indexOf(id)]);
        dot(u, v - 0.3 * k, 0.36 * k, "#2e4445");
        dot(u, v - 0.3 * k, 0.24 * k, m < 0 ? "#ffcd58" : css(palette[m]));
      } else if (height >= 2 && !tile.road && tile.field < 0 && id % 3)
        dot(u, v - 0.165 * k, 0.25 * k, css(biomes[g.climate][1][id % 5]));
      if (tile.effect)
        dot(
          u,
          v,
          0.21 * k,
          {
            lava: "#ff5411",
            storm: "#536077",
            spring: "#67f6fc",
            mud: "#8d5532",
          }[tile.effect],
        );
    }
    g.teams.forEach((a, s) =>
      a.people.forEach((u, n) => {
        if (u.wait) return;
        const p = actor(g, s, n, inter, t),
          [x, y] = project(p.x, p.y + 0.15, p.z);
        dot(x, y, scale * 0.113, css(palette[s]));
        dot(x, y - scale * 0.104, scale * 0.081, n ? "#ffe9b3" : "#ffb416");
      }),
    );
    c.fillStyle = "rgba(16,23,60," + (1 - day) * 0.48 + ")";
    c.fillRect(0, 0, w, h);
  }
  function render(g, time, inter) {
    const t = prefs.reduce ? 0 : time,
      day = 0.5 + 0.5 * Math.cos((g.t / g.period) * pi * 2 - 0.55);
    palette = prefs.alt ? [0x0053ce, 0xff9718] : [0x008a99, 0xd94742];
    if (!renderer) return basic(g, inter, t, day);
    const key = [g.seed, g.revision, prefs.lite, prefs.alt].join("-");
    if (last !== key) {
      rebuild(g);
      last = key;
    }
    sky.intensity = 0.92 + day * 0.69;
    sun.intensity = 0.49 + day * 1.63;
    sun.color.set(0xffdfad).lerp(new T.Color(0xf89161), 1 - day);
    sky.color.set(0xfff9ef).lerp(new T.Color(0x8996fa), 1 - day);
    breeze.value = t;
    uniforms.time.value = t;
    uniforms.light.value = day;
    uniforms.height.value = water(g);
    sea.position.y = yOf(water(g));
    for (let s = 0; s < 2; s++)
      for (let n = 0; n < 16; n++) {
        const u = g.teams[s].people[n],
          { o, foot, other, torso } = swarm[16 * s + n];
        o.visible = !!u && !u.wait;
        if (!o.visible) continue;
        const { x, y, z, rot, walk } = actor(
          g,
          s,
          n,
          prefs.reduce ? 1 : inter,
          t,
        );
        o.position.set(x, y + 0.017 * Math.abs(walk), z);
        o.rotation.y = rot;
        foot.position.set(0.039, 0.084, 0);
        other.position.set(-0.039, 0.084, 0);
        foot.rotation.x = walk * 0.71;
        other.rotation.x = -walk * 0.71;
        torso.rotation.x = prefs.reduce
          ? 0
          : ["Ernten", "Bauen", "Säen"].includes(u.job)
            ? 0.28 + 0.28 * Math.sin(t * 6 + n)
            : Math.cos(t * 2 + n) * 0.047;
      }
    gulls.forEach((o, j) => {
      const a = t * 0.22 + j * 1.61;
      o.position.set(
        Math.sin(a) * (6 + j * 0.58),
        2.3 + Math.sin(a * 3) * 0.25 + j * 0.084,
        Math.cos(a) * 5.3,
      );
      o.rotation.y = a + pi / 2;
      o.scale.y = 1 + 0.8 * Math.cos(t * 4.8 + j);
      o.visible = !prefs.lite || j < 3;
    });
    boats.forEach((o, j) => {
      let a = t * 0.079 + j * 2.13;
      o.position.set(
        Math.cos(a) * 11.68,
        sea.position.y + 0.04,
        Math.sin(a) * 8.79,
      );
      o.rotation.y = -a;
      o.rotation.z = Math.sin(t * 2 + j) * 0.104;
    });
    renderer.render(scene, camera);
  }
  resize();
  return {
    point,
    pick,
    polygon,
    move,
    center,
    reset,
    resize,
    render,
    get scale() {
      return scale;
    },
    get webgl() {
      return !!renderer;
    },
    invalidate() {
      last = "";
    },
  };
}
