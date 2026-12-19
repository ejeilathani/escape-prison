'use client';
import { useEffect, useRef } from 'react';
import { Addscene, Delscene, Addassetitem, Addentity } from 'aframe-tags-helper';
import { graphicsMode } from '@/app/_utils/settings';

const S = 'main';

const ASSETS = [
  ['logModel', '/assets/tools/log.glb'],
  ['landModel', '/assets/finalmap2.1.glb'],
  ['prisonerModel', '/assets/prisoner/prisoner.glb'],
  ['nestedprisonerModel', '/assets/prisoner/nestedActionFinalprisoner1.1.glb'],
  ['idleprisonerModel', '/assets/prisoner/idle.glb'],
  ['idlepoliceModel', '/assets/police/idle_police.glb'],
  ['solidbarModel', '/assets/tools/solidwindow.glb'],
  ['solidbarModel1', '/assets/tools/solidwindow.glb'],
  ['solidbarModel2', '/assets/tools/solidwindow.glb'],
  ['raspModel', '/assets/tools/file_or_rasp.glb'],
  ['bedModel', '/assets/tools/bed.glb'],
  ['brokensolid', '/assets/tools/solid.glb'],
  ['brokensolid1', '/assets/tools/solid.glb'],
  ['ropeModel', '/assets/tools/coverrope.glb'],
  ['coverModel', '/assets/tools/cover.glb'],
  ['chairModel1', '/assets/tools/chair.glb'],
  ['chairModel2', '/assets/tools/chair.glb'],
  ['chairModel3', '/assets/tools/chair.glb'],
  ['nestedpoliceModel', '/assets/police/policenestedaction.glb'],
  ['settalkModel', '/assets/prisoner/settalk.glb'],
  ['idlesetModel', '/assets/prisoner/sit_idle.glb'],
  ['celldoorModel', '/assets/Doors/movingcelldoor.glb'],
  ['sleepModel', '/assets/prisoner/sleep.glb'],
  ['buildingcelldoorModel', '/assets/Doors/outsidedoor1.glb'],
  ['tableModel', '/assets/tools/table.glb'],
  ['sawmachineModel', '/assets/tools/sawmachine.glb'],
  ['rackModel', '/assets/tools/worn_metal_rack.glb'],
  ['kitModel', '/assets/tools/metal_tool_kit_box.glb'],
   ['hammerModel','/assets/tools/hammer.glb'],
  ['brokenmarbleModel' , '/assets/dirtTunnel/brokenrook.glb'],
  ['lightModel' , '/assets/lights/light.glb'],
  ['lightEffectModel' , '/assets/lights/lighteffect.glb'],
  ['plateModel', '/assets/kitchentools/plate.glb'],
 ['thickdoorModel' , '/assets/Doors/thickdoor.glb'],
 ['fencedoorModel' , '/assets/Doors/fenceDoor.glb']
];

// 2.4 = the two identical cell lights that used to be here, merged into one (one dynamic light less on every pixel)
const LIGHT_CELL = 'type: point; color: #ff9d47; intensity: 2.4; distance: 16; decay: 2';

// the canvas is never rendered with more than this many pixels per CSS pixel (a 150% / 200% screen = 2.25x / 4x the pixels)
const MAX_PIXEL_RATIO = 1;

// [id (= ref name), attributes]  ->  refs[id].current = element
const ENTITIES = [
  ['landref', { 'gltf-model': '#landModel', position: '0 0 0', scale: '1 1 1', matrixAutoUpdate: 'false' }],
  ['sawmachineref', { 'gltf-model': '#sawmachineModel', visible: 'false' }],
  ['tableref', { 'gltf-model': '#tableModel', visible: 'false' }],
  ['rackref', { 'gltf-model': '#rackModel', visible: 'false' }],
  ['kitref', { 'gltf-model': '#kitModel', visible: 'false' }],
  ['solidbarref', { 'gltf-model': '#solidbarModel', position: '1.4 4.64 0.67', scale: '1 1 1', matrixAutoUpdate: 'false' }],
  ['logref', { 'gltf-model': '#logModel' ,  visible: 'false'}],
  ['solidbarref1', { 'gltf-model': '#solidbarModel1', position: '1.57 4.64 0.779', scale: '1 1 1', matrixAutoUpdate: 'false' }],
  ['solidbarref2', { 'gltf-model': '#solidbarModel2', position: '1.73 4.64 0.929', scale: '1 1 1', matrixAutoUpdate: 'false' }],
  ['brokensolidref', { 'gltf-model': '#brokensolid', position: '1.493 4.33 0.65', scale: '1 1 1', matrixAutoUpdate: 'false' }],
  ['brokensolidref1', { 'gltf-model': '#brokensolid1', position: '1.66 4.33 0.759', scale: '1 1 1', matrixAutoUpdate: 'false' }],
  ['rasptool', { 'gltf-model': '#raspModel', position: '34.00  0.7  -12.74', rotation: '0 140 90', scale: '0.0025 0.0013 0.0025', matrixAutoUpdate: 'false' }],
  ['roperef', { 'gltf-model': '#ropeModel', scale: '1 1 1', position: '1.72 1.23 1.15', rotation: '0 200 0', matrixAutoUpdate: 'false', visible: 'false' }],
  ['coverref', { 'gltf-model': '#coverModel', scale: '1 1 1', position: '2.1 3 -0.5', rotation: '0 -35 0' }],
  ['bedref', { 'gltf-model': '#bedModel', position: '1.86 2.6 -0.4', rotation: '0 -40 0', scale: '1 1 1', matrixAutoUpdate: 'false' }],
  ['chairref1', { 'gltf-model': '#chairModel1', scale: '1 1 1', position: '-26.5 0 -26.1', rotation: '0 0 0', matrixAutoUpdate: 'false' }],
  ['chairref2', { 'gltf-model': '#chairModel2', scale: '1 1 1', position: '-22.5 0 -31.1', rotation: '0 0 0', matrixAutoUpdate: 'false' }],
  ['chairref3', { 'gltf-model': '#chairModel3', scale: '1 1 1', position: '-30.5 0 -31.1', rotation: '0 0 0', matrixAutoUpdate: 'false' }],
  ['npcpoliceref', { 'gltf-model': '#nestedpoliceModel', visible: 'false' }],
  ['npcsetref', { 'gltf-model': '#settalkModel', scale: '1 1 1', position: '-11.3 0 -24.61', rotation: '0 270 0', 'animation-mixer': 'clip: set; loop: repeat' }],
  ['idlesetref', { 'gltf-model': '#idlesetModel', visible: 'false' }],
  ['idleprisonerref', { 'gltf-model': '#idleprisonerModel', visible: 'false' }],
  ['idlepoliceref', { 'gltf-model': '#idlepoliceModel', visible: 'false' }],
  ['celldoorref', { 'gltf-model': '#celldoorModel' , visible: 'false' }],
  ['sleepref', { 'gltf-model': '#sleepModel', visible: 'false' }],
  ['buildingdoorref', { 'gltf-model': '#buildingcelldoorModel', visible: 'false' }],
  ['stoveref', { 'gltf-model': '#stoveModel', visible: 'false' }],
  ['potref', { 'gltf-model': '#potModel', visible: 'false' }],
['tomatoref', {'gltf-model': '#tomatoModel', visible: 'false' }],
['spaghettiref', {'gltf-model': '#spaghettiModel', visible: 'false' }],
['unknowncanref', {'gltf-model': '#unknowncanModel', visible: 'false' }],
['beansref', {'gltf-model': '#beanscanModel', visible: 'false' }],
['checkencanref', {'gltf-model': '#checkencanModel', visible: 'false' }],
['hammerref', {'gltf-model': '#hammerModel', visible: 'false' }],
['halfmarbleref' , {'gltf-model' : '#halfmarbleModel', visible : 'false'}],
['marbleref', {'gltf-model': '#marbleModel', visible: 'false' }],
['brokenmarbleref' , {'gltf-model' : '#brokenmarbleModel' , visible : true , position : "65.24 -0.06 -35.63" , rotation: '0 0 0'}],
['lightEffectref', { 'gltf-model': '#lightEffectModel', visible: 'false' }],
['lightref', { 'gltf-model': '#lightModel', visible: 'false' }],
['plateref', { 'gltf-model': '#plateModel', visible: 'false' }],
['thickdoorref' , {'gltf-model' : '#thickdoorModel' , visible : 'false'}],
['fencedoorref' , {'gltf-model': '#fencedoorModel' , visible : 'false'}]
];

const MODEL_URLS = new Map(ASSETS);

function limitModelTextures() {
  const processed = new WeakSet();
  const resized = new WeakMap();

  return ({ detail }) => {
    detail?.model?.traverse((mesh) => {
      if (!mesh.isMesh) return;
      for (const material of [mesh.material].flat()) {
        if (!material) continue;
        for (const texture of Object.values(material)) {
          if (!texture?.isTexture || texture.isCompressedTexture || texture.isDataTexture || processed.has(texture)) continue;
          processed.add(texture);
          const image = texture.image;
          if (!image || Math.max(image.width ?? 0, image.height ?? 0) <= 512) continue;
          if (!resized.has(image)) {
            const scale = 512 / Math.max(image.width, image.height);
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            const context = canvas.getContext('2d');
            if (!context) continue;
            try {
              context.drawImage(image, 0, 0, canvas.width, canvas.height);
            } catch {
              continue;
            }
            resized.set(image, canvas);
          }
          texture.image = resized.get(image);
          texture.anisotropy = Math.min(texture.anisotropy, 2);
          texture.needsUpdate = true;
        }
      }
    });
  };
}

function capDesktopRendering(scene, pauseRef) {
  const renderer = scene.renderer;
  const draw = renderer.render;
  let lastDraw = -Infinity;
  let previousPause = false;
  let resized = true;
  const invalidate = () => { resized = true; };

  // Keep the A-Frame and Rapier updates running at their usual cadence.
  renderer.render = function (world, camera) {
    if (world !== scene.object3D || renderer.xr.isPresenting || scene.is('vr-mode')) {
      return draw.call(this, world, camera);
    }
    const now = performance.now();
    const paused = !!pauseRef.current;
    if (!resized && paused === previousPause && (paused || now - lastDraw < 1000 / 30 - 1)) return;
    previousPause = paused;
    resized = false;
    lastDraw = now;
    return draw.call(this, world, camera);
  };
  scene.addEventListener('rendererresize', invalidate);
  return () => {
    scene.removeEventListener('rendererresize', invalidate);
    renderer.render = draw;
  };
}

export default function MainComponents({ refs, pauseRef, onMapStatus }) {
  const host = useRef(null);

  useEffect(() => {
    if (!refs || !host.current) return;

    const lowMemory = graphicsMode() === 'low';
    const scene = document.createElement('a-scene');
    const resizeTextures = lowMemory ? limitModelTextures() : null;
    let restoreRendering;
    if (resizeTextures) scene.addEventListener('model-loaded', resizeTextures, true);
    scene.id = S;
    scene.setAttribute('embedded', '');
    scene.setAttribute('xr-mode-ui','enabled: false');
    scene.setAttribute('renderer', lowMemory
      ? 'colorManagement: true; antialias: false; maxCanvasWidth: 1280; maxCanvasHeight: 720'
      : 'colorManagement: true; antialias: true');
    scene.setAttribute('fog', 'type: exponential; color: #111622; density: 0.007');
    host.current.appendChild(scene);
    scene.addEventListener(
      'renderstart',
      () => {
        if (!scene.renderer) return;
        scene.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
        if (lowMemory) restoreRendering = capDesktopRendering(scene, pauseRef);
      },
      { once: true },
    );
    Addscene(S);

    if (!lowMemory) ASSETS.forEach(([id, src]) => Addassetitem(S, 'scene-assets', id, src));
    const loadedModels = new Map();
    const modelWaiters = [];

    function entity(parent, id, attrs) {
      const modelId = attrs['gltf-model'];
      if (!lowMemory || !modelId) return Addentity(S, parent, id, attrs);
      const src = MODEL_URLS.get(modelId.slice(1));
      const { 'gltf-model': selector, ...properties } = attrs;
      if (!src) return Addentity(S, parent, id, properties);

      // Several bars and chairs use the same rigid GLB. Keep independent
      // transforms while sharing the loaded geometry, materials and textures.
      const source = loadedModels.get(src);
      if (!source) {
        const el = Addentity(S, parent, id, { ...properties, 'gltf-model': src });
        loadedModels.set(src, el);
        return el;
      }

      const el = Addentity(S, parent, id, properties);
      const attach = ({ detail }) => {
        const original = detail.model;
        let skinned = false;
        original.traverse((node) => { if (node.isSkinnedMesh) skinned = true; });
        if (skinned) {
          el.setAttribute('gltf-model', src);
          return;
        }
        const model = original.clone(true);
        el.setObject3D('mesh', model);
        el.emit('model-loaded', { format: 'gltf', model });
      };
      source.addEventListener('model-loaded', attach, { once: true });
      modelWaiters.push([source, attach]);
      return el;
    }

    // Sky + lights
    Addentity(S, null, 'env-sky', { tag: 'a-sky', color: '#131826' });
    Addentity(S, null, 'env-ambient', { light: 'type: ambient; color: #7a8fa6; intensity: 0.85' });
    Addentity(S, null, 'env-sun', { light: 'type: directional; color: #ffecd2; intensity: 1.1; castShadow: false', position: '15 30 10' });
    Addentity(S, null, 'env-fill', { light: 'type: directional; color: #38527a; intensity: 0.65', position: '-20 15 -15' });
    Addentity(S, null, 'env-cell', { light: LIGHT_CELL, position: '3.4 4.5 0' });

    // Player rig
    refs.walkref.current = Addentity(S, null, 'walkref', { position: '3.6 2.4 0' });
    refs.camref.current = Addentity(S, 'walkref', 'camref', { camera: 'near: 0.035; far: 260', position: '0 1.4 0' });
    refs.chooseref.current = entity('walkref', 'chooseref', {
      scale: '0.9 0.9 0.9',
      'gltf-model': '#nestedprisonerModel',
      rotation: '0 180 0',
      position: '0 0 0',
    });

    ENTITIES.forEach(([id, attrs]) => {
      refs[id].current = entity(null, id, attrs);
    });

    const models = [refs.chooseref.current, ...ENTITIES.filter(([,attrs])=>MODEL_URLS.has(attrs['gltf-model']?.slice(1))).map(([id])=>refs[id].current)];
    const began=performance.now();
    let timer;
    function check(){
      const gear=scene.renderer?.domElement.dataset.gear;
      const missing=models.filter(el=>!el.getObject3D?.('mesh'));
      const count=models.length-missing.length;
      if(gear==='error'||performance.now()-began>120000){
        console.error('Startup failed',missing.map(el=>el.id),gear,scene.dataset.physics);
        onMapStatus('error');return;
      }
      if(!missing.length && gear==='ready' && scene.dataset.physics && scene.isPlaying){
        scene.dataset.worldReady='1';
        if(scene.dataset.spawned){onMapStatus('ready');return;}
      }
      onMapStatus(missing.length?'Loading prison  ·  '+count+' / '+models.length:'Preparing hands and physics…');
      timer=setTimeout(check,120);
    }
    check();
    return () => {
      clearTimeout(timer);
      for (const [source, listener] of modelWaiters) source.removeEventListener('model-loaded', listener);
      if (resizeTextures) scene.removeEventListener('model-loaded', resizeTextures, true);
      restoreRendering?.();
      Delscene(S);
      ['walkref', 'camref', 'chooseref', ...ENTITIES.map(([id]) => id)].forEach((id) => {
        refs[id].current = null;
      });
    };
  }, []);

  return <div ref={host} style={{ position: 'absolute', inset: 0 }} />;
}
