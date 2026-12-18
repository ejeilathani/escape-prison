import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js';
import colliders from './colliders.json';
import {
  boxFromCenterSize, eulerToQuat, hingeQuat, placeClues, slidePos, toScenePos, toSceneQuat,
} from './logic.js';

const HIDDEN_MESH = /^(COL_|COLMESH_)/i;
const STAIR = 'stair_flight';

function boxMesh(size, material, center = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.fromArray(center);
  return mesh;
}

function lowTextureUrl(url) {
  return url.replace(/^\/assets\/oneroom\//, '/assets/oneroom/low/');
}

function makeAssets(data, visualMaterials, lowMemory) {
  const models = new Map();
  const materials = new Map();
  const textures = new Map();
  const textureSources = new Map();
  const modelLoader = new GLTFLoader();
  const textureLoader = new THREE.TextureLoader();

  function texture(url, color, repeat, flipY) {
    const sourceKey = JSON.stringify([url, color, flipY]);
    if (!textureSources.has(sourceKey)) {
      const source = lowMemory ? lowTextureUrl(url) : url;
      const load = textureLoader.loadAsync(source).catch((error) => {
        if (source === url) throw error;
        return textureLoader.loadAsync(url);
      });
      textureSources.set(sourceKey, load.then((image) => {
        image.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        image.wrapS = image.wrapT = THREE.RepeatWrapping;
        image.anisotropy = lowMemory ? 2 : 8;
        image.flipY = flipY;
        return image;
      }).catch(() => null));
    }
    const key = JSON.stringify([sourceKey, repeat]);
    if (!textures.has(key)) {
      textures.set(key, textureSources.get(sourceKey).then((source) => {
        if (!source || !repeat || repeat === 1) return source;
        // Cloned transforms share the same decoded image and WebGL allocation.
        const image = source.clone();
        image.repeat.setScalar(1 / repeat);
        return image;
      }));
    }
    return textures.get(key);
  }

  function material(id) {
    if (materials.has(id)) return materials.get(id);
    const cfg = { ...data.materials[id], ...visualMaterials[id] };
    const color = new THREE.Color(...(cfg.color ?? [0.53, 0.54, 0.58]));
    color.multiplyScalar(cfg.brightness ?? 1);
    const mat = cfg.decal || cfg.unlit
      ? new THREE.MeshBasicMaterial({ color, transparent: !!cfg.decal, depthWrite: !cfg.decal, toneMapped: !cfg.decal })
      : new THREE.MeshStandardMaterial({
          color,
          roughness: cfg.surfaceMap ? 1 : Math.max(0.045, cfg.roughness ?? 0.85),
          metalness: cfg.surfaceMap ? 1 : (cfg.metalness ?? 0),
        });
    if (cfg.emissive && mat.isMeshStandardMaterial) {
      mat.emissive.setRGB(...cfg.emissive);
      mat.emissiveIntensity = cfg.emissiveIntensity;
    }
    const ready = Promise.all([
      cfg.map ? texture(cfg.map, true, cfg.tile, !!cfg.decal) : null,
      cfg.normalMap && mat.isMeshStandardMaterial ? texture(cfg.normalMap, false, cfg.tile, false) : null,
      cfg.surfaceMap ? texture(cfg.surfaceMap, false, cfg.tile, false) : null,
    ]).then(([map, normalMap, surfaceMap]) => {
      mat.map = map;
      if (mat.isMeshStandardMaterial) {
        mat.normalMap = normalMap;
        mat.normalScale.setScalar(cfg.normalScale ?? 1);
        mat.roughnessMap = surfaceMap;
        mat.metalnessMap = surfaceMap;
        if (cfg.surfaceMap && !surfaceMap) {
          mat.roughness = cfg.roughness ?? 0.85;
          mat.metalness = cfg.metalness ?? 0;
        }
      }
      mat.needsUpdate = true;
      return mat;
    });
    materials.set(id, ready);
    return ready;
  }

  function model(url) {
    if (!models.has(url)) {
      models.set(url, modelLoader.loadAsync(url).then((gltf) => gltf.scene).catch(() => null));
    }
    return models.get(url);
  }

  return { material, model };
}

function colliderShapes(prefab, object) {
  if (prefab.kind === 'primitive') {
    const [x, y, z] = prefab.size;
    return [[0, prefab.pivot === 'base' ? y / 2 : 0, 0, x, y, z]];
  }
  if (prefab.kind === 'parts') {
    return prefab.parts.filter((p) => p.collider).map((p) => [...p.position, ...p.size]);
  }
  if (object.id === STAIR) return [];
  return colliders[prefab.id] ?? [];
}

function makePrism(shape, material) {
  const [x, y, z, w, h, d] = shape;
  return boxMesh([w, h, d], material, [x, y, -z]);
}

async function makeVisual(assets, prefab, shapes, missing) {
  if (prefab.kind === 'parts') {
    const group = new THREE.Group();
    for (const part of prefab.parts) {
      group.add(boxMesh(part.size, await assets.material(part.material), toScenePos(part.position)));
    }
    return group;
  }
  if (prefab.kind === 'decal') {
    const mat = (await assets.material(prefab.material)).clone();
    if (!mat.map) {
      mat.dispose();
      return new THREE.Group();
    }
    mat.map = mat.map.clone();
    const [x, y, w, h] = prefab.rect;
    mat.map.repeat.set(w, h);
    mat.map.offset.set(x, y);
    mat.blending = THREE.CustomBlending;
    mat.blendSrc = THREE.ZeroFactor;
    mat.blendDst = THREE.SrcColorFactor;
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
         diffuseColor.rgb = mix(vec3(1.0), diffuseColor.rgb, diffuseColor.a);
         diffuseColor.a = 1.0;`,
      );
    };
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = -2;
    mat.side = THREE.DoubleSide;
    return new THREE.Mesh(new THREE.PlaneGeometry(...prefab.size), mat);
  }
  if (prefab.kind === 'note') {
    return boxMesh(prefab.size, new THREE.MeshStandardMaterial({ color: 0xe9dbb6, roughness: 0.92 }));
  }
  if (prefab.kind === 'primitive') {
    return makePrism(shapes[0], await assets.material(prefab.material));
  }
  const source = await assets.model(prefab.url);
  if (source) {
    const model = source.clone(true);
    const slots = Object.fromEntries(await Promise.all(
      Object.entries(prefab.slots).map(async ([name, id]) => [name.toLowerCase(), await assets.material(id)]),
    ));
    model.traverse((node) => {
      if (HIDDEN_MESH.test(node.name)) node.visible = false;
      if (!node.isMesh) return;
      const replace = (mat) => slots[mat.name.toLowerCase().replace(/\.\d{3}$/, '')] ?? slots['*'] ?? mat;
      node.material = Array.isArray(node.material) ? node.material.map(replace) : replace(node.material);
    });
    return model;
  }
  missing.add(prefab.url);
  const fallback = new THREE.Group();
  const material = await assets.material(Object.values(prefab.slots)[0]);
  if (prefab.model === 'Props/Key') {
    fallback.add(boxMesh([0.025, 0.012, 0.115], material, [0, 0.015, 0.015]));
    fallback.add(boxMesh([0.055, 0.018, 0.035], material, [0, 0.015, 0.073]));
  } else {
    for (const shape of shapes) fallback.add(makePrism(shape, material));
  }
  return fallback;
}

function worldBox(shape, matrix) {
  const [x, y, z, w, h, d] = shape;
  const min = new THREE.Vector3(x - w / 2, y - h / 2, -z - d / 2);
  const max = new THREE.Vector3(x + w / 2, y + h / 2, -z + d / 2);
  const box = new THREE.Box3(min, max).applyMatrix4(matrix);
  return { minX: box.min.x, maxX: box.max.x, minY: box.min.y, maxY: box.max.y, minZ: box.min.z, maxZ: box.max.z };
}

export function poseObject(entity) {
  const { def, amount, group, base } = entity;
  const inter = def.interactable;
  let rotation = base;
  let position = def.position;
  if (inter?.hinge) {
    const { axis, min, max } = inter.hinge;
    rotation = hingeQuat(base, axis, min + (max - min) * amount);
  }
  if (inter?.slide) {
    const { axis, min, max } = inter.slide;
    position = slidePos(position, base, axis, min + (max - min) * amount);
  }
  group.position.fromArray(toScenePos(position));
  group.quaternion.fromArray(toSceneQuat(rotation));
  if (def.id === 'mattress') {
    group.position.x -= amount * 0.31;
    group.position.y += amount * 0.41;
    group.rotateZ(-amount * 1.4);
  } else if (inter?.type === 'movable') {
    group.position.y += amount * 0.16;
    group.position.z += amount * 0.14;
    group.rotateX(amount * 0.75);
  }
  group.updateMatrixWorld(true);
  entity.boxes = entity.shapes.map((shape) => worldBox(shape, group.matrixWorld));
}

const stairBounds = {
  minX: 10.74, maxX: 12.14, minZ: -5.4, maxZ: -0.4, minY: 0, maxY: 3,
};

function addStairPreview(visual) {
  const material = new THREE.MeshStandardMaterial({ color: 0x65666e });
  const count = 18;
  const depth = (stairBounds.maxZ - stairBounds.minZ) / count;
  for (let step = 1; step <= count; step += 1) {
    const height = (step * stairBounds.maxY) / count;
    visual.add(boxMesh([1.4, height, depth], material, [0, height / 2, -(step - 0.5) * depth]));
  }
}

function lightRotation(cfg) {
  return new THREE.Quaternion().fromArray(toSceneQuat(eulerToQuat(cfg.rotation)));
}

function addLights(spaces, groups, lowMemory) {
  for (const space of Object.values(spaces)) {
    const group = groups.get(space.id);
    group.add(new THREE.HemisphereLight(new THREE.Color(...space.ambient), 0x514739, lowMemory ? 1.08 : 0.92));
    for (const cfg of space.lights) {
      const color = new THREE.Color(...cfg.color);
      const area = cfg.type === 'area';
      const directional = cfg.type === 'directional';
      const light = directional
        ? new THREE.DirectionalLight(color, cfg.intensity)
        : area
          ? new THREE.SpotLight(color, cfg.intensity * 0.8, 6.0, 1.22, 0.7, 2)
          : new THREE.PointLight(color, cfg.intensity * 2.6, cfg.range, 2);
      light.position.fromArray(toScenePos(cfg.position));
      group.add(light);
      if (directional || area) {
        const direction = new THREE.Vector3(0, 0, -1).applyQuaternion(lightRotation(cfg));
        light.target.position.copy(light.position).addScaledVector(direction, directional ? 10 : 1);
        group.add(light.target);
      }
      if (!lowMemory && (directional || (area && !cfg.id.startsWith('corridor')))) {
        light.castShadow = true;
        light.shadow.mapSize.setScalar(directional ? 1024 : 512);
        light.shadow.normalBias = directional ? 0.025 : 0.012;
        light.shadow.bias = -0.00025;
        light.shadow.camera.near = 0.05;
        light.shadow.camera.far = directional ? 32 : 6;
        if (directional) {
          Object.assign(light.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
        }
        light.shadow.camera.updateProjectionMatrix();
      }
    }
  }
}

async function loadProbe(url) {
  const image = await new THREE.ImageLoader().loadAsync(url);
  const size = image.height;
  if (size <= 0 || image.width !== size * 6) return null;
  // Unity's strip uses +X, -X, +Y, -Y, +Z, -Z. Reflect Z to match the room axes.
  const faces = [0, 1, 2, 3, 5, 4].map((index) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(image, index * size, 0, size, size, 0, 0, size, size);
    return canvas;
  });
  const texture = new THREE.CubeTexture(faces);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function batchStaticMeshes(entities, groups) {
  const batches = new Map();
  for (const entity of entities) {
    if (entity.clue || entity.def.interactable || isOfficer(entity.def.prefab)) continue;
    entity.group.traverseVisible((mesh) => {
      if (mesh.type !== 'Mesh' || mesh.children.length || Array.isArray(mesh.material) ||
          mesh.material.transparent || mesh.morphTargetInfluences || mesh.matrixWorld.determinant() <= 0) return;
      const key = [entity.space, mesh.geometry.id, mesh.material.id, mesh.castShadow, mesh.receiveShadow].join(':');
      if (!batches.has(key)) batches.set(key, { space: entity.space, meshes: [] });
      batches.get(key).meshes.push(mesh);
    });
  }
  for (const { space, meshes } of batches.values()) {
    if (meshes.length < 2) continue;
    const first = meshes[0];
    const instances = new THREE.InstancedMesh(first.geometry, first.material, meshes.length);
    instances.castShadow = first.castShadow;
    instances.receiveShadow = first.receiveShadow;
    meshes.forEach((mesh, index) => {
      instances.setMatrixAt(index, mesh.matrixWorld);
      mesh.removeFromParent();
    });
    instances.instanceMatrix.needsUpdate = true;
    instances.computeBoundingSphere();
    groups.get(space).add(instances);
  }
}

async function loadEnvironments(data, visualConfig, indoors, lowMemory) {
  let sky = Promise.resolve(indoors);
  if (data.sky) {
    const { right, left, up, down, front, back } = data.sky;
    const faces = [right, left, up, down, back, front];
    const loader = new THREE.CubeTextureLoader();
    sky = loader.loadAsync(lowMemory ? faces.map(lowTextureUrl) : faces).catch(() => indoors);
  }
  const probeEntries = lowMemory ? [] : Object.entries(visualConfig.probes ?? {});
  const probes = Promise.all(probeEntries.map(async ([space, url]) => [
    space, await loadProbe(url).catch(() => null),
  ]));
  const [background, environments] = await Promise.all([sky, probes]);
  return [background, Object.fromEntries(environments)];
}

const POLICE_URL = '/assets/police/idle_police.glb';
const isOfficer = (id) => id === 'Props/GuardA' || id === 'Props/GuardB';

function createOfficer(asset, prefab, shapes) {
  const model = cloneRig(asset.scene);
  const mixer = new THREE.AnimationMixer(model);
  const clip = asset.animations.find(c => c.name.trim().toLowerCase() === 'idle')
    ?? asset.animations.find(c => /[|:/]idle$/i.test(c.name.trim()));
  if (clip) {
    const action = mixer.clipAction(clip);
    action.setLoop(THREE.LoopRepeat, Infinity).play();
    action.time = prefab.id === 'Props/GuardB' ? clip.duration * 0.43 : 0;
    mixer.update(0);
  } else {
    console.warn('Missing idle clip:', POLICE_URL, asset.animations.map(c => c.name));
  }
  model.updateMatrixWorld(true);
  model.traverse(o => {
    if (o.isSkinnedMesh) {
      o.skeleton.update();
      o.frustumCulled = false;
    }
  });
  const box = new THREE.Box3().setFromObject(model, true);
  const height = box.max.y - box.min.y;
  const scale = height > 0 ? (shapes[0]?.[4] ?? 1.82) / height : 0.8;
  const offset = new THREE.Group();
  offset.add(model);
  if (!box.isEmpty()) {
    offset.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  }
  const visual = new THREE.Group();
  visual.rotation.y = Math.PI;
  visual.scale.setScalar(scale);
  visual.add(offset);
  return { visual, mixer, model, animated: !!clip };
}

function guardUpdater(guards, lowMemory) {
  const frustum = new THREE.Frustum();
  const matrix = new THREE.Matrix4();
  let elapsed = 0;
  return (dt, camera) => {
    elapsed += dt;
    if (!guards.length || elapsed < 1 / (lowMemory ? 15 : 30) - 0.0005) return false;
    const step = elapsed;
    elapsed = 0;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    let changed = false;
    for (const guard of guards) {
      if (!guard.animated || !guard.room.visible || !frustum.intersectsSphere(guard.bounds)) continue;
      guard.mixer.update(step);
      changed = true;
    }
    return changed;
  };
}

export async function buildWorld(scene, data, onProgress, lowMemory) {
  const visualConfig = await fetch('/data/oneroom-visuals.json')
    .then((response) => (response.ok ? response.json() : {}))
    .catch(() => ({}));
  const assets = makeAssets(data, visualConfig.materials ?? {}, lowMemory);
  const indoors = new THREE.Color(0x11121a);
  const environment = loadEnvironments(data, visualConfig, indoors, lowMemory);
  const missing = new Set();
  const groups = new Map(Object.keys(data.spaces).map((id) => {
    const group = new THREE.Group();
    scene.add(group);
    return [id, group];
  }));
  const entries = Object.values(data.spaces).flatMap((space) => space.objects.map((def) => ({ def, space: space.id })));
  const jobs = [
    ...entries,
    ...placeClues(data).map((placement) => ({
      ...placement,
      def: { ...placement, id: placement.clue.id, prefab: placement.clue.prefab },
    })),
  ];
  const guards = [];
  scene.userData.officers = guards;
  let policeAsset;
  let loaded = 0;
  const entities = await Promise.all(jobs.map(async ({ def, space, clue, anchor }) => {
    const prefab = data.prefabs[def.prefab];
    const base = eulerToQuat(def.rotation);
    const shapes = colliderShapes(prefab, def);
    let officer;
    if (isOfficer(prefab.id)) {
      policeAsset ??= new GLTFLoader().loadAsync(POLICE_URL).catch(error => {
        missing.add(POLICE_URL);
        console.warn('One Room: using original guards', error);
        return null;
      });
      const asset = await policeAsset;
      if (asset) officer = createOfficer(asset, prefab, shapes);
    }
    const visual = officer?.visual ?? await makeVisual(assets, prefab, shapes, missing);
    if (def.id === STAIR && visual.children.length === 0) addStairPreview(visual);
    const group = new THREE.Group();
    group.scale.fromArray(def.scale ?? [1, 1, 1]);
    group.add(visual);
    visual.traverse((node) => {
      if (!node.isMesh) return;
      const lit = [node.material].flat().some((material) => material.isMeshStandardMaterial);
      node.receiveShadow = lit && !lowMemory;
      node.castShadow = lit && !lowMemory && prefab.kind !== 'note';
    });
    groups.get(space).add(group);
    const floor = prefab.walkable || /^Arch\/Duct_/.test(prefab.id) || prefab.id === 'Arch/WallPanel_160_Vent' || prefab.id === 'Guard/Wall_Vent';
    const entity = { def, space, clue, anchor, base, group, shapes, floor, walkable: prefab.walkable, amount: 0, open: false };
    poseObject(entity);
    if (officer) {
      const center = group.position.clone();
      center.y += 0.91;
      guards.push({ ...officer, room: groups.get(space), bounds: new THREE.Sphere(center, 1.25) });
    }
    if (!entity.boxes.length && clue) {
      const p = group.position.toArray();
      entity.boxes.push(boxFromCenterSize(p, [0.16, 0.1, 0.16]));
    }
    if (clue) group.visible = !anchor.revealedBy;
    onProgress(++loaded / jobs.length);
    return entity;
  }));
  batchStaticMeshes(entities, groups);
  const [sky, probes] = await environment;
  scene.background = indoors;
  scene.environmentIntensity = 1.05;
  scene.userData.environmentTextures = new Set([sky, ...Object.values(probes)].filter((item) => item?.isTexture));
  addLights(data.spaces, groups, lowMemory);
  const portals = Object.fromEntries(Object.entries(data.spaces).map(([id, space]) => [
    id, space.portals.map((portal) => ({ ...portal, point: new THREE.Vector3(...toScenePos(portal.position)) })),
  ]));
  return {
    entities,
    updateGuards: guardUpdater(guards, lowMemory),
    missing: missing.size,
    showNearby(space, feet) {
      scene.background = data.spaces[space]?.exterior ? sky : indoors;
      scene.environment = probes[space] ?? null;
      const exits = portals[space] ?? [];
      let changed = false;
      for (const [id, group] of groups) {
        const next = id === space || exits.some((portal) => portal.leadsTo === id && feet.distanceToSquared(portal.point) <= 9);
        if (group.visible !== next) {
          group.visible = next;
          changed = true;
        }
      }
      return changed;
    },
  };
}

export function getFloor(entities, x, z, currentY, stepOffset) {
  // Bridge the gaps between the authored floor meshes at the stair doors.
  const onRoofThreshold = x >= 10.32 && x <= 10.85 && z >= -0.11 && z <= 0.91 && Math.abs(currentY) < 0.3;
  let floor = onRoofThreshold ? 0 : -Infinity;
  if (x >= 10.74 && x <= 12.14 && z >= -7.3 && z <= -6.9 && Math.abs(currentY - 3) < 0.3) floor = 3;
  for (const entity of entities) {
    if (!entity.floor) continue;
    for (const b of entity.boxes) {
      if (b.maxY - b.minY > 0.35) continue;
      if (x < b.minX - 0.025 || x > b.maxX + 0.025 || z < b.minZ - 0.025 || z > b.maxZ + 0.025) continue;
      if (b.maxY <= currentY + stepOffset) floor = Math.max(floor, b.maxY);
    }
  }
  const b = stairBounds;
  if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
    const ramp = ((b.maxZ - z) / (b.maxZ - b.minZ)) * b.maxY;
    if (ramp <= currentY + stepOffset) floor = Math.max(floor, ramp);
  }
  return floor;
}

export function disposeWorld(scene) {
  for (const guard of scene.userData.officers ?? []) {
    guard.mixer.stopAllAction();
    guard.mixer.uncacheRoot(guard.model);
  }
  delete scene.userData.officers;
  const skeletons = new Set();
  const textures = new Set();
  const materials = new Set();
  const geometries = new Set();
  for (const texture of scene.userData.environmentTextures ?? []) textures.add(texture);
  if (scene.background?.isTexture) textures.add(scene.background);
  scene.environment = null;
  scene.traverse((object) => {
    object.shadow?.dispose();
    if (object.isSkinnedMesh) skeletons.add(object.skeleton);
    if (object.isInstancedMesh) object.dispose();
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    for (const material of [object.material].flat()) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  skeletons.forEach(skeleton => skeleton.dispose());
  textures.forEach((texture) => texture.dispose());
  materials.forEach((material) => material.dispose());
  geometries.forEach((geometry) => geometry.dispose());
  scene.clear();
}
