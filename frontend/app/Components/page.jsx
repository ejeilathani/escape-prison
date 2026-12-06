'use client';
import { useEffect, useRef } from 'react';
import { Addscene, Delscene, Addassetitem, Addentity } from 'aframe-tags-helper';

const S = 'main';

const ASSETS = [
  ['landModel', '/assets/finalmap2.0.glb'],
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
  ['logModel', '/assets/tools/log.glb'],
  ['stoveModel','/assets/kitchentools/stove.glb'],
  ['potModel','/assets/kitchentools/pot.glb'],
  ['tomatoModel','/assets/kitchentools/tomato_can.glb'],
  ['spaghettiModel','/assets/kitchentools/spaghetti_can.glb'],
  ['unknowncanModel','/assets/kitchentools/unknown_can.glb'],
  ['beanscanModel','/assets/kitchentools/beans_can.glb'],
   ['checkencanModel','/assets/kitchentools/checken_can.glb'],
   ['hammerModel','/assets/tools/hammer.glb'],
   ['marbleModel','/assets/kitchentools/marble.glb'],
  ['halfmarbleModel' , '/assets/kitchentools/halfmarble.glb'],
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

export default function MainComponents({ refs }) {
  const host = useRef(null);

  useEffect(() => {
    if (!refs || !host.current) return;

    const scene = document.createElement('a-scene');
    scene.id = S;
    scene.setAttribute('embedded', '');
    scene.setAttribute('renderer', 'colorManagement: true; antialias: true');
    scene.setAttribute('fog', 'type: exponential; color: #111622; density: 0.007');
    host.current.appendChild(scene);
    scene.addEventListener(
      'renderstart',
      () => scene.renderer?.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)),
      { once: true },
    );
    Addscene(S);

    ASSETS.forEach(([id, src]) => Addassetitem(S, 'scene-assets', id, src));

    // Sky + lights
    Addentity(S, null, 'env-sky', { tag: 'a-sky', color: '#131826' });
    Addentity(S, null, 'env-ambient', { light: 'type: ambient; color: #7a8fa6; intensity: 0.85' });
    Addentity(S, null, 'env-sun', { light: 'type: directional; color: #ffecd2; intensity: 1.1; castShadow: false', position: '15 30 10' });
    Addentity(S, null, 'env-fill', { light: 'type: directional; color: #38527a; intensity: 0.65', position: '-20 15 -15' });
    Addentity(S, null, 'env-cell', { light: LIGHT_CELL, position: '3.4 4.5 0' });

    // Player rig
    refs.walkref.current = Addentity(S, null, 'walkref', { position: '3.6, 2.4, 0' });
    refs.camref.current = Addentity(S, 'walkref', 'camref', { camera: '', position: '0 1.4 0' });
    refs.chooseref.current = Addentity(S, 'walkref', 'chooseref', {
      scale: '0.9 0.9 0.9',
      'gltf-model': '#nestedprisonerModel',
      rotation: '0 180 0',
      position: '0 0 0',
    });

    ENTITIES.forEach(([id, attrs]) => {
      refs[id].current = Addentity(S, null, id, attrs);
    });

    return () => {
      Delscene(S);
      ['walkref', 'camref', 'chooseref', ...ENTITIES.map(([id]) => id)].forEach((id) => {
        refs[id].current = null;
      });
    };
  }, []);

  return <div ref={host} style={{ position: 'absolute', inset: 0 }} />;
}