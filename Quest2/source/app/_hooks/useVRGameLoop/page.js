'use client'
import { quest } from '@/app/_utils/quest';
import { mouseCamera } from '@/app/_utils/mouseCamera';
import {useEffect ,useRef} from "react";
import {
  GravityAndWithJump,
  setupSubclips,
  setAnimation,
  POLICE_RANGES,
  spawnNpc,
  spawnDoor,
  npcPatrol,
  spawnSleep,
  spawnLight,
  updateLight,
  resetLight,
  lightHitsPlayer
} from "@/app/_utils/vrPhysics/page";
import { loadRapier, createPhysics, FORCE_DOUBLE_SIDE } from "@/app/_utils/vrPhysics/rapier";
import { graphicsMode, loadSettings, makeAudio } from "@/app/_utils/settings";
import { saveSlot, loadSlot, latestSlot } from "@/app/_utils/saveStore";
import { talkOpen } from "@/app/_utils/dayConversations";
import { MISSION_LOCATIONS, STEP_RADIUS, stepOf } from "@/app/_utils/missionLocations.js";

export function useVRGameLoop(refs, itemsref, setItems, pauseRef, timerRef, setPause, setinterialtimer , setChatStep, setPhase, setNpcList, setInteractPrompt, onPoliceAction, onLightHitPlayer, setMission, touchInput) {
  /*------------Thermometer-----------*/
    const progress_firstbar = useRef(0);
    const progress_secondbar = useRef(0);
    const progress_rock = useRef(0);
  useEffect(() => {
    require('aframe');
    require('aframe-extras');

    const THREE = window.AFRAME.THREE;

    const lowMemory = graphicsMode() === 'low';
    const mixerRangeSquared = lowMemory ? 28 ** 2 : 50 ** 2;

    const {
      walkref, camref, inventoryref,
      landref, saveRef, chooseref ,solidbarref , solidbarref1 , solidbarref2 , rasptool , brokensolidref ,brokensolidref1,
      progressfillref , alertfillref , roperef , coverref , chairref1 , chairref2 , chairref3 , bedref , NPC1pressE , npcpoliceref ,npcsetref  , celldoorref, 
    sleepref , buildingdoorref , idlesetref ,tableref, sawmachineref , kitref , rackref , logref , idleprisonerref , idlepoliceref , stoveref , spaghettiref  ,unknowncanref , tomatoref ,beansref , checkencanref
     , hammerref ,brokenmarbleref, halfmarbleref , marbleref , lightref , lightEffectref  , plateref , thickdoorref , fencedoorref } = refs;

    
    const footstepSounds = [
      makeAudio('/assets/playeraudio/pl_step1.wav'),
      makeAudio('/assets/playeraudio/pl_step2.wav'),
      makeAudio('/assets/playeraudio/pl_step3.wav'),
      makeAudio('/assets/playeraudio/pl_step4.wav'),
      makeAudio('/assets/playeraudio/pl_jump1.wav'),
      makeAudio('/assets/playeraudio/pl_jump2.wav'),
      makeAudio('/assets/playeraudio/pl_ladder1.wav'),
      makeAudio('/assets/playeraudio/pl_ladder2.wav'),
      makeAudio('/assets/playeraudio/pl_ladder3.wav'),
      makeAudio('/assets/playeraudio/pl_ladder4.wav'),
    ];

    const doorSounds = [
      makeAudio('/assets/dooraudio/doormove9.wav'),
      makeAudio('/assets/dooraudio/doormove10.wav'),
      makeAudio('/assets/dooraudio/lockeddoor.flac'),
    ];

    const menuSounds = [
      makeAudio('/assets/menuaudio/launch_upmenu1.wav'),
      makeAudio('/assets/menuaudio/launch_dnmenu1.wav'),
    ];

    const hammerSound = makeAudio('/assets/tools/toolsSoundeffect/dragon-studio-hammer-smash-effect-382731.mp3');
    /*--------------------Subclips setup & animation-mixer-----------------*/
    let clipsReady = false;
    let policeReady = false;
    let currentClip = '';
    let animationRetry = 0;

    const npcs = [];
        let listOpen = false;
    const openList = () => {
      listOpen = true;
      setNpcList(true);
      if (document.pointerLockElement) document.exitPointerLock();
    };
    const closeList = () => {
      listOpen = false;
      setNpcList(false);
    };



    const policeNpcs = [];
    let npcsSpawned = false;
    const NPC_SPAWNS = [
      { x: 4.6, y: 2.6, z: 0, yaw: 180, clip: 'idle', dealer: false, cellmate: true, show: 'night' },
      { x: -25.31 , y : 0 , z : -17.69 ,yaw : 270 , clip : 'idle', patrol: { walkDistance: 8, walkSpeed: 1.2, idleTime: 3 }, dealer: true },
      { x: -12.42, y: 0, z: -25.9, yaw: 30, clip: 'idle', dealer: false, cellmate: true, show: 'day' },
      {x : 9.27 , y : 0 , z : -11.83 , yaw :  -155 , scale : 0.9 , clip : "idle" , dealer : false , cellmate : false , gang : true , show : "day"},
      {x : 7.80 , y : 0 , z : -11.30 , yaw :-185 , scale : 0.9 , clip : "idle" , dealer : false , cellmate : false , gang : true , show : "day"},
      {x :6.51 , y : 0 , z : -12.58 , yaw :180 , scale : 0.9 , clip : "idle" , dealer : false , cellmate : false , gang : true , show : "day"},
      {x :18.71 , y : 0 , z :-6.50 , yaw :180 , scale : 0.9 , clip : "idle" , dealer : false , cellmate : false , kid : true , show : "day"},
      {x :16.30 , y : 0 , z :-34.82 , yaw :0 , scale : 0.9 , clip : "idle" , dealer : false , cellmate : false , kid : false , missionC : true , show : "day"},
      {x : -29.61, y : 0, z : -24.64, yaw :90, scale : 1.07, clip : "sit", dealer : false , cellmate : false , missionA : true , show : 'day'},
      {x : 37.42, y : 0, z : -34.42, yaw : -45, scale : 0.9, clip : "idle", dealer : false , cellmate : false , missionFinal : true , show : 'day'},
      ];

    let policeSpawned = false;
    const POLICE_SPAWNS = [
      { x: 33.34, y: 0, z: 39.98, yaw: 0, scale: 0.8, clip: 'idle' },
      { x: 64.38, y: 24.2, z: -61.4, yaw: 0, scale: 0.8, clip: 'idle' },
      { x: 0.85, y: 2.8, z: -5.11, yaw: 230, scale: 0.8, clip: 'idle' , patrol: { walkDistance:12, walkSpeed: 1.2, idleTime: 3 ,  nightYaw: 0  } },
      { x: 5.88, y: 2.8, z: -10.56, yaw:230, scale: 0.8, clip: 'idle' , patrol: { walkDistance: 12, walkSpeed: 1.2, idleTime: 3 ,  nightYaw: 0  } },
      { x: 5.07, y: 0.09, z: -9.15, yaw: 50, scale: 0.8, clip: 'idle' },
      { x: 2.42, y: 0.09, z: -6.12, yaw: 50, scale: 0.8, clip: 'idle' },
      { x: -41.12, y: 0, z:-29.42, yaw: 50, scale: 0.8, clip: 'idle' },
      { x: 0.811, y: 0, z:-7.53, yaw: -130, scale: 0.8, clip: 'idle' },
      { x: 2.267, y: 0, z:-29.55, yaw: -45, scale: 0.8, clip: 'idle' },
      { x: -36.95, y: 0, z:-9.49, yaw: 140, scale: 0.8, clip: 'idle' },
    ];


const SEARCH_SPAWNS = [
  { x: 28.42, y: 0, z: -15.31, yaw: 50, scale: 0.9, clip: 'idle' },
];
const SEARCH_CHANCE = {
  
};
const SEARCH_TIME = 5;
const SEARCH_COOLDOWN = 20;
const PRISON_SPAWN = { x : 3.4 , y : 2.6 , z : 0 };
let searchT = 0;
let searchCool = 0;
const WORK_SKIP = 30;  
const WORK_ENERGY = 50;
const addEnergy = (v) => {
  const e = Math.min(100, Math.max(0, (refs.energyref?.current ?? 100) + v));
  refs.energyref.current = e;
  if (typeof refs.setEnergy === 'function') refs.setEnergy(e);
};
const setPlate = (show) => {
  const p = props.find((x) => x.spawn.src === 'plate');
  if (p) p.el.object3D.visible = show;
};
let worked = false; 
let searchedOk = false;
let leftWorkshop = false;
let insideDx = 0, insideDz = 0;
let plateTaken = false;
refs.dayFlags = () => ({ worked, plateTaken });

/* called by the saw minigame (SawGame) when the player finishes it */
refs.completeWork = () => {
  if (worked) return;
  worked = true;
  phaseT -= WORK_SKIP;
  const left = Math.max(0, (refs.energyref?.current ?? 100) - WORK_ENERGY);
  refs.energyref.current = left;
  if (typeof refs.setEnergy === 'function') refs.setEnergy(left);
};

/* stash under the bed: aim the crosshair at the box and press E */
const STASH = { x: 1.71, y: 2.75, z: -0.15, size: 0.7, reach: 2 }; // size = box edge in metres
const stashBox = new THREE.Box3().setFromCenterAndSize(
  new THREE.Vector3(STASH.x, STASH.y, STASH.z),
  new THREE.Vector3(STASH.size, STASH.size, STASH.size)
);
const stashHit = new THREE.Vector3();
/* only true while the crosshair is on the box itself */
const nearStash = () => {
  const cam = getCam();
  if (!cam || pauseRef.current) return false;
  aimAt(cam);
  const p = raycaster.ray.intersectBox(stashBox, stashHit);
  return !!p && p.distanceTo(raycaster.ray.origin) <= STASH.reach;
};
const stashBlocked = () =>
  IsHovered(solidbarref, HOVERDIST) || IsHovered(solidbarref1, HOVERDIST) || IsHovered(solidbarref2, HOVERDIST) ||
  IsPickable(rasptool, PICKUPDIST) || IsPickable(coverref, PICKUPDIST);

    const doors = [];
    let doorsSpawned = false;
    const DOOR_SPAWNS = [
  { x: 3.95, y: 2.73, z: -1.05, yaw: -40, scale: 1, cell: true, src: 'cell', clip: 'door_lambert24_0.004Action.001' },
  { x: 3.19, y: 0.09, z:-8.95, yaw: -35, scale: 0.8, cell: true, src: 'building', clip : 'doorAction' },
  { x: 1, y: 0.09, z:-31.88, yaw: 75, scale: 0.8, cell: true, src: 'building', clip : 'doorAction' },
  { x: -39.4, y: 0.09, z:-32.4, yaw: -200, scale: 0.8, cell: true, src: 'building', clip : 'doorAction'},
  { x: -40.05, y: 0.09, z:-11.4, yaw: -120, scale: 0.8, cell: true, src: 'building', clip : 'doorAction'},
  { x :26.49 , y :0 , z : -14.7,yaw : -205,scale: 1, cell: true, src: 'thick', clip: 'thickdooraction' },
  { x :25.95 , y :0 , z : -27.12,yaw : -145,scale: 1, cell: true,src: 'thick', clip: 'thickdooraction' }
];


const moveDoors = (isDay) => doors.forEach((d) => {
  const n = d.spawn.night;
  if (!n) return;
  const o = Object.values(d).find((v) => v?.isObject3D) || Object.values(d).find((v) => v?.object3D)?.object3D;
  if (!o) return;
  o.userData.base ||= { x: o.position.x, y: o.position.y, z: o.position.z, ry: o.rotation.y };
  const b = o.userData.base, s = d.spawn, k = isDay ? 0 : 1;
  o.position.set(b.x + k * (n.x - s.x), b.y + k * (n.y - s.y), b.z + k * (n.z - s.z));
  o.rotation.y = b.ry + k * THREE.MathUtils.degToRad(n.yaw - s.yaw);
});


const props = [];
let propsSpawned = false;
const PROP_SPAWNS = [
  
  { x: 26.73, y: 0.09, z: -11.12, yaw: -37, scale: 2.6, src: 'table' },
  { x: 26.73, y: 1.00, z: -11.12, yaw: 55,scale: 0.38, src: 'saw' },
  { x: 32.3, y: 0, z: -14.06, yaw: -37, scale: 1.2, src: 'rack' },
  { x: 34.09, y: 0, z: -12.65, yaw:-37, scale: 1.2, src: 'rack' },
  { x: 34.09, y: 0.5, z: -12.65, yaw:-37, scale: 0.7, src: 'toolkit' },
   { x: 38.42, y: 0, z:-9.04, yaw:50, scale: 0.5, src: 'log' },
{ x: 32.23, y: 0.5, z: -14, yaw:-37, scale: 0.7, src: 'toolkit' },
{x : 32.23 , y : 0.7 ,z :  -14 , yaw : -37 , scale : 0.02 , src : 'hammer'},
{ x: 36.87, y: 1.035, z: -34.17, yaw: -55, scale:0.8, src: 'plate' },
{x : 5.22 , y : 0 , z : -20.2 , yaw  : 93 , scaleX : 1.4 , scaleZ : 1.5 , scaleY : 1.4 , src : 'fencedoor',
  day : { x : 4.52 , y : 0 , z : -20.85 , yaw : 178 , scaleX : 1.4 , scaleY : 1.4 , scaleZ : 1.4 } }
   ];

   const sleepernpcs = [];
   let sleepSpawned = false;
    const SLEEP_SPAWNS = [
      { x: 10.58, y: 3.22, z: -10.58, yaw: -35, scale: 1, clip: 'sleep' },
      { x: 12.48, y: 3.22, z: -8.88, yaw: -35, scale: 1, clip: 'sleep' },
      { x: 14.5, y: 3.22, z: -7.31, yaw: -35, scale: 1, clip: 'sleep' },
      { x: 16.2, y: 3.22, z: -5.58, yaw: -35, scale: 1, clip: 'sleep' },
      { x: 16.2, y: 0.62, z: -5.58, yaw: -35, scale: 1, clip: 'sleep' },
      { x: 10.58, y: 0.62, z: -10.58, yaw: -35, scale: 1, clip: 'sleep' },
      { x: 12.48, y: 0.62, z: -8.88, yaw: -35, scale: 1, clip: 'sleep' },
      { x: 14.5, y: 0.62, z: -7.31, yaw: -35, scale: 1, clip: 'sleep' },
    ];

    /*--------------------day / night cycle-----------------*/
const DAY_TIME = 120;
const NIGHT_TIME = 60;
const SLEEP_KEY = 'KeyZ';
const CELL_SPAWN = { x: 3.4, y: 2.6, z: 0 };
const DAY_SPAWN  = { x: 32.61, y: 0, z: -10.43 };
let phase = 'night';
let phaseT = NIGHT_TIME;
let shownSec = NIGHT_TIME;

/*--------------------mission tracking-----------------*/
/*
  activeMission reflects the current mission the player is in.
  Values: null | 'intro' | 'night1' | 'missionA' | 'missionB' | 'missionC' | 'missionFinal' | 'escape'

  When the light catches the player we call resetMission() which
  reverts all progress for the current mission back to its start state,
  respawns the player, and closes any open dialogue.
*/
let activeMission = null;

const setActiveMission = (key) => {
  activeMission = key;
  if (typeof setMission === 'function') setMission(key);
};

/* store the state at the START of each mission so we can roll back */
const missionCheckpoint = {
  items: [],
  bar1: 0,
  bar2: 0,
  rock: 0,
  yaw: 0,
  position: null,
  missionRef: null,
  missionBRef: null,
  missionCRef: null,
  missionFinalRef: null,
  kidDealRef: null,
  dealRef: null,
  stash: [],
};

const saveMissionCheckpoint = (spawnPos) => {
  missionCheckpoint.items       = [...(itemsref.current ?? [])];
  missionCheckpoint.bar1        = progress_firstbar.current;
  missionCheckpoint.bar2        = progress_secondbar.current;
  missionCheckpoint.rock        = progress_rock.current;
  missionCheckpoint.yaw         = yaw;
  missionCheckpoint.position    = spawnPos ?? null;
  missionCheckpoint.missionRef      = refs.missionRef?.current ?? null;
  missionCheckpoint.missionBRef     = refs.missionBRef?.current ?? null;
  missionCheckpoint.missionCRef     = refs.missionCRef?.current ?? null;
  missionCheckpoint.missionFinalRef = refs.missionFinalRef?.current ?? null;
  missionCheckpoint.kidDealRef      = refs.kidDealRef?.current ?? null;
  missionCheckpoint.dealRef         = refs.dealRef?.current ?? null;
  missionCheckpoint.stash           = [...(refs.stash?.get?.() ?? [])];
};

const resetMission = () => {
  /* restore inventory (a tool picked up during the mission goes back to where it was) */
  setItems([...missionCheckpoint.items]);
  refs.stash?.set?.([...(missionCheckpoint.stash ?? [])]);
  const hadItem = (url) => missionCheckpoint.items.includes(url);
  if (!hadItem('/assets/tools/rasp.png') && rasptool?.current) rasptool.current.object3D.visible = true;
  if (!hadItem('/assets/tools/cover.jpg') && coverref?.current) coverref.current.object3D.visible = true;
  const hammerProp = props.find((p) => p.spawn.src === 'hammer');
  if (hammerProp && !hadItem(HAMMER) && !hammerProp.el.object3D.visible) {
    hammerProp.el.object3D.visible = true;
    hammerProp.el.object3D.updateMatrixWorld(true);
    hammerProp.phys = physics.addStatic(hammerProp.mesh);
  }

  /* restore bar progress visually */
  progress_firstbar.current = missionCheckpoint.bar1;
  progress_secondbar.current = missionCheckpoint.bar2;
  drawGauges(progress_firstbar);

  /* restore bar 3D visibility */
  if (progress_firstbar.current < 100) {
    if (solidbarref?.current)   solidbarref.current.object3D.visible = true;
    if (brokensolidref?.current) brokensolidref.current.object3D.visible = false;
  }
  if (progress_secondbar.current < 100) {
    if (solidbarref1?.current)    solidbarref1.current.object3D.visible = true;
    if (brokensolidref1?.current) brokensolidref1.current.object3D.visible = false;
    if (roperef?.current)         roperef.current.object3D.visible = false;
  }

  /* restore rock progress (a rock already broken when the mission started stays broken) */
  progress_rock.current = missionCheckpoint.rock;
  if (progress_rock.current < 100 && brokenmarbleref?.current && !brokenmarbleref.current.object3D.visible) {
    brokenmarbleref.current.object3D.visible = true;
    marblePrepared = false; // prepareMarble() adds the rock collider again
  }
  drawGauges(progress_rock);
  setGauges(false);

  /* restore mission flags */
  if (refs.missionRef)      refs.missionRef.current      = missionCheckpoint.missionRef;
  if (refs.missionBRef)     refs.missionBRef.current     = missionCheckpoint.missionBRef;
  if (refs.missionCRef)     refs.missionCRef.current     = missionCheckpoint.missionCRef;
  if (refs.missionFinalRef) refs.missionFinalRef.current = missionCheckpoint.missionFinalRef;
  if (refs.kidDealRef)      refs.kidDealRef.current      = missionCheckpoint.kidDealRef;
  if (refs.dealRef)         refs.dealRef.current         = missionCheckpoint.dealRef;

  /* close any open dialogue */
  setChatStep(-1);
  closeList();

  /* back to where the mission started */
  if (activeMission === 'breakRock' && windowStart) replayWindowEscape();
  else teleportPlayer(missionCheckpoint.position ?? CELL_SPAWN, missionCheckpoint.yaw);

  /* notify parent (triggers red flash overlay) */
  if (typeof onLightHitPlayer === 'function') onLightHitPlayer();
};

/* hook for the parent to set a one-time reset callback */
refs.onLightHit = resetMission;

const CELL_YAW = DOOR_SPAWNS[0].yaw;

const rebuildCellDoor = () => {
  const scn = document.querySelector('a-scene');
  const old = doors[0];
  if (!scn || !old) return;
  if (old.mixer) { old.mixer.stopAllAction(); old.mixer.uncacheRoot(old.mesh); }
  old.dispose();
  old.phys?.remove();
  const s = DOOR_SPAWNS[0];
  const d = spawnDoor(THREE, celldoorref, scn, s);
  if (!d) return;
  const anims = celldoorref.current.getObject3D('mesh').animations;
  d.clip = s.clip ? (anims.find((c) => c.name === s.clip) || anims[0]) : null;
  prepareSpawnedDoor(d);
  doors[0] = d;
};


const setDoor = (open) => {
  moveDoors(open);
  if (DOOR_SPAWNS[0].yaw !== CELL_YAW) { DOOR_SPAWNS[0].yaw = CELL_YAW; rebuildCellDoor(); }
  [celldoorref, buildingdoorref].forEach((r) => { if (r?.current) r.current.object3D.visible = false; }); // the source door models stay hidden, only their clones are shown
  doors.forEach((d) => {
    if (!d.spawn.cell) return;
    d.el.object3D.visible = true;
    // an opening door swings out of the way: its (static) collider is switched off while it is open
    d.phys?.suppress(open && !!d.clip);
    if (d.mixer) { d.mixer.stopAllAction(); d.mixer.uncacheRoot(d.mesh); d.mixer = null; }
    if (!open || !d.clip) return;
    d.mixer = new THREE.AnimationMixer(d.mesh);
    const action = d.mixer.clipAction(d.clip);
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
  });
};

const setSleepers = (show) => sleepernpcs.forEach((n) => { n.el.object3D.visible = show; });
let activeDealer = null;
let dealerSeated = true;
let days = 0; // day 1 always shows the sitting dealer, then it is random
// every dealer: the NPC_SPAWNS ones (dealer: true) + the sitting entity (npcsetref)
const dealerEls = () => [...npcs.filter((n) => n.isDealer).map((n) => n.el), npcsetref?.current].filter(Boolean);
const pickDealer = (seated = false) => {
  const d = dealerEls();
  activeDealer = seated && npcsetref?.current ? npcsetref.current : d.length ? d[Math.floor(Math.random() * d.length)] : null;
  dealerSeated = activeDealer === npcsetref?.current;
};
const restoreDealer = () => {
  activeDealer = (dealerSeated ? npcsetref?.current : npcs.find((n) => n.isDealer)?.el) ?? null;
};
/* props with a `day` transform (the fence door): night = the spawn values, day = spawn.day. Its collider is rebuilt at the new place */
const applyPropPhase = () => props.forEach((p) => {
  const t = p.spawn.day;
  if (!t) return;
  const key = phase === 'day' ? 'day' : 'night';
  if ((p.curPhase ?? 'night') === key) return;
  p.curPhase = key;
  const s = key === 'day' ? t : p.spawn;
  const o = p.el.object3D;
  o.position.set(s.x, s.y, s.z);
  o.rotation.set(0, THREE.MathUtils.degToRad(s.yaw ?? 0), 0);
  o.scale.set(s.scaleX ?? s.scale ?? 1, s.scaleY ?? s.scale ?? 1, s.scaleZ ?? s.scale ?? 1);
  o.updateMatrixWorld(true);
  p.phys?.remove();
  p.phys = physics.addStatic(p.mesh);
});

const setNpcVisibility = () => {
  dealerEls().forEach((el) => { el.object3D.visible = !activeDealer || el === activeDealer; });
  npcs.forEach((n) => { if (!n.isDealer && n.spawn?.show) n.el.object3D.visible = n.spawn.show === phase; });
  npcs.forEach((n) => { if (n.isSearcher) n.el.object3D.visible = phase === 'day'; }); // workshop searcher: day only
  lights.forEach((l) => { l.el.object3D.visible = l.fxEl.object3D.visible = phase === 'night' && !l.locked; }); // light props: night only
  applyPropPhase();
};

const resetNpc = (n) => {
  const s = n.spawn;
  if (!s) return;
  n.el.setAttribute('position', { x: s.x, y: s.y, z: s.z });
  n.el.setAttribute('rotation', { x: 0, y: s.yaw ?? 0, z: 0 });
  n.physics.vy = 0;
  n.physics.onGround = false;
  n.patrolState = null;
  n.play(s.clip ?? 'idle', 0);
};

const TELEPORT_DISABLED = false;

const respawnPlayer = (spawn = CELL_SPAWN) => {
  searchT = 0;
  const p = walkref.current.object3D;
  if (!TELEPORT_DISABLED) p.position.set(spawn.x, spawn.y, spawn.z); 
  yaw = 0;
  pitch = 0;
  p.rotation.y = 0;
  camref.current.object3D.rotation.x = 0;
  playerPhysics.vy = 0;
};

/* mission reset: always moves the player (respawnPlayer is switched off by TELEPORT_DISABLED) and keeps the look direction of the mission start */
const teleportPlayer = (pos, lookYaw = 0) => {
  searchT = 0;
  const p = walkref.current.object3D;
  p.position.set(pos.x, pos.y, pos.z);
  yaw = lookYaw;
  pitch = 0;
  p.rotation.y = yaw;
  camref.current.object3D.rotation.x = 0;
  playerPhysics.vy = 0;
  playerPhysics.nx = pos.x;
  playerPhysics.nz = pos.z;
};

let dawn = null;
let retryUntil = 0;
let retryText = '';
const storyDay = () => phase === 'day' && days >= 1 && days <= 4;
const dailyTarget = () => {
  if (!storyDay()) return null;
  if (days === 1) return refs.missionRef.current === 'won' ? null : 'missionA';
  if (days === 2) {
    if (refs.kidDealRef.current !== 'accepted') return 'talk_to_kid';
    return refs.missionCRef.current === 'won' ? null : 'missionC';
  }
  if (days === 3) {
    if (refs.missionBRef.current !== 'won') return 'missionB';
    return refs.kidPaidRef.current ? null : 'back_to_kid';
  }
  if (!refs.morning4DoneRef.current) return 'morning4';
  return refs.missionFinalRef.current === 'won' ? null : 'missionFinal';
};
const remaining = () => !storyDay() ? null : !worked ? 'Work' : !plateTaken ? 'Meal' : dailyTarget();
const dayMarker = () => {
  if (!worked || !plateTaken) return ['','missionA','talk_to_kid','missionB','morning4'][days];
  return dailyTarget() || 'dayComplete';
};
refs.lockDayMarker = key => storyDay() ? dayMarker() : key;
const resetSteps = () => { for (const k of Object.keys(stepOf)) delete stepOf[k]; };
const canEscape = () => days >= 4 && refs.missionFinalRef.current === 'won' && !storyDay();
const startNight = () => {
  if (phase !== 'day') return;
  const missing = remaining();
  if (missing) {
    retryText = 'Day ' + days + ' restarted · Missing: ' + (MISSION_LOCATIONS[missing]?.label || missing);
    if (dawn) restoreSave(JSON.parse(JSON.stringify(dawn)));
    retryUntil = performance.now() + 4200;
    startDay(true);
    return;
  }
  dawn = null;
  retryUntil = 0;

  setPlate(false);
  phase = 'night';
  setActiveMission(days >= 4 ? 'breakBars' : 'night' + (days+1));
  phaseT = NIGHT_TIME;
  shownSec = NIGHT_TIME;
  setPhase('night');
  setinterialtimer(NIGHT_TIME);
  setChatStep(-1);
  closeList();
  respawnPlayer();
  setDoor(false);
  setSleepers(true);

  
  setNpcVisibility();
  saveMissionCheckpoint(CELL_SPAWN);
};

const startDay = (retry=false) => {
  if (!retry) retryUntil=0;
  dawn=null;
  resetSteps();
  closeList();
  setChatStep(-1);
  refs.energyref.current=100;
  refs.setEnergy(100);
  searchCool=policeCool=0;
  JumpEffects=false;
  playerPhysics.onGround=false;
  refs.lastDayActions.current=[];
  refs.beforeNight.current=null;
  setPlate(false);
  worked = false;
  plateTaken = false;
searchedOk = false;
leftWorkshop = false;
  phase = 'day';
  phaseT = DAY_TIME;
  shownSec = DAY_TIME;
  setPhase('day');
  setinterialtimer(DAY_TIME);
  respawnPlayer(DAY_SPAWN);
  npcs.forEach(resetNpc);
  policeNpcs.forEach(resetNpc);
  setDoor(true);
  setSleepers(false);
  if (!retry) days += 1;
  playerPhysics.nx=DAY_SPAWN.x;
  playerPhysics.nz=DAY_SPAWN.z;
  if (refs.dayRef) refs.dayRef.current = days; // Play/page.jsx reads the day number from here
    pickDealer(true);
  setNpcVisibility();
  setActiveMission(storyDay()?dayMarker():'breakBars');
  if(storyDay()){
    dawn=JSON.parse(JSON.stringify(buildSave()));
    dawn.energy=100;
  }
  saveMissionCheckpoint(DAY_SPAWN);
};

    /*--------------------body auto-fit (feet on ground, centered under camera)-----------------*/
    const BODY_BACK = 0.3;
    let bodyFitted = false;
    let bodyFitTimer = 0;
    const bodyBox = new THREE.Box3();
    const bodyCenter = new THREE.Vector3();
    const bodyFoot = new THREE.Vector3();

    const fitBody = () => {
      const el = chooseref.current;
      const mesh = el?.getObject3D('mesh');
      const rig = walkref.current?.object3D;
      if (!mesh || !rig) return false;

      // measure with yaw = 0 so the fit does not depend on where the player is looking
      const savedYaw = rig.rotation.y;
      rig.rotation.y = 0;
      rig.updateMatrixWorld(true);

      bodyBox.setFromObject(mesh, true);
      const ok = !bodyBox.isEmpty();
      if (ok) {
        bodyBox.getCenter(bodyCenter);
        bodyFoot.set(bodyCenter.x, bodyBox.min.y, bodyCenter.z);
        rig.worldToLocal(bodyCenter);
        rig.worldToLocal(bodyFoot);
      }

      rig.rotation.y = savedYaw;
      rig.updateMatrixWorld(true);
      if (!ok) return false;

      el.object3D.position.x -= bodyCenter.x;
      el.object3D.position.z -= bodyCenter.z - BODY_BACK;
      el.object3D.position.y -= bodyFoot.y;
      return true;
    };

    chooseref.current?.setAttribute('visible', false);

    
    /*--------------------first-person configs-----------------*/
    const raycaster = new THREE.Raycaster();
    let vr;
    const aimAt = cam => {
      if(vr?.ray) raycaster.ray.copy(vr.ray);
      else raycaster.setFromCamera({x:0,y:0},cam);
    };
    let sceneEl = null;
    const getCam = () => {
      sceneEl = sceneEl || document.querySelector('a-scene');
      return sceneEl?.camera;
    };
    let SPEED = 9;
    const SENS = 0.0022 * loadSettings().sens;
    const keys = {};
    let yaw = 0;
    let pitch = 0;
    let doorOpen = false;
    const playerPhysics = { vy: 0, onGround: false, nx: 0, ny: 0 };

    /*--------------------sound loop---------------------*/
    let stepIndex = 0;
    let stepTimer = 0;
    const STEP_INTERVAL = 0.4;

    /*-------------------gravity configs------------------*/
    // The old loop ran two ground blocks and integrated gravity TWICE per frame.
    // These are the single-step values that give the exact same jump as before.
    const GRAVITY = 120;
    const MAX_STEP = 0.4;
    const STEP_UP = MAX_STEP + 0.05; // highest ledge we walk onto
    const GROUND_FAR = STEP_UP + MAX_STEP + 0.1; // NPC ground ray length (it starts at the ledge height)
    const CAM_H = 1.7;
    const WALL_RADIUS = 0.25;
    let landPrepared = false;

    /*-------------------Rapier (collision + ground)------------------*/
    // Rapier loads its wasm asynchronously: the loop waits for it (see `if (!physics) return;`).
    let physics = null;
    let disposed = false;
    loadRapier()
      .then((R) => {
        if (disposed) return;
        physics = createPhysics(THREE, R, { radius: WALL_RADIUS, height: CAM_H, stepUp: STEP_UP, snap: MAX_STEP });
      })
      .catch((err) => console.error('[rapier] failed to load', err));

    // three.js raycasts ignore back faces, that is the only reason every material used to be forced to DoubleSide
    const doubleSide = (root) => {
      if (!FORCE_DOUBLE_SIDE) return;
      root.traverse((o) => {
        if (o.isMesh) [].concat(o.material).forEach((m) => (m.side = THREE.DoubleSide));
      });
    };

    let chairsPrepared = false;

    const prepareChairs = () => {
  const els = [chairref1, chairref2, chairref3].map((r) => r?.current);
  if (els.some((el) => !el?.getObject3D('mesh'))) return;
  chairsPrepared = true;
  els.forEach((el) => {
    el.object3D.updateMatrixWorld(true);
    const mesh = el.getObject3D('mesh');
    doubleSide(mesh);
    physics.addStatic(mesh);
  });
};

let bedPrepared = false;
const prepareBed = () => {
  const el = bedref?.current;
  const mesh = el?.getObject3D('mesh');
  if (!mesh) return;
  bedPrepared = true;
  el.object3D.updateMatrixWorld(true);
  doubleSide(mesh);
  physics.addStatic(mesh);
};

let doorPrepared = false;

const prepareDoor = () => {
  const el = celldoorref?.current;
  const mesh = el?.getObject3D('mesh');
  if (!mesh) return;
  doorPrepared = true;
  el.object3D.updateMatrixWorld(true);
  doubleSide(mesh);
  physics.addStatic(mesh); // collides only while the cell door entity is visible (closed)
};

const prepareSpawnedDoor = (d) => {
  d.el.object3D.updateMatrixWorld(true);
  doubleSide(d.mesh);
  d.phys = physics.addStatic(d.mesh);
};

let marblePrepared = false;
let marblePhys = null;
const HAMMER = '/assets/tools/hammer.png';
const ROCK_HIT = 2; // progress per [E] press (hold E = key repeat). The rock has progress only, no alert
const rockHovered = () => !!brokenmarbleref?.current?.object3D.visible && IsHovered(brokenmarbleref, PICKUPDIST);

const prepareMarble = () => {
  const el = brokenmarbleref?.current;
  const mesh = el?.getObject3D('mesh');
  if (!mesh) return;
  marblePrepared = true;
  el.object3D.updateMatrixWorld(true);
  marblePhys = physics.addBox(el.object3D, new THREE.Box3().setFromObject(mesh));
};

    const JUMP = 24; // see GRAVITY
    let JumpEffects = false;

        /*-------------------window escape cutscene------------------*/
    let cine = null;
    let windowStart = null;   // where the player was when he jumped from the window (start of the window cutscene)
    let won = false;
    let ladderTimer = 0;
    let ladderIndex = 6;
    const CINE_HANG = 1;
    const CINE_SPEED = 1.6;
    const smooth = (t) => t * t * (3 - 2 * t);
    const lerpAngle = (a, b, t) => a + ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * t;

    const startCine = () => {
      const ropeMesh = roperef.current.getObject3D('mesh');
      if (!ropeMesh) return;
      const box = new THREE.Box3().setFromObject(ropeMesh);
      const c = box.getCenter(new THREE.Vector3());
      const bar = solidbarref2.current.object3D.position;
      let groundY = box.min.y;
      if (physics) {
        const gy = physics.groundY(c.x, box.min.y + 0.5, c.z, 200);
        if (gy !== null) groundY = gy;
      }
      const topY = box.max.y - CINE_HANG;
      const A = walkref.current.object3D.position.clone();
      windowStart = { pos: A.clone(), yaw, pitch };
      const B = new THREE.Vector3(bar.x, topY, bar.z);
      const C = new THREE.Vector3(c.x, topY, c.z);
      const D = new THREE.Vector3(c.x, groundY, c.z);
      cine = {
        t: 0, A, B, C, D,
        T1: 1, T2: 0.5, T3: Math.max((topY - groundY) / CINE_SPEED, 0.5),
        yaw0: yaw, yawT: Math.atan2(-(C.x - A.x), -(C.z - A.z)), pitch0: pitch,
      };
      setAnimation(chooseref,'idle', 0.0001);
    };

    /* Spotlight & Rock lost: back to the window jump, as the first time (light locked + hidden again until the cutscene ends, then it restarts from fx) */
    const replayWindowEscape = () => {
      const p = walkref.current.object3D;
      p.position.copy(windowStart.pos);
      yaw = windowStart.yaw;
      pitch = windowStart.pitch;
      p.rotation.y = yaw;
      camref.current.object3D.rotation.x = pitch;
      playerPhysics.vy = 0;
      playerPhysics.nx = p.position.x;
      playerPhysics.nz = p.position.z;
      searchT = 0;
      wallFree = false;
      wallCheckT = 1.5;
      lights.forEach((l) => { if (l.afterEscape) { l.locked = true; l.el.object3D.visible = l.fxEl.object3D.visible = false; } });
      startCine();
    };

       /*-------------------rock tunnel cutscene------------------*/
    const ROCK_CINE = {
      start: { x: 64.32, y: 0, z: -35.2 }, // وين بتبدأ الكاميرا
      dx: 11,         // مسافة التحرك للأمام (+x)
      down: 3.1,     // كم بتنزل (-y)
      up: 1.2,       // كم بترجع تطلع (+y). up = down -> بترجع لـ y البداية
      turnAt: 0.5,   // 0..1 من الوقت: عنده بيوقف النزول وبيبدأ الطلوع
      time: 5,       // مدة الـ cutscene بالثواني
      camYaw: -90,   // yaw الكاميرا أثناء الـ cutscene (درجات). -90 = بتطل على +x
      end: { x: 74.62, y: 0, z: -35.2, yaw: -90 }, // مكان واتجاه اللاعب بعد ما تخلص (درجات)
    };

    const startRockCine = () => {
      const c = ROCK_CINE;
      walkref.current.object3D.position.set(c.start.x, c.start.y, c.start.z);
      cine = { rock: true, t: 0 };
      setAnimation(chooseref, 'idle', 0.0001);
    };

    /*-------------------run configs------------------*/
    let runEffect = false;
    const PICKUPDIST = 3;


    
    let alertLevel = 0;
    const ALERT_DECAY = 10;

    /*------------------pick up objects---------------*/
    const ispicked = false;

    /*-------------hover states------------------*/
    const HOVERDIST = 1;
    const NPC_HOVERDIST = 3;
    const MISSION_MIN_ENERGY = 70;
    const finalOpen = () => (refs.energyref?.current ?? 100) >= MISSION_MIN_ENERGY && !!refs.morning4DoneRef?.current;
const missionBlocked = () =>
  phase === 'day' &&
  (refs.energyref?.current ?? 100) < MISSION_MIN_ENERGY &&
  npcs.some((n) => (n.isMissionA || n.isMissionC || n.isMissionFinal || n.isGang) && IsHovered({ current: n.el }, NPC_HOVERDIST));
    let hoverTimer = 0;

        /*-------------input event handlers-------------*/
    const npcHovered = (flag) => npcs.some((n) => n[flag] && IsHovered({ current: n.el }, NPC_HOVERDIST));

    const talk = (flag, step, { save = false, when = () => true } = {}) => () => {
      if (phase !== 'day' || !when() || !npcHovered(flag)) return false;
      if(storyDay() && step!=='morning'){
        const target=dailyTarget();
        const allowed=step==='kid'?['talk_to_kid','back_to_kid'].includes(target)
          : step==='gang'?target==='missionB':step===target;
        if(!worked || !plateTaken || !allowed)return false;
      }
      setChatStep(step);
      if (save) { saveMissionCheckpoint(walkref.current?.object3D.position.clone() ?? DAY_SPAWN); autosave(); }
      return true;
    };

    
    const KEYS = {
      [SLEEP_KEY]: {
        down: [
          () => {
            if (phase === 'night' && !(canEscape() && progress_firstbar.current >= 100 && progress_secondbar.current >= 100)) {
              startDay();
              return true;
            }
          },
          () => {
            if (phase === 'day' && ((refs.energyref?.current ?? 100) <= 0 || (storyDay() && (!remaining() || (days===3 && refs.missionBRef.current==='failed'))))) {
              startNight();
              return true;
            }
          },
        ],
      },

      KeyE: {
        down: [
          () => {
            if (phase === 'day' && !worked && props.some((p) => p.isSaw && IsHovered({ current: p.el }, HOVERDIST))) {
              if (typeof refs.openSawGame === 'function') refs.openSawGame();
              return true;
            }
          },
          talk('isCellmate', 'morning'),
          () => !!missionBlocked(),
          talk('isMissionA', 'missionA', { save: true, when: () => talkOpen('missionA', days) }),
          talk('isMissionC', 'missionC', { save: true, when: () => talkOpen('missionC', days) }),
          talk('isMissionFinal', 'missionFinal', {
            save: true,
            when: () => finalOpen() && talkOpen('missionFinal', days) && !itemsref.current.includes('/assets/tools/map.jpg'),
          }),
          talk('isKid', 'kid', { save: true, when: () => talkOpen('kid', days) }),
          talk('isGang', 'gang', { when: () => talkOpen('gang', days) }),
          () => {
            if (!(npcs.some((n) => n.isDealer && IsHovered({ current: n.el }, NPC_HOVERDIST)) || IsHovered(npcsetref, NPC_HOVERDIST))) return;
            if (phase === 'day' && worked && plateTaken && !refs.morning4DoneRef?.current && talkOpen('morning4', days)) setChatStep('morning4');
            else openList();
            return true;
          },
          () => {
            if (!nearStash() || stashBlocked() || typeof refs.openStash !== 'function') return;
            refs.openStash();
            return true;
          },
          () => { if (!itemsref.current.includes('/assets/tools/rasp.png')) PickUp(rasptool, '/assets/tools/rasp.png', PICKUPDIST); },
          () => { if (!itemsref.current.includes('/assets/tools/cover.jpg')) PickUp(coverref, '/assets/tools/cover.jpg', PICKUPDIST); },
          () => {
            if (IsHovered(solidbarref, HOVERDIST) && itemsref.current.includes('/assets/tools/rasp.png')) {
              setGauges(true);
              addProgress(4, progress_firstbar, solidbarref, brokensolidref, 'bar1');
              addAlert(2, progress_firstbar);
            }
          },
          () => {
            if (IsHovered(solidbarref1, HOVERDIST) && itemsref.current.includes('/assets/tools/rasp.png')) {
              setGauges(true);
              addProgress(4, progress_secondbar, solidbarref1, brokensolidref1, 'bar2');
              addAlert(2, progress_secondbar);
            }
          },
          () => {
            if (IsHovered(solidbarref2, HOVERDIST) && itemsref.current.includes('/assets/tools/cover.jpg')) {
              roperef.current.object3D.visible = true;
              if (canEscape() && progress_firstbar.current >= 100 && progress_secondbar.current >= 100 && !cine) startCine();
            }
          },
          () => {
            const pl = props.find((p) => p.spawn.src === 'plate' && p.el.object3D.visible);
            if (pl && IsHovered({ current: pl.el }, PICKUPDIST)) {
              pl.el.object3D.visible = false;
              plateTaken = true;
              addEnergy(20);
            }
          },
          () => {
            const h = props.find((p) => p.spawn.src === 'hammer' && p.el.object3D.visible);
            if (h) {
              PickUp({ current: h.el }, '/assets/tools/hammer.png', PICKUPDIST);
              if (!h.el.object3D.visible) h.phys?.remove();
            }
          },
          () => { if (itemsref.current.includes(HAMMER) && rockHovered()) hitRock(); },
        ],
      },

      ShiftLeft: {
        down: [
          () => {
            setAnimation(chooseref, 'run', 0.0001);
            SPEED = 18;
            runEffect = true;
          },
        ],
        up: [
          () => {
            setAnimation(chooseref, 'walk', 0.0001);
            SPEED = 9;
            runEffect = false;
          },
        ],
      },

      KeyG: {
        down: [() => { if (inventoryref.current) inventoryref.current.style.display = 'grid'; }],
        up: [() => { if (inventoryref.current) inventoryref.current.style.display = 'none'; }],
      },

      Space: {
        down: [
          () => {
            if (playerPhysics.onGround) {
              playerPhysics.vy = JUMP;
              JumpEffects = true;
            }
          },
        ],
      },

      Escape: {
        down: [
          () => {
            menuSounds[0].play();
            setPause((p) => !p);
          },
        ],
      },
    };

    const run = (code, type, e) => {
      for (const h of KEYS[code]?.[type] ?? []) if (h(e)) return;
    };

    const down = (e) => {
      if(e.code===SLEEP_KEY && (e.repeat || pauseRef.current))return;
      keys[e.code] = true;

      if ((NPC1pressE.current || searchT > 0) && e.code !== 'Escape') return;

      if (listOpen) {
        if (!e.repeat && (e.code === 'KeyE' || e.code === 'Escape')) closeList();
        return;
      }

      if (cine && e.code !== 'Escape') return;
      if (NPC1pressE.current && e.code !== 'Escape') return;

      run(e.code, 'down', e);
    };

    const up = (e) => {
      keys[e.code] = false;
      run(e.code, 'up', e);
    };

    const rotateLook = (x, y, sensitivity) => {
      if (pauseRef.current || cine || NPC1pressE.current || searchT > 0) return;

      yaw -= x * sensitivity;
      yaw = ((yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      pitch = Math.max(-1.55, Math.min(1.55, pitch - y * sensitivity));

      if (walkref.current?.object3D) walkref.current.object3D.rotation.y = yaw;
      if (camref.current?.object3D) camref.current.object3D.rotation.x = pitch;
    };

    const onMouseMovenormal = (e) => {
      if (!touchInput.current.enabled) rotateLook(e.movementX, e.movementY, SENS);
    };
    const touchLook = (x, y) => rotateLook(x, y, SENS * 2.1);
    touchInput.current.look = touchLook;

    const mouse = mouseCamera(
      () => document.querySelector('a-scene canvas'),
      () => !touchInput.current.enabled && !pauseRef.current && !listOpen,
      onMouseMovenormal
    );

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);


    /*-------------------save / load------------------*/
    const slotLabel = () => {
      const t = Math.max(0, Math.ceil(phaseT));
      return `${phase === 'night' ? 'Night' : 'Day'} · ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} left`;
    };

    const buildSave = () => {
      const p = walkref.current.object3D;
      return {
        player: { x: p.position.x, y: p.position.y, z: p.position.z, yaw, pitch },
        timer: Math.ceil(phaseT),
        daily: { worked, plateTaken, searchedOk, leftWorkshop, dawn: storyDay()?dawn:null,
          actions:[...refs.lastDayActions.current] },
        phase: phase,
        items: itemsref.current,
        mission: {
          key: refs.activeMissionKeyRef?.current ?? null,
          A: refs.missionRef?.current ?? null,
          B: refs.missionBRef?.current ?? null,
          C: refs.missionCRef?.current ?? null,
          final: refs.missionFinalRef?.current ?? null,
          kidDeal: refs.kidDealRef?.current ?? null,
          deal: refs.dealRef?.current ?? null,
          morningDone: !!refs.morningDoneRef?.current,
          morning4Done: !!refs.morning4DoneRef?.current,
          kidPaid: !!refs.kidPaidRef?.current,
          night2Done: !!refs.night2DoneRef?.current,
          day: days,
          seen: [...(refs.seenTalksRef?.current ?? [])],
        },
        bars: { b1: progress_firstbar.current, b2: progress_secondbar.current, rock: progress_rock.current },
        energy: refs.energyref?.current ?? 100,
        dealerSeated,
        dealerStock: refs.dealerStock?.get?.() ?? null,
        stash: refs.stash?.get?.() ?? [],
      };
    };

    const save = async (slot) => {
      try {
        return await saveSlot(slot, slotLabel(), buildSave());
      } catch { return false; }
    };

    const autosave = () => { save('auto'); };

    const restoreSave = (s) => {
        resetSteps();
        retryUntil=0;
        worked=!!s.daily?.worked;
        plateTaken=!!s.daily?.plateTaken;
        searchedOk=!!s.daily?.searchedOk;
        leftWorkshop=!!s.daily?.leftWorkshop;
        searchT=searchCool=0;
        refs.lastDayActions.current=[...(s.daily?.actions??[])];
        dawn=s.daily?.dawn??null;
        const p = walkref.current.object3D;
        yaw = s.player.yaw;
        pitch = s.player.pitch;
        p.position.set(s.player.x, s.player.y, s.player.z);
        p.rotation.y = yaw;
        camref.current.object3D.rotation.x = pitch;
        playerPhysics.vy = 0;
        const items = s.items ?? [];
        itemsref.current=items;
        setItems(items);
        phase = s.phase === 'night' ? 'night' : 'day';
        const maxT = phase === 'day' ? DAY_TIME : NIGHT_TIME;
        phaseT = typeof s.timer === 'number' ? Math.min(s.timer, maxT) : maxT;
        shownSec = Math.ceil(phaseT);
        /* day number (older saves don't have it: guess it from the story flags) */
        const sm = s.mission ?? {};
        days = typeof sm.day === 'number' ? sm.day : (sm.morning4Done ? 4 : sm.night2Done ? 2 : sm.morningDone ? 1 : 0);
        if (refs.dayRef) refs.dayRef.current = days;
        if (refs.seenTalksRef) refs.seenTalksRef.current = new Set(sm.seen ?? []);
        setPlate(phase==='day' && searchedOk && !plateTaken);
        setPhase(phase);
        setinterialtimer(shownSec);
        setDoor(phase === 'day');
        setSleepers(phase === 'night');
        dealerSeated = s.dealerSeated ?? true;
        restoreDealer();
        setNpcVisibility();
        /* missions / story flags (older saves don't have them) */
        const m = s.mission;
        if (m) {
          refs.missionRef.current = m.A ?? null;
          refs.missionBRef.current = m.B ?? null;
          refs.missionCRef.current = m.C ?? null;
          refs.missionFinalRef.current = m.final ?? null;
          refs.kidDealRef.current = m.kidDeal ?? null;
          refs.dealRef.current = m.deal ?? null;
          refs.morningDoneRef.current = !!m.morningDone;
          refs.morning4DoneRef.current = !!m.morning4Done;
          refs.kidPaidRef.current = m.kidPaid ?? m.B === 'won';
          if (refs.night2DoneRef) refs.night2DoneRef.current = !!m.night2Done;
          if(!s.daily){
            const earliest=m.A!=='won'?1:m.kidDeal!=='accepted'||m.C!=='won'?2:m.B!=='won'||!refs.kidPaidRef.current?3:4;
            // Legacy saves may already have skipped mandatory story days.
            const required=m.final==='won' && m.A==='won' && m.C==='won' && m.B==='won' && refs.kidPaidRef.current ? 5 : earliest;
            if(required<=4)days=Math.min(days,phase==='night'?required-1:required);
            if(phase==='day')days=Math.max(1,days);
            refs.dayRef.current=days;
            if(m.B==='failed')refs.missionBRef.current=null;
            if(m.deal==='refused')refs.morningDoneRef.current=false;
          }
          const restoredKey=!s.daily && phase==='night' && days<4 ? 'night'+(days+1) : m.key;
          setActiveMission(storyDay()?dayMarker():restoredKey ?? null);
        }
        if (typeof s.energy === 'number') { refs.energyref.current = s.energy; refs.setEnergy?.(s.energy); }
        if (s.dealerStock) refs.dealerStock?.set?.(s.dealerStock);
        refs.stash?.set?.(Array.isArray(s.stash) ? s.stash : []);

        /* bars + rock + pickups, rebuilt from the saved progress / inventory */
        if (s.bars) {
          progress_firstbar.current = s.bars.b1 ?? 0;
          progress_secondbar.current = s.bars.b2 ?? 0;
          progress_rock.current = s.bars.rock ?? 0;
          const b1 = progress_firstbar.current >= 100;
          const b2 = progress_secondbar.current >= 100;
          if (solidbarref?.current)     solidbarref.current.object3D.visible = !b1;
          if (brokensolidref?.current)  brokensolidref.current.object3D.visible = b1;
          if (solidbarref1?.current)    solidbarref1.current.object3D.visible = !b2;
          if (brokensolidref1?.current) brokensolidref1.current.object3D.visible = b2;
          if (roperef?.current)         roperef.current.object3D.visible = b2;
          if (brokenmarbleref?.current) {
            if (progress_rock.current >= 100) {
              brokenmarbleref.current.object3D.visible = false;
              marblePhys?.remove();
            } else if (!brokenmarbleref.current.object3D.visible) {
              brokenmarbleref.current.object3D.visible = true;
              marblePrepared = false; // prepareMarble() adds the rock collider again
            }
          }
          drawGauges(progress_firstbar);
          setGauges(false);
        }
        if (rasptool?.current)  rasptool.current.object3D.visible  = !items.includes('/assets/tools/rasp.png');
        if (coverref?.current)  coverref.current.object3D.visible  = !items.includes('/assets/tools/cover.jpg');
        const hammerProp = props.find((q) => q.spawn.src === 'hammer');
        if (hammerProp) {
          if (items.includes(HAMMER)) {
            if (hammerProp.el.object3D.visible) { hammerProp.el.object3D.visible = false; hammerProp.phys?.remove(); }
          } else if (!hammerProp.el.object3D.visible) {
            hammerProp.el.object3D.visible = true;
            hammerProp.el.object3D.updateMatrixWorld(true);
            hammerProp.phys = physics.addStatic(hammerProp.mesh);
          }
        }
        saveMissionCheckpoint(s.player);
        return true;
    };
    const load = async slot => {
      try {
        const s=await loadSlot(slot);
        if(!s)return false;
        restoreSave(s);
        if(storyDay()&&!dawn)startDay(true);
        return true;
      } catch(err){ console.error('Load failed',err);return false; }
    };

    saveRef.current = { save, load, closeList };
    let pendingLoad = new URLSearchParams(window.location.search).get('continue') === '1';

    

    let raf;
    let last = 0;

const prepareLand = (land) => {
  land.updateMatrixWorld(true);
  doubleSide(land);
  physics.addStatic(land);
  // the map never moves: stop three.js from recomputing every node's matrix each frame
  land.traverse((o) => { o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; });
};

const PickUp = (ref, url, dist = PICKUPDIST) => {
  const el = ref.current;
  const mesh = el?.getObject3D('mesh');
  const cam = getCam();
  if (!mesh || !cam || !el.object3D.visible || pauseRef.current) return;

  aimAt(cam);
  const box = new THREE.Box3().setFromObject(mesh).expandByScalar(0.05);
  const point = raycaster.ray.intersectBox(box, new THREE.Vector3());
  if (!point || point.distanceTo(raycaster.ray.origin) > dist) return;

  el.object3D.visible = false;
  setItems((s) => [...(s ?? []), url]);
};

const IsPickable = (ref, dist = PICKUPDIST) => {
  const el = ref?.current;
  const mesh = el?.getObject3D('mesh');
  const cam = getCam();
  if (!mesh || !cam || !el.object3D.visible || pauseRef.current) return false;
  aimAt(cam);
  const box = new THREE.Box3().setFromObject(mesh).expandByScalar(0.05);
  const point = raycaster.ray.intersectBox(box, new THREE.Vector3());
  return !!point && point.distanceTo(raycaster.ray.origin) <= dist;
};

const IsHovered = (ref , dist = HOVERDIST) => {
  const el = ref.current;
  const mesh = el?.getObject3D('mesh');
  const cam = getCam();
  if(!mesh || !cam || !el.object3D.visible || pauseRef.current) return false;

  aimAt(cam);
  const hit = raycaster.intersectObject(mesh , true)[0];
  return !!hit && hit.distance <= dist;
}

const drawGauges = (progressref) => {
  if (progressref && progressfillref.current)
    progressfillref.current.style.height = progressref.current + '%';
  if (alertfillref.current) alertfillref.current.style.height = alertLevel + '%';
};

const setGauges = (v, withAlert = true) => {
  [[progressfillref, true], [alertfillref, withAlert]].forEach(([r, on]) => {
    const root = r.current?.parentElement?.parentElement;
    if (root) root.style.visibility = v && on ? 'visible' : 'hidden';
  });
};

/* rock: progress thermometer only (no alert). At 100% the rock disappears and the escape mission starts */
const hitRock = () => {
  if (hammerSound.paused) { hammerSound.currentTime = 0; hammerSound.play().catch(() => {}); }
  setGauges(true, false);
  progress_rock.current = Math.min(100, progress_rock.current + ROCK_HIT);
  drawGauges(progress_rock);
  if (progress_rock.current < 100) return;
  setGauges(false);
  brokenmarbleref.current.object3D.visible = false;
  marblePhys?.remove();
  startRockCine();
};

const addProgress = (v , progressref , refbar , refbrokenbar, barName) => {
  const wasUnder100 = progressref.current < 100;
  progressref.current = Math.min(100, Math.max(0, progressref.current + v));
  drawGauges(progressref);
  if (progressref.current >= 100) { 
    setGauges(false);
    refbar.current.object3D.visible = false;
    refbrokenbar.current.object3D.visible = true;
    if (wasUnder100 && barName && typeof refs.onBarBroken === 'function') {
      refs.onBarBroken(barName);
    }
  }
};

const addAlert = (v , progressref) => {
  alertLevel = Math.min(100, Math.max(0, alertLevel + v));
  drawGauges(progressref);
  if (alertLevel >= 100) {
    alertLevel = 0;
    drawGauges(progressref);
    setGauges(false);
    try { doorSounds[2]?.play(); } catch(e) {}
    // Trigger police_action: show dialogue + apply penalty (undo last broken bar / mission)
    if (typeof onPoliceAction === 'function') {
      onPoliceAction({
        progress_firstbar,
        progress_secondbar,
        resetBar1: () => {
          // reset first bar visually
          progress_firstbar.current = 0;
          if (brokensolidref.current) brokensolidref.current.object3D.visible = false;
          if (solidbarref.current) solidbarref.current.object3D.visible = true;
          drawGauges(progress_firstbar);
        },
        resetBar2: () => {
          // reset second bar visually
          progress_secondbar.current = 0;
          if (brokensolidref1.current) brokensolidref1.current.object3D.visible = false;
          if (solidbarref1.current) solidbarref1.current.object3D.visible = true;
          if (roperef.current) roperef.current.object3D.visible = false;
          drawGauges(progress_secondbar);
        },
      });
    }
    respawnPlayer(CELL_SPAWN);
  }
};

const GROUND_PROBES = [[0, 0], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]];
const npcHit = { point: { y: 0 } }; // reused: GravityAndWithJump only reads hit.point.y

const npcGround = (npc, dt) => {
  const p = npc.el.object3D.position;

  // one Rapier ray per probe, starting at the highest ledge the NPC can step on, so the first hit is the ground
  let best = null;
  for (let i = 0; i < GROUND_PROBES.length; i++) {
    const gy = physics.groundY(p.x + GROUND_PROBES[i][0], p.y + STEP_UP, p.z + GROUND_PROBES[i][1], GROUND_FAR);
    if (gy !== null && (best === null || gy > best)) best = gy;
  }
  if (best !== null) npcHit.point.y = best;

  GravityAndWithJump(best !== null ? npcHit : null, npc.el, npc.physics, dt, GRAVITY, MAX_STEP);
};

    const POLICE_DIST = 2.7; // within this distance (x and z) of a policeman -> the player stops + the police chat
    const POLICE_LAST = 4; // only the last 4 police in POLICE_SPAWNS count
    const POLICE_FIRST_BLOCKED = POLICE_SPAWNS.length - POLICE_LAST;
    let policeCool = 0;

    const lights = [];
    let lightsSpawned = false;
    const playerBox = new THREE.Box3();
    const WALL_FREE = { x: 45.92, z: -34.31 };   // once the player reaches this step the wall-distance rule stops
    const WALL_MAX = 6;          // Spotlight & Rock: max blocks (x/z) the player may be away from a wall
    let wallFree = false;
    let wallCheckT = 0;
    const light_props_spawn = [
          {
        x: 63.93, y: 20.55, z: -61.05, yaw: -180,
        fx: { x: 64.18, y: -0.2, z: -60.85 },
        xMin: -90, xMax: -5, speed: 25,
        zPerDeg: 1.3, maxTravel: 1000 ,
        zDir: 1, 
        respawn: { x: 65.09, y: 0.02, z: 0.92 },
        cooldown: 2,
      },
      {
  x: -64.12, y: 20.55, z: -61.05, yaw: -90,
  fx: { x: -64.12, y: -0.2, z: -60.85 },
  xMin: -90, xMax: -5, speed: 25,
  zPerDeg: 1.41, maxTravel: 1000,
  axis: 'x',
  zDir: 1,
  respawn: { x: 65.09, y: 0.02, z: 0.92 },
  cooldown: 2,
},
{
  x: -64.67, y: 20.55, z: 55.9, yaw: 360,
  fx: { x: -64.67, y: -0.2, z: 55.9 },
  xMin: -90, xMax: -5, speed: 25,
  zPerDeg: 1.41, maxTravel: 1000,
  zDir: -1,
  respawn: { x: 65.09, y: 0.02, z: 0.92 },
  cooldown: 2,
},
{
  x: 63.73, y: 20.55, z: 55.6, yaw: 90,
  fx: { x:63.73, y: -0.2, z:  55.6 },
  xMin: -90, xMax: -5, speed: 25,
  zPerDeg: 1.41, maxTravel: 1000,
  axis: 'x',
  zDir: -1,
  respawn: { x: 65.09, y: 0.02, z: 0.92 },
  cooldown: 2,
},
{
  x: 63.73, y: 20.55, z: 55.6, yaw: 90,
  fx: { x:63.73, y: -0.2, z:  55.6 },
  xMin: -90, xMax: -5, speed: 25,
  zPerDeg: 1.41, maxTravel: 1000,
  axis: 'x',
  zDir: -1,
  respawn: { x: 65.09, y: 0.02, z: 0.92 },
  cooldown: 2,
},
{
  x: 15.38, y: 19, z: 13.45, yaw: 360,
  fx: { x: 14.09, y: -0.2, z: 8.79}, fxEnd: {x: 27.07, y: -0.2, z: -7.17 },
  xMin: -90, xMax: -5, speed: 25,
  respawn: { x: 65.09, y: 0.02, z: 0.92 },
  cooldown: 2,
},
{
  x: 1.38, y: 16.8, z: 13.85, yaw: 90,
  fx: {   x: -4.22, y: -0.2, z: -1.14 }, fxEnd: {  x: 12.34, y: -0.2, z: 12.76 },
  xMin: -90, xMax: 45, reverse: true, swing: 'y', speed: 25,
  tilt:-45,
  afterEscape: true,
  respawn: { x: 65.09, y: 0.02, z: 0.92 },
  cooldown: 2,
},
    ];

    const step = (now) => {
      const dt = last !== 0 ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;

      if (pauseRef.current) return;
      if (!walkref.current?.object3D) return;
      if (!physics) return;
      const land = landref.current?.getObject3D('mesh');
      if (!land) return;
      if (!landPrepared) {
        prepareLand(land);
        landPrepared = true;
        scene.dataset.physics='ready';
      }
      if(!scene.dataset.worldReady){
        last=now;
        return;
      }

      /* WIN: during the escape mission, reaching the escape point (MISSION_LOCATIONS.escape in missionLocations.js) ends the game */
      if (!won && !cine && refs.activeMissionKeyRef?.current === 'escape') {
        const goal = MISSION_LOCATIONS.escape?.steps?.[0];
        const pw = walkref.current.object3D.position;
        if (Number.isFinite(goal?.x) && Number.isFinite(goal?.z) && Math.hypot(goal.x - pw.x, goal.z - pw.z) < STEP_RADIUS) {
          won = true;
          refs.winGame?.();
        }
      }
      // animate only NPCs that are shown AND close: hidden / far ones keep their last pose
      const pp0 = walkref.current.object3D.position;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        if (!n.el.object3D.visible) continue;
        const q = n.el.object3D.position;
        if ((q.x - pp0.x) ** 2 + (q.z - pp0.z) ** 2 > mixerRangeSquared) continue;
        n.mixer.update(dt);
      }
      for (let i = 0; i < policeNpcs.length; i++) policeNpcs[i].mixer.update(dt);
  
      for (let i = 0; i < lights.length; i++) updateLight(THREE, lights[i], dt);
   
            if (cine) {
        if (cine.rock) {
          const c = ROCK_CINE;
          const p = walkref.current.object3D.position;
          cine.t += dt;
          const k = Math.min(cine.t / c.time, 1);
          const a = Math.min(Math.max(c.turnAt, 0.01), 0.99);

          p.x = c.start.x + c.dx * smooth(k);
          p.y = k < a
            ? c.start.y - c.down * smooth(k / a)
            : c.start.y - c.down + c.up * smooth((k - a) / (1 - a));
          p.z = c.start.z;
          yaw = (c.camYaw * Math.PI) / 180;
          pitch = 0;

          if (k >= 1) {
            p.set(c.end.x, c.end.y, c.end.z);
            yaw = (c.end.yaw * Math.PI) / 180;
            cine = null;
            playerPhysics.vy = 0;
            JumpEffects = false;
            setActiveMission('escape');
            saveMissionCheckpoint(p.clone());
          }
          walkref.current.object3D.rotation.y = yaw;
          camref.current.object3D.rotation.x = pitch;
          return;
        }

        const s = cine;
        const p = walkref.current.object3D.position;
        s.t += dt;
        const { t, T1, T2, T3 } = s;
        const ease = smooth(Math.min(t / T1, 1));
        yaw = lerpAngle(s.yaw0, s.yawT, ease);

        if (t < T1) {
          p.lerpVectors(s.A, s.B, ease);
          pitch = s.pitch0 * (1 - ease);
        } else if (t < T1 + T2) {
          p.lerpVectors(s.B, s.C, smooth((t - T1) / T2));
          pitch = 0;
        } else if (t < T1 + T2 + T3) {
          const k = (t - T1 - T2) / T3;
          p.lerpVectors(s.C, s.D, k);
          pitch = -0.5 * Math.sin(k * Math.PI);
        } else {
          p.copy(s.D);
          pitch = 0;
          cine = null;
          lights.forEach((l) => { if (l.locked) { l.locked = false; resetLight(l); l.el.object3D.visible = l.fxEl.object3D.visible = phase === 'night'; } });
          playerPhysics.vy = 0;
          JumpEffects = false;
          setActiveMission(progress_rock.current >= 100 ? 'escape' : 'breakRock');
          saveMissionCheckpoint(p.clone());
        }

        walkref.current.object3D.rotation.y = yaw;
        camref.current.object3D.rotation.x = pitch;
        return;
      }

const barsDone = canEscape() &&
  progress_firstbar.current >= 100 && progress_secondbar.current >= 100;

if (!barsDone) {
  if (storyDay() && refs.activeMissionKeyRef.current!==dayMarker())setActiveMission(dayMarker());
  if (!NPC1pressE.current) phaseT -= dt;
  const sec = Math.max(Math.ceil(phaseT), 0);
  if (sec !== shownSec) {
    shownSec = sec;
    setinterialtimer(sec);
  }
  if (phaseT <= 0 && !NPC1pressE.current) {
    if (phase === 'day') startNight();
    else startDay();
    return;
  }
}
      if (!keys.KeyE && alertLevel > 0) addAlert(-ALERT_DECAY * dt);

      hoverTimer += dt;
      if (hoverTimer >= 0.1) {
        hoverTimer = 0;
        if (!IsHovered(solidbarref, HOVERDIST) && !IsHovered(solidbarref1, HOVERDIST) && !rockHovered()) setGauges(false);

        if (typeof setInteractPrompt === 'function') {
          let prompt = '';
          if (!itemsref.current.includes("/assets/tools/rasp.png") && IsPickable(rasptool, PICKUPDIST)) {
            prompt = '[E] Take Rasp Tool';
          }
          if (props.some((p) => p.spawn.src === 'hammer' && IsPickable({ current: p.el }, PICKUPDIST))) {
          prompt = '[E] Take Hammer';
          }  else if (!itemsref.current.includes("/assets/tools/cover.jpg") && IsPickable(coverref, PICKUPDIST)) {
            prompt = '[E] Take Bed Sheet';
          }else if (phase === 'day' && !worked && props.some((p) => p.isSaw && IsHovered({ current: p.el }, HOVERDIST))) {   // ← جديد
            prompt = '[E] Work';     
          } else if (IsHovered(solidbarref, HOVERDIST)) {
            if (itemsref.current.includes("/assets/tools/rasp.png")) {
              
              prompt = progress_firstbar.current >= 100 ? 'Bar Cut' : '[E] Saw Bar 1';
            } else {
              prompt = 'Steel bar. Need a rasp or file...';
            }
          } else if (IsHovered(solidbarref1, HOVERDIST)) {
            if (itemsref.current.includes("/assets/tools/rasp.png")) {
              prompt = progress_secondbar.current >= 100 ? 'Bar Cut' : '[E] Saw Bar 2';
            } else {
              prompt = 'Steel bar. Need a rasp or file...';
            }
          } else if (IsHovered(solidbarref2, HOVERDIST)) {
            if (progress_firstbar.current >= 100 && progress_secondbar.current >= 100) {
              if (itemsref.current.includes("/assets/tools/cover.jpg")) {
                prompt = '[E] Tie Bed Sheet & Escape!';
              } else {
                prompt = 'Bars broken! Need a sheet to climb down...';
              }
            }
          } else if (rockHovered()) {
            prompt = itemsref.current.includes(HAMMER) ? '[E] Hold to Break Rock' : 'Blocked. Need a hammer...';
          } else if (phase === 'day' && npcs.some((n) => n.isCellmate && IsHovered({ current: n.el }, NPC_HOVERDIST))) {
            prompt = '[E] Talk to Cellmate';
          } else if (phase === 'day' && npcs.some((n) => n.isMissionA && IsHovered({ current: n.el }, NPC_HOVERDIST))) {
            prompt = '[E] Confront Inmate';
          } else if (phase === 'day' && npcs.some((n) => n.isMissionC && IsHovered({ current: n.el }, NPC_HOVERDIST))) {
            prompt = '[E] Talk to Inmate (Wood Deal)';
          } else if (phase === 'day' && refs.missionRef.current === 'won' && npcs.some((n) => n.isKid && IsHovered({ current: n.el }, NPC_HOVERDIST))) {
            prompt = '[E] Talk to Inmate';
          } else if (phase === 'day' && refs.missionRef.current === 'won' && refs.kidDealRef.current === 'accepted' && !['won', 'failed'].includes(refs.missionBRef.current) && npcs.some((n) => n.isGang && IsHovered({ current: n.el }, NPC_HOVERDIST))) {
            prompt = '[E] Confront Gang';
          } else if (npcs.some((n) => n.isDealer && IsHovered({ current: n.el }, NPC_HOVERDIST)) || IsHovered(npcsetref, NPC_HOVERDIST)) {
            prompt = '[E] Trade with Dealer';
          } else if (phase === 'night') {
            prompt = '[Z] Sleep';
           } else if (phase === 'day' && finalOpen() && !itemsref.current.includes('/assets/tools/map.jpg') && npcs.some((n) => n.isMissionFinal && IsHovered({ current: n.el }, NPC_HOVERDIST))) {
            prompt = '[E] Talk to the Cook';
          }
          if (props.some((p) => p.spawn.src === 'plate' && p.el.object3D.visible && IsHovered({ current: p.el }, PICKUPDIST))) prompt = '[E] Take Plate';
          if (nearStash() && (!prompt || prompt === '[Z] Sleep')) prompt = prompt ? '[E] Stash  ·  [Z] Sleep' : '[E] Open Stash (Under Bed)';
          if (missionBlocked()) prompt = 'Need 70 energy to start a mission';
          if (!canEscape() && prompt.includes('Tie Bed Sheet')) prompt='Finish the story before escaping';
          if(storyDay() && days===3 && refs.missionBRef.current==='failed' && !prompt)prompt='Mission B failed · Y to retry day';
          if (storyDay() && !remaining() && !prompt) prompt='Day complete · Y to rest';
          setInteractPrompt(performance.now()<retryUntil ? retryText : searchT > 0 ? 'SEARCH' : prompt);
        }
      }

      if (!clipsReady && animationRetry < 300) {
        animationRetry++;

        if (setupSubclips(chooseref)) {
          currentClip = '';
          setAnimation(chooseref,'idle', 0.0001);
          clipsReady = true;
        }
      }

      if (!policeReady && setupSubclips(npcpoliceref, POLICE_RANGES)) {
        setAnimation(npcpoliceref, 'idle', 0.0001, POLICE_RANGES);
        policeReady = true;
      }

     if (policeReady && !policeSpawned && idlepoliceref?.current?.getObject3D('mesh')) {
        const scn = document.querySelector('a-scene');
        if (scn) {
          policeSpawned = true;
            POLICE_SPAWNS.forEach((s, i) => {
            const npc = s.patrol
          ? spawnNpc(THREE, npcpoliceref, scn, s, POLICE_RANGES)
          : spawnNpc(THREE, idlepoliceref, scn, s, false);
          if (npc) { npc.nightOnly = true; npc.policeIdx = i; npcs.push(npc); }
            

          });

         SEARCH_SPAWNS.forEach((s) => {
            const npc = spawnNpc(THREE, idlepoliceref, scn, s, false);
            if (npc) { npc.isSearcher = true; npc.el.object3D.visible = phase === 'day'; npcs.push(npc); }
          });
        }
      }

            if (clipsReady && !npcsSpawned && idlesetref?.current?.getObject3D('mesh') && idleprisonerref?.current?.getObject3D('mesh')) {
  const scn = document.querySelector('a-scene');
  if (scn) {
    npcsSpawned = true;
    NPC_SPAWNS.forEach((s) => {
      const isSit = s.clip === 'sit';
      const useIdle = !isSit && !s.patrol;
      const npc = spawnNpc(THREE, isSit ? idlesetref : useIdle ? idleprisonerref : chooseref, scn, s, (isSit || useIdle) ? false : undefined);
           if (npc) {
          npc.patrolCfg = s.patrol;
          npc.spawn = s;
          npc.isDealer = !!s.dealer;
          npc.isCellmate = !!s.cellmate;
          npc.isMissionA = !!s.missionA;
          npc.isKid = !!s.kid;
          npc.isGang = !!s.gang;
          npc.isMissionC = !!s.missionC;
          npc.isMissionFinal = !!s.missionFinal;
          npcs.push(npc);
          }
          });
          restoreDealer();
          setNpcVisibility();
        }
      }

      if (!sleepSpawned) {
      const scn = document.querySelector('a-scene');
      if (scn && sleepref?.current?.getObject3D('mesh')) {
        sleepSpawned = true;
        SLEEP_SPAWNS.forEach((s) => {
          const n = spawnSleep(THREE, sleepref, scn, s);
          if (n) sleepernpcs.push(n);
          });
          setSleepers(phase === 'night');
      }
}

      if (!bodyFitted && (clipsReady || animationRetry >= 300)) {
        bodyFitTimer += dt;
        if (bodyFitTimer > 0.4) {
          fitBody();
          bodyFitted = true;
          chooseref.current?.setAttribute('visible', !vr?.active);
        }
      }

      if (pendingLoad && camref.current?.object3D) {
        pendingLoad = false;
        const wanted = new URLSearchParams(window.location.search).get('slot');
        (wanted ? Promise.resolve(wanted) : latestSlot()).then((id) => { if (id) load(id); });
      }

      if (!chairsPrepared) prepareChairs();
      if (!bedPrepared) prepareBed();

      if (!doorPrepared) prepareDoor();
      if (!marblePrepared) prepareMarble();


if (!doorsSpawned) {
  const scn = document.querySelector('a-scene');
  if (scn && celldoorref?.current?.getObject3D('mesh') && buildingdoorref?.current?.getObject3D('mesh') && thickdoorref?.current?.getObject3D('mesh')) {
    doorsSpawned = true;
    DOOR_SPAWNS.forEach((s) => {
      const srcRef = s.src === 'building' ? buildingdoorref : s.src === 'thick' ? thickdoorref : celldoorref;
      const d = spawnDoor(THREE, srcRef, scn, s);
      if (d) {
        d.spawn = s;
        const anims = srcRef.current.getObject3D('mesh').animations;
        d.clip = s.clip ? (anims.find((c) => c.name === s.clip) || anims[0]) : null;
        prepareSpawnedDoor(d);
        doors.push(d);
      }
    });
    setDoor(phase === 'day');
    moveDoors(phase === 'day');
  }
}

if (!propsSpawned && [tableref, sawmachineref, rackref , kitref , hammerref , fencedoorref].every((r) => r?.current?.getObject3D('mesh'))) {
  const scn = document.querySelector('a-scene');
  if (scn) {
    propsSpawned = true;
    const SRC = { table: tableref, saw: sawmachineref, rack: rackref  , toolkit  : kitref , log : logref , stove : stoveref ,tomato: tomatoref, spaghetti: spaghettiref, unknowncan: unknowncanref , beans : beansref , checken : checkencanref , hammer : hammerref , halfmarble : halfmarbleref , marble : marbleref , plate: plateref , fencedoor : fencedoorref};
    PROP_SPAWNS.forEach((s) => {
      const p = spawnDoor(THREE, SRC[s.src] ?? tableref, scn, s);
      if (p) { prepareSpawnedDoor(p); if (s.src === 'saw') p.isSaw = true; if (s.src === 'plate') { p.el.object3D.visible = false; p.phys?.remove(); } props.push(p); }
    });
    applyPropPhase();
    setPlate(phase==='day' && searchedOk && !plateTaken);
  }
}

if (!lightsSpawned && [lightref, lightEffectref].every((r) => r?.current?.getObject3D('mesh'))) {
  const scn = document.querySelector('a-scene');
  if (scn) {
    lightsSpawned = true;
    light_props_spawn.forEach((s) => {
      const l = spawnLight(THREE, lightref, lightEffectref, scn, s);
      if (l) { l.el.object3D.visible = l.fxEl.object3D.visible = phase === 'night' && !l.locked; lights.push(l); }
    });
  }
}

      // doors / props shown or hidden since last frame -> colliders on / off (once per frame)
      for (let i = 0; i < npcs.length; i++) if (npcs[i].isMissionFinal) npcs[i].el.object3D.visible = phase === 'day';
      physics.update();
      if(propsSpawned && lightsSpawned && !scene.dataset.spawned)scene.dataset.spawned='1';

      if (land) {
        // gravity + jump + ground snap + head bump in one Rapier character-controller call
        physics.fall(walkref.current.object3D.position, playerPhysics, dt, GRAVITY);

        if (JumpEffects && playerPhysics.onGround) {
          JumpEffects = false;
          footstepSounds[2].play();
        }
      }

      if (land) {
                for (let i = 0; i < npcs.length; i++) {
          const n = npcs[i];
          if (!n.el.object3D.visible) continue;
          if (n.patrolCfg && (phase === 'night' || !n.nightOnly)) npcPatrol(n, dt, n.patrolCfg);
          else if (!n.physics.onGround) npcGround(n, dt); // a standing NPC never moves: ground it once, then no more rays
        }
        for (let i = 0; i < policeNpcs.length; i++) npcGround(policeNpcs[i], dt);
       if (phase === 'night') {
         for (const sleeper of sleepernpcs) {
           const p = sleeper.el.object3D.position;
           if (!lowMemory || (p.x - pp0.x) ** 2 + (p.z - pp0.z) ** 2 <= mixerRangeSquared) sleeper.mixer.update(dt);
         }
       }
       for (let i = 0; i < doors.length; i++) doors[i].mixer?.update(dt);
      }

    const inputBlocked = NPC1pressE.current || searchT > 0;
    const input = touchInput.current;
    const X = inputBlocked ? 0 : Math.max(-1, Math.min(1, (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + input.x));
    const Z = inputBlocked ? 0 : Math.max(-1, Math.min(1, (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0) + input.z));


      if (playerPhysics.onGround && !JumpEffects) {
        if (!X && !Z) {
          setAnimation(chooseref,'idle', 0.0001);
          stepTimer = STEP_INTERVAL;
        } else {
          if(runEffect){
            setAnimation(chooseref,'run', 0.0001);
          }
          else{
            setAnimation(chooseref,'walk', 0.0001);
          }

        }
      }

      if (X || Z) {
        if (playerPhysics.onGround) {
          stepTimer += dt;
          if (stepTimer >= STEP_INTERVAL) {
            stepTimer = 0;
            const s = footstepSounds[stepIndex];
            s.currentTime = 0;
            s.play();
            stepIndex = (stepIndex + 1) % 4;
          }
        }

        const len = Math.max(1, Math.hypot(X, Z));
        const sin = Math.sin(yaw);
        const cos = Math.cos(yaw);
        const dx = (X * cos + Z * sin) / len;
        const dz = (-X * sin + Z * cos) / len;

        const p = walkref.current.object3D.position;
        const speed=vr?.active?(input.running?4.8:2.7):SPEED;
        const mx = dx * speed * dt;
        const mz = dz * speed * dt;

        if (land) {
          physics.move(p, mx, mz);
        } else {
          p.x += mx;
          p.z += mz;
        }

        playerPhysics.nx = p.x;
        playerPhysics.nz = p.z;
      }


 if (searchT > 0) {
  searchT -= dt;
  if (searchT <= 0) {
    searchCool = SEARCH_COOLDOWN;
    const caught = Object.keys(SEARCH_CHANCE).some((u) => itemsref.current.includes(u) && Math.random() < SEARCH_CHANCE[u]);
    if (caught && PRISON_SPAWN) {
      respawnPlayer(PRISON_SPAWN);
      DOOR_SPAWNS[0].yaw = -40;
      rebuildCellDoor();
    } else {
            searchedOk = true;
            setPlate(!plateTaken);
    }
  }
} else {
  searchCool -= dt;
  if (!NPC1pressE.current) {
    const pp = walkref.current.object3D.position;
    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      if (!n.isSearcher || phase === 'night') continue;
      const q = n.el.object3D.position;
      const dx = pp.x - q.x;
      const dz = pp.z - q.z;
      if (Math.abs(dx) >= POLICE_DIST || Math.abs(dz) >= POLICE_DIST || Math.abs(pp.y - q.y) >= 2) {
        if (searchedOk && !leftWorkshop && dx * insideDx + dz * insideDz < 0) leftWorkshop = true;
        continue;
      }
      if (leftWorkshop || !worked) {
        if (Math.abs(dx) >= Math.abs(dz)) pp.x = q.x + (Math.sign(dx) || 1) * (POLICE_DIST + 0.001);
        else pp.z = q.z + (Math.sign(dz) || 1) * (POLICE_DIST + 0.001);
        playerPhysics.nx = pp.x;
        playerPhysics.nz = pp.z;
        if (policeCool <= 0) { policeCool = 3; setChatStep(leftWorkshop ? 'police_after_leave' : 'police_workshop'); }
      } else if (searchCool <= 0) {
        searchT = SEARCH_TIME;
        insideDx = dx;
        insideDz = dz;
      }
    }
  }
}
            
      if (!NPC1pressE.current) {
        policeCool -= dt;
        const pp = walkref.current.object3D.position;
        for (let i = 0; i < npcs.length; i++) {
          const n = npcs[i];
          if (!(n.policeIdx >= POLICE_FIRST_BLOCKED)) continue;
          const q = n.el.object3D.position;
          const dx = pp.x - q.x;
          const dz = pp.z - q.z;
          if (Math.abs(dx) >= POLICE_DIST || Math.abs(dz) >= POLICE_DIST || Math.abs(pp.y - q.y) >= 2) continue;
          if (Math.abs(dx) >= Math.abs(dz)) pp.x = q.x + (Math.sign(dx) || 1) * (POLICE_DIST + 0.001);
          else pp.z = q.z + (Math.sign(dz) || 1) * (POLICE_DIST + 0.001);
          playerPhysics.nx = pp.x;
          playerPhysics.nz = pp.z;
          if (policeCool <= 0) { policeCool = 3; setChatStep('police'); }
        }
      }
     const lp = walkref.current.object3D.position;
playerBox.min.set(lp.x - WALL_RADIUS, lp.y, lp.z - WALL_RADIUS);
playerBox.max.set(lp.x + WALL_RADIUS, lp.y + CAM_H, lp.z + WALL_RADIUS);
for (let i = 0; i < lights.length; i++) {
  if (lightHitsPlayer(THREE, lights[i], playerBox, dt)) {
    /* player caught by spotlight → reset current mission */
    resetMission();
    playerPhysics.nx = lp.x;
    playerPhysics.nz = lp.z;
    break;
  }
}

/* Spotlight & Rock: no wall within WALL_MAX blocks to the left of the body, at its front and its back (x/z) = lose, until the player reaches WALL_FREE */
if (activeMission !== 'breakRock') { wallFree = false; wallCheckT = 1.5; }
else if (!wallFree) {
  wallFree = Math.hypot(WALL_FREE.x - lp.x, WALL_FREE.z - lp.z) < STEP_RADIUS;
  wallCheckT -= dt;
  if (!wallFree && wallCheckT <= 0) {
    wallCheckT = 0.1;
    const lx = -Math.cos(yaw), lz = Math.sin(yaw);        // player's left
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);       // player's forward
    const wy = lp.y + 1;
    const ox = lp.x + lx * WALL_RADIUS, oz = lp.z + lz * WALL_RADIUS; // left edge of the body
    const touchF = physics.wallDist(ox + fx * WALL_RADIUS, wy, oz + fz * WALL_RADIUS, lx, lz, WALL_MAX) < Infinity; // front of the body
    const touchB = physics.wallDist(ox - fx * WALL_RADIUS, wy, oz - fz * WALL_RADIUS, lx, lz, WALL_MAX) < Infinity; // back of the body
    if (!touchF && !touchB) {
      resetMission();
      playerPhysics.nx = lp.x;
      playerPhysics.nz = lp.z;
      wallCheckT = 1.5;
    }
  }
}
    };

    const scene = document.querySelector('a-scene');
    const tick = scene.tick;
    const connect = () => {
      if(disposed||vr)return;
      const base=camref.current.object3D;
      vr=quest({
        renderer:scene.renderer, base, input:touchInput.current,
        ready:()=>!!scene.dataset.spawned && scene.isPlaying,
        start:()=>{scene.renderer.xr.setPoseTarget?.(null);chooseref.current.object3D.visible=false;last=0;setPause(false)},
        stop:()=>{scene.renderer.xr.setPoseTarget?.(base);scene.camera.position.set(0,0,0);scene.camera.quaternion.identity();base.position.set(0,1.4,0);base.rotation.set(pitch,0,0);last=0;setPause(true)},
        turn:angle=>{if(!cine)walkref.current.object3D.rotation.y=yaw+=angle},
        state:refs.questState ? ()=>refs.questState() : ()=>({items:[],height:1.52}),
        frame:now=>{step(now);base.rotation.set(0,0,0);chooseref.current.object3D.visible=false;}
      });
      scene.tick=function(...args){
        if(vr.active&&this.frame)vr.update(performance.now(),this.frame);
        return tick.apply(this,args);
      };
    };
    if(scene.renderer)connect();else scene.addEventListener('renderstart',connect,{once:true});
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if(!vr?.active) step(now);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      scene.removeEventListener('renderstart',connect);scene.tick=tick;vr?.dispose();
      cancelAnimationFrame(raf);
      npcs.forEach((n) => n.dispose());
      policeNpcs.forEach((n) => n.dispose());
      sleepernpcs.forEach((n) => n.dispose());
      lights.forEach((l) => l.dispose());
      doors.forEach((d) => d.dispose());
      physics?.dispose();
      for (const sound of [...footstepSounds, ...doorSounds, ...menuSounds, hammerSound]) {
        sound.pause();
        sound.removeAttribute('src');
        sound.load();
      }
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      mouse.dispose();
      if (touchInput.current.look === touchLook) touchInput.current.look = null;
    };
  }, []);
}
