import * as T from "three";
const loader = new T.TextureLoader();
export function surfaceTexture(name, color = true) {
  const map = loader.load(
    new URL("../assets/ship/promenade/" + name + ".webp", import.meta.url).href,
  );
  map.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace;
  map.anisotropy = 8;
  return map;
}

// Load only when boarding Deck 5. The same light probe supplies the sky and
// shop reflections on glass, honed stone, chrome and varnished millwork.
let finishes;
export function promenadeFinishes() {
  if (finishes) return finishes;
  const envMap = surfaceTexture("street");
  envMap.mapping = T.EquirectangularReflectionMapping;
  const map = surfaceTexture("facades");
  const storefront = new T.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.63,
    color: 0x989898,
    roughness: 0.52,
    envMap,
    envMapIntensity: 0.26,
  });
  const glazing = new T.MeshPhysicalMaterial({
    color: 0xb4dadc,
    metalness: 0.42,
    roughness: 0.11,
    envMap,
    envMapIntensity: 0.74,
    transparent: true,
    opacity: 0.24,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const joinery = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    envMap,
    envMapIntensity: 0.88,
    roughness: 0.41,
  });
  joinery.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 vFinish;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvFinish = position;",
      );
    shader.fragmentShader =
      "varying vec3 vFinish;\n" +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
        vec3 pigment = diffuseColor.rgb;
        float timber = smoothstep(.035,.19,pigment.r-pigment.b);
        float grain = sin(vFinish.x*190.+1.8*sin(vFinish.y*4.+vFinish.z*2.6));
        diffuseColor.rgb *= 1. + timber * .08 * grain / (1.+fwidth(vFinish.x)*65.);
      `,
        )
        .replace(
          "#include <metalnessmap_fragment>",
          `#include <metalnessmap_fragment>
        metalnessFactor = .72 * smoothstep(.025,.075,pigment.b-pigment.r);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
        roughnessFactor = mix(.47,.21,smoothstep(.025,.075,pigment.b-pigment.r));`,
        );
  };
  function mapped(name, metalness, repeats = 1) {
    const material = new T.MeshStandardMaterial({
      map: surfaceTexture(name),
      normalMap: surfaceTexture(name + "-normal", false),
      roughnessMap: surfaceTexture(name + "-roughness", false),
      metalness,
      roughness: 1,
      envMap,
    });
    for (const texture of [
      material.map,
      material.normalMap,
      material.roughnessMap,
    ]) {
      texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping;
      texture.repeat.x = repeats;
    }
    material.userData.instanceFinish = true;
    return material;
  }
  function backlit(name) {
    const map = surfaceTexture(name);
    return new T.MeshStandardMaterial({
      map,
      envMap,
      roughness: 0.34,
      metalness: 0.25,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.62,
      side: T.DoubleSide,
    });
  }
  const limestone = mapped("limestone", 0.09);
  const steel = mapped("steel", 0.8),
    walnut = mapped("walnut", 0.025);
  // Cylinder V follows the length of the handrail.
  for (const map of [walnut.map, walnut.normalMap, walnut.roughnessMap])
    map.rotation = Math.PI / 2;
  finishes = {
    envMap,
    storefront,
    glazing,
    joinery,
    limestone,
    steel,
    walnut,
    grille: backlit("grille"),
    roundel: backlit("roundel"),
    terrazzo: mapped("terrazzo", 0.026),
    flutes: mapped("flutes", 0.035, 7),
    diffuser: mapped("diffuser", 0.04),
  };
  return finishes;
}

// The four photographed elevations share one atlas. Inset each strip's UVs to
// keep trim from the adjacent shop out of its mip levels.
export function facade(g, row, x, y, z, w, h, rotation = 0) {
  const geo = new T.PlaneGeometry(w, h),
    uv = geo.attributes.uv;
  const top = [0.003, 0.254, 0.503, 0.77][row],
    bottom = [0.246, 0.496, 0.747, 0.996][row];
  for (let i = 0; i < uv.count; i++)
    uv.setY(i, 1 - bottom + uv.getY(i) * (bottom - top));
  const panel = new T.Mesh(geo, promenadeFinishes().storefront);
  panel.position.set(x, y, z);
  panel.rotation.y = rotation;
  g.add(panel);
}

export function promenadeStone() {
  const m = promenadeFinishes().limestone;
  for (const texture of [m.map, m.normalMap, m.roughnessMap])
    texture.repeat.set(8, 9);
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 vTile;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvTile = (modelMatrix * vec4(position,1.)).xyz;",
      );
    shader.fragmentShader =
      "varying vec3 vTile;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec2 p = vTile.xz;
        float edge = abs(p.y) - 4.9 - .7*cos(p.x*.27);
        diffuseColor.rgb *= mix(vec3(1.),vec3(.57,.62,.65),smoothstep(-.04,.04,edge));
        diffuseColor.rgb *= .98 - .27*exp(-abs(edge+.17)*31.);
        vec2 cell = abs(fract(p/vec2(.98,.76)+.5)-.5);
        vec2 aa = max(fwidth(p),vec2(.001));
        float seam = min(smoothstep(.001,.004+aa.x,cell.x), smoothstep(.001,.004+aa.y,cell.y));
        diffuseColor.rgb *= mix(.72,1.,seam);
      `,
      );
  };
  return m;
}
