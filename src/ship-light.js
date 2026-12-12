import * as T from "../node_modules/three/build/three.module.min.js";

// Shared GPU resources live for the lifetime of the WebGL renderer.
const clock = { value: 0 },
  twilight = { value: 0 };
const floors = new Map();
function texture(width, height, paint) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  paint(c.getContext("2d"));
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}
export function flooring(parent, inside, park) {
  const style = inside ? "carpet" : park ? "stone" : "teak";
  if (!floors.has(style)) {
    const map = texture(1024, 1024, (c) => {
      let seed = 1481;
      const random = () =>
        (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      c.fillStyle = park ? "#9a8878" : "#694331";
      c.fillRect(0, 0, 1024, 1024);
      for (let row = 0; row < (park ? 8 : 32); row++) {
        const h = park ? 128 : 32,
          y = row * h,
          w = park ? 256 : 512;
        for (let x = (-(row % 4) * w) / 4; x < 1024; x += w) {
          c.fillStyle = park
            ? ["#e0d1b6", "#ddd1bf", "#e8dbc7"][Math.floor(random() * 3)]
            : ["#db9a60", "#eba967", "#da9156", "#edb075", "#e0a16b"][
                Math.floor(random() * 5)
              ];
          c.fillRect(x + 1, y + 1, w - 2, h - 2);
          c.fillStyle = "#fff3ce88";
          c.fillRect(x + 1, y + 1, w - 2, 1);
          if (!park)
            for (let j = 0; j < 45; j++) {
              c.fillStyle = j % 2 ? "#89563121" : "#fff2c726";
              c.fillRect(
                x + random() * w * 0.68,
                y + 2 + random() * (h - 5),
                w * random() * 0.31,
                random() * 1.6,
              );
            }
        }
      }
      if (inside) {
        c.fillStyle = "#204467";
        c.fillRect(0, 0, 1024, 1024);
        for (let i = 0; i <= 16; i++)
          for (let j = 0; j <= 16; j++) {
            c.beginPath();
            c.arc(i * 64, j * 64, 44, 0, Math.PI * 2);
            c.strokeStyle = "#3d6787";
            c.lineWidth = 3;
            c.stroke();
            c.fillStyle = "#c09b63";
            c.fillRect(i * 64 - 3, j * 64 - 3, 6, 6);
          }
        for (const y of [18, 28, 996, 1006]) {
          c.fillStyle = "#dea658";
          c.fillRect(0, y, 1024, 4);
        }
      }
      for (let j = 0; j < 64000; j++) {
        c.fillStyle = j % 2 ? "#00000011" : "#ffffff17";
        c.fillRect(random() * 1024, random() * 1024, 2, 1);
      }
    });
    map.repeat.set(2, inside ? 3 : 4);
    const m = new T.MeshPhongMaterial({
      map,
      specular: inside ? 0x030303 : 0x24201d,
      shininess: 32,
    });
    floors.set(style, m);
  }
  const floor = new T.Mesh(new T.PlaneGeometry(21.501, 24), floors.get(style));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.002;
  floor.receiveShadow = true;
  parent.add(floor);
}
const waters = new Map();
export function water(parent, ocean = false) {
  if (!waters.has(ocean)) {
    const m = new T.MeshPhongMaterial({
      color: 0xffffff,
      specular: 0xe0ffff,
      shininess: 68,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = clock;
      shader.uniforms.uDusk = twilight;
      shader.fragmentShader =
        "uniform float uTime; uniform float uDusk;\n" +
        shader.fragmentShader
          .replace(
            "#include <color_fragment>",
            `
      vec3 at = (vec4(-vViewPosition,1.) * viewMatrix).xyz + cameraPosition;
      vec2 q = at.xz * ${ocean ? "1.4" : "3.8"};
      float t = uTime*.72;
      float a=sin(q.x*1.3+q.y*.79+t+sin(q.y-t));
      float b=cos(q.y*2.7+q.x*.61-t+sin(q.x+t)*1.6);
      float glint=pow(1.-abs((a+b)*.5),11.);
      float f = pow(1.-clamp(normalize(cameraPosition-at).y,0.,1.),3.);
      vec3 deep=${ocean ? "vec3(.003,.106,.27)" : "vec3(.002,.45,.64)"};
      vec3 shallow=${ocean ? "vec3(.033,.34,.49)" : "vec3(.06,.93,.89)"};
      diffuseColor.rgb=mix(deep,shallow,.36+.16*a+.17*b)+vec3(.52,.8,.93)*(glint*.24+f*.66);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.39,.38),f*uDusk*.44);
      `,
          )
          .replace(
            "#include <normal_fragment_maps>",
            `normal=normalize(normal+mat3(viewMatrix)*vec3(a*.105,0.,b*.127));`,
          );
    };
    m.customProgramCacheKey = () => (ocean ? "sea" : "pool");
    waters.set(ocean, m);
  }
  const plane = new T.Mesh(
    new T.PlaneGeometry(ocean ? 600 : 11.56, ocean ? 600 : 7.44),
    waters.get(ocean),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(0, ocean ? -1.75 : 0.153, ocean ? 0 : -3.7);
  plane.receiveShadow = !ocean;
  parent.add(plane);
  return plane;
}

let contact;
export function footShadow(parent) {
  contact ??= new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: texture(128, 128, (c) => {
      const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, "#2418369a");
      gradient.addColorStop(0.47, "#24183669");
      gradient.addColorStop(1, "#24183600");
      c.fillStyle = gradient;
      c.fillRect(0, 0, 128, 128);
    }),
  });
  const o = new T.Mesh(new T.PlaneGeometry(1.38, 1.06), contact);
  o.rotation.x = -Math.PI / 2;
  parent.add(o);
  return o;
}

export function illuminate(scene, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const key = new T.DirectionalLight(),
    ambient = new T.HemisphereLight(),
    rim = new T.DirectionalLight();
  const lamp = new T.PointLight(0xffbc72, 0, 10, 1.6);
  const accent = new T.PointLight(0x8354ff, 0, 16, 1.5);
  scene.add(key, key.target, ambient, rim, lamp, accent);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(
    renderer.capabilities.maxTextureSize >= 2048 ? 1536 : 1024,
  );
  key.shadow.normalBias = 0.028;
  key.shadow.bias = -0.00016;
  rim.position.set(4, 5, -8);
  const sky = new T.Mesh(
    new T.SphereGeometry(166, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { uDusk: twilight },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v; uniform float uDusk;
      void main(){
        vec3 d=normalize(v);float f=smoothstep(-.07,.62,d.y);
        vec3 color=mix(mix(vec3(.77,.94,1.),vec3(.014,.3,.81),pow(f,.46)),
          mix(vec3(1.,.31,.14),vec3(.035,.026,.2),pow(f,.33)),uDusk);
        float shine=max(0.,dot(d,normalize(mix(vec3(-.6,.82,.33),vec3(-1.,.16,.32),uDusk))));
        color+=vec3(1.,.72,.44)*(.58*pow(shine,24.)+.96*pow(shine,810.));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  scene.add(sky);
  return (world, inside) => {
    const { evening, overview, player, deck, time, location } = world;
    const x = overview ? 0 : player.x / 20,
      z = overview ? 0 : (player.y - 77) / 10;
    const park = deck.number === 8,
      boardwalk = deck.number === 6;
    const covered = inside && !overview;
    clock.value = time;
    twilight.value = Number(evening);
    scene.fog.color.set(evening ? 0xd491a3 : 0xc0e9fa);
    sky.position.set(x, 0, z);
    const size = overview ? 46 : 15;
    if (key.shadow.camera.right !== size) {
      Object.assign(key.shadow.camera, {
        left: -size,
        right: size,
        bottom: -size,
        top: size,
        near: 0.5,
        far: 165,
      });
      key.shadow.camera.updateProjectionMatrix();
    }
    const factor = overview ? 2.6 : 1;
    key.position.set(
      x - 19 * factor,
      (covered ? 34 : evening ? 14 : 32) * factor,
      z + (park || boardwalk ? 6 : 15) * factor,
    );
    key.target.position.set(x, 0, z);
    key.color.set(covered ? 0xffdeb0 : evening ? 0xff9b62 : 0xffebca);
    key.intensity = covered ? 1.55 : evening ? 1.72 : 2.36;
    ambient.color.set(covered ? 0xffe1be : evening ? 0xabb5ff : 0xd2eaff);
    ambient.groundColor.set(evening ? 0x966b91 : 0xffc99d);
    ambient.intensity = covered ? 1.65 : evening ? 1.28 : 1.63;
    rim.color.set(evening ? 0xb3c6ff : 0xb7eaff);
    rim.intensity = evening ? 0.78 : 0.49;
    // Follow the nearest fixture along the walkway, fading out between sections.
    const reach = Math.max(
      0,
      1 - Math.pow(Math.abs(location.x / 20 - x) / 10.75, 4),
    );
    lamp.position.set(location.x / 20, 3.75, -location.facing * 3.2);
    lamp.intensity = overview ? 0 : reach * (covered || evening ? 20 : 2);
    accent.color.set(park ? 0x52ccfe : 0xb367ff);
    accent.position.set(location.x / 20 + 4, 4, 4.6);
    accent.intensity = overview ? 0 : reach * (evening ? 33 : covered ? 7 : 0);
  };
}

// Render small light sources together, without a separate point light for every bulb.
let bulbs;
export function addBulbs(root, lights) {
  if (!lights.length) return;
  bulbs ??= new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { uDusk: twilight },
    vertexShader: `
    attribute vec4 tint;
    varying vec3 vTint;
    varying float fade;
    void main(){
      vec4 view=modelViewMatrix*vec4(position,1.);
      vTint=tint.rgb;
      fade=smoothstep(0.,2.,-view.z)*(1.-smoothstep(16.,40.,-view.z));
      gl_PointSize=clamp(tint.w*projectionMatrix[1][1]*315./max(1.,-view.z),3.,115.);
      view.xyz-=normalize(view.xyz)*min(.32,tint.w*.17);
      gl_Position=projectionMatrix*view;
    }`,
    fragmentShader: `
    uniform float uDusk;varying vec3 vTint;varying float fade;
    void main(){
      float r=length(gl_PointCoord-.5)*2.;
      float halo=pow(max(0.,1.-r),3.5);
      float core=1.-smoothstep(.05,.13,r);
      gl_FragColor=vec4(mix(vTint,vec3(1.),.47*core),fade*(halo*(.12+.66*uDusk)+core*.78));
    }`,
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      lights.flatMap((v) => v.slice(0, 3)),
      3,
    ),
  );
  geometry.setAttribute(
    "tint",
    new T.Float32BufferAttribute(
      lights.flatMap((v) => v.slice(3)),
      4,
    ),
  );
  root.add(new T.Points(geometry, bulbs));
}
