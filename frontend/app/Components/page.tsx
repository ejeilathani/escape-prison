//@ts-nocheck
import React from 'react';

export default function MainComponents({
  refs
}: any) {

   const {
      walkref, camref, inventoryref,
      landref, saveRef, chooseref ,solidbarref , solidbarref1 , solidbarref2 , rasptool , brokensolidref ,brokensolidref1,
      progressfillref , alertfillref , roperef , coverref , chairref1 , chairref2 , chairref3 , NPC1pressE , npcpoliceref ,npcsetref  , celldoorref, 
    sleepref , buildingdoorref , idlesetref ,tableref, sawmachineref , rackref , kitref , logref} = refs;

  return (
    <a-scene
      embedded
      renderer="colorManagement: true; antialias: true"
      fog="type: exponential; color: #111622; density: 0.007"
    >
      <a-assets>
        <a-asset-item id="landModel" src="/assets/finalmap1.1.glb" />
        <a-asset-item id="prisonerModel" src="/assets/prisoner/prisoner.glb" />
        <a-asset-item id="nestedprisonerModel" src="/assets/prisoner/nestedActionFinalprisoner1.1.glb" />
        <a-asset-item id="idleprisonerModel" src="/assets/prisoner/idle.glb" />
        <a-asset-item id="solidbarModel" src="/assets/tools/solidwindow.glb" />
        <a-asset-item id="solidbarModel1" src="/assets/tools/solidwindow.glb" />
        <a-asset-item id="solidbarModel2" src="/assets/tools/solidwindow.glb" />
        <a-asset-item id="raspModel" src="/assets/tools/file_or_rasp.glb" />
        <a-asset-item id="brokensolid" src="/assets/tools/solid.glb" />
        <a-asset-item id="brokensolid1" src="/assets/tools/solid.glb" />
        <a-asset-item id="ropeModel" src="/assets/tools/coverrope.glb" />
        <a-asset-item id="coverModel" src="/assets/tools/cover.glb" />
        <a-asset-item id="chairModel1" src="/assets/tools/chair.glb" />
        <a-asset-item id="chairModel2" src="/assets/tools/chair.glb" />
        <a-asset-item id="chairModel3" src="/assets/tools/chair.glb" />
        <a-asset-item id="nestedpoliceModel" src="/assets/police/policenestedaction.glb" />
        <a-asset-item id="settalkModel" src="/assets/prisoner/settalk.glb" />
        <a-asset-item id="idlesetModel" src="/assets/prisoner/sit_idle.glb" />
        <a-asset-item id="celldoorModel" src="/assets/Doors/movingcelldoor.glb" />
        <a-asset-item id="sleepModel" src="/assets/prisoner/sleep.glb" />
        <a-asset-item id="buildingcelldoorModel" src="/assets/Doors/outsidedoor1.glb" />
        <a-asset-item id="tableModel" src="/assets/tools/table.glb" />
        <a-asset-item id="sawmachineModel" src="/assets/tools/sawmachine.glb" />
      <a-asset-item id = "rackModel" src = "/assets/tools/worn_metal_rack.glb"/>
      <a-asset-item id="kitModel" src="/assets/tools/metal_tool_kit_box.glb"/>
      <a-asset-item id="logModel" src="/assets/tools/log.glb"/>
      </a-assets>

            {/* Atmospheric skybox */}
      <a-sky id="env-sky" color="#131826"></a-sky>

      {/* Lighting: Ambient + Directional Key Light + Cell Rim Lights */}
      <a-entity id="env-ambient" light="type: ambient; color: #7a8fa6; intensity: 0.85"></a-entity>
      <a-entity
        id="env-sun"
        light="type: directional; color: #ffecd2; intensity: 1.1; castShadow: false"
        position="15 30 10"
      ></a-entity>
      <a-entity
        id="env-fill"
        light="type: directional; color: #38527a; intensity: 0.65"
        position="-20 15 -15"
      ></a-entity>
      
      {/* Interior warm cell point light */}
      <a-entity
        id="env-cell"
        light="type: point; color: #ff9d47; intensity: 1.2; distance: 16; decay: 2"
        position="3.4 4.5 0"
      ></a-entity>
      {/* Interior warm cell point light */}
      <a-entity
        light="type: point; color: #ff9d47; intensity: 1.2; distance: 16; decay: 2"
        position="3.4 4.5 0"
      ></a-entity>

      {/* Player rig */}
      <a-entity position="3.4 2.6 0" ref={walkref}>
        <a-entity camera="" ref={camref} position="0 1.4 0"></a-entity>
        <a-entity
          scale="0.9 0.9 0.9"
          ref={chooseref}
          gltf-model="#nestedprisonerModel"
          rotation="0 180 0"
          position="0 0 0"
        ></a-entity>
      </a-entity>

      {/* Environment */}
      <a-entity
        ref={landref}
        gltf-model="#landModel"
        position="0 0 0"
        scale="1 1 1"
        matrixAutoUpdate="false"
      ></a-entity>

      {/*Saw machine*/}
      <a-entity
      ref =  {sawmachineref}
      gltf-model = "#sawmachineModel"
      visible = "false"
      ></a-entity>
      
      <a-entity
      ref =  {tableref}
      gltf-model = "#tableModel"
      visible = "false"
      ></a-entity>

      {/*rack*/}
      <a-entity
      ref = {rackref}
      gltf-model = "#rackModel"
      visible = "false"
      ></a-entity>


      {/*kit*/}
<a-entity
ref={kitref}
gltf-model="#kitModel"
visible="false"
></a-entity>

      {/* Cell window bars */}
      <a-entity
        ref={solidbarref}
        gltf-model="#solidbarModel"
        position="1.4 4.64 0.67"
        scale="1 1 1"
        matrixAutoUpdate="false"
      ></a-entity>

      {/*logs*/}
    <a-entity
     ref = {logref}
     gltf-model = "#logModel"
    ></a-entity>

      <a-entity
        ref={solidbarref1}
        gltf-model="#solidbarModel1"
        position="1.57 4.64 0.779"
        scale="1 1 1"
        matrixAutoUpdate="false"
      ></a-entity>

      <a-entity
        ref={solidbarref2}
        gltf-model="#solidbarModel2"
        position="1.73 4.64 0.929"
        scale="1 1 1"
        matrixAutoUpdate="false"
      ></a-entity>

      {/* Broken bars */}
      <a-entity
        ref={brokensolidref}
        gltf-model="#brokensolid"
        position="1.493 4.33 0.65"
        scale="1 1 1"
        matrixAutoUpdate="false"
      ></a-entity>

      <a-entity
        ref={brokensolidref1}
        gltf-model="#brokensolid1"
        position="1.66 4.33 0.759"
        scale="1 1 1"
        matrixAutoUpdate="false"
      ></a-entity>

      {/* Tools */}
      <a-entity
        ref={rasptool}
        gltf-model="#raspModel"
        position="34.00  0.7  -12.74"
        rotation = "0 140 90"
        scale="0.0025 0.0013 0.0025"
        matrixAutoUpdate="false"
      ></a-entity>

      <a-entity
        ref={roperef}
        gltf-model="#ropeModel"
        scale="1 1 1"
        position="1.72 1.23 1.15"
        rotation="0 200 0"
        matrixAutoUpdate="false"
        visible="false"
      ></a-entity>

      <a-entity
        ref={coverref}
        gltf-model="#coverModel"
        scale="1 1 1"
        position="2.1 3 -0.5"
        rotation="0 -35 0"
      ></a-entity>

      {/* Yard chairs */}
      <a-entity
        ref={chairref1}
        gltf-model="#chairModel1"
        scale="1 1 1"
        position="-26.5 0 -26.1"
        rotation="0 0 0"
        matrixAutoUpdate="false"
      ></a-entity>

      <a-entity
        ref={chairref2}
        gltf-model="#chairModel2"
        scale="1 1 1"
        position="-22.5 0 -31.1"
        rotation="0 0 0"
        matrixAutoUpdate="false"
      ></a-entity>

      <a-entity
        ref={chairref3}
        gltf-model="#chairModel3"
        scale="1 1 1"
        position="-30.5 0 -31.1"
        rotation="0 0 0"
        matrixAutoUpdate="false"
      ></a-entity>

      {/* Template NPC entities for cloning */}
      <a-entity ref={npcpoliceref} gltf-model="#nestedpoliceModel" visible="false"></a-entity>

      <a-entity
        ref={npcsetref}
        gltf-model="#settalkModel"
        scale="1 1 1"
        position="-11.3 0 -24.61"
        rotation="0 270 0"
        animation-mixer="clip: set; loop: repeat"
      ></a-entity>

      <a-entity ref={idlesetref} gltf-model="#idlesetModel" visible="false"></a-entity>
      <a-entity ref={celldoorref} gltf-model="#celldoorModel"></a-entity>
      <a-entity ref={sleepref} gltf-model="#sleepModel" visible="false"></a-entity>
      <a-entity ref={buildingdoorref} gltf-model="#buildingcelldoorModel" visible="false"></a-entity>
    </a-scene>
  );
}
