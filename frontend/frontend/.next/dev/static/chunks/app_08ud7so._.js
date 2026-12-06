(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/app/Play/page.jsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useVRGameLoop",
    ()=>useVRGameLoop
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/utils/vrPhysics/page.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$rapier$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/utils/vrPhysics/rapier.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/utils/settings.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$saveStore$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/utils/saveStore.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$dayConversations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/utils/dayConversations.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$missionLocations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/utils/missionLocations.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
function useVRGameLoop(refs, itemsref, setItems, pauseRef, timerRef, setPause, setinterialtimer, setChatStep, setPhase, setNpcList, setInteractPrompt, onPoliceAction, onLightHitPlayer, setMission) {
    _s();
    /*------------Thermometer-----------*/ const progress_firstbar = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    const progress_secondbar = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    const progress_rock = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useVRGameLoop.useEffect": ()=>{
            __turbopack_context__.r("[project]/node_modules/aframe/dist/aframe-master.js [app-client] (ecmascript)");
            __turbopack_context__.r("[project]/node_modules/aframe-extras/index.js [app-client] (ecmascript)");
            const THREE = window.AFRAME.THREE;
            const PERF_LOG = false; // prints fps / js ms / draw calls to the console every 2 s (set false when you are done)
            const DEBUG_POS = false; // prints the player position EVERY frame (slow, only for placing things)
            const MIXER_FAR = 50; // NPCs farther than this many metres from the player are not animated
            const { walkref, camref, inventoryref, landref, saveRef, chooseref, solidbarref, solidbarref1, solidbarref2, rasptool, brokensolidref, brokensolidref1, progressfillref, alertfillref, roperef, coverref, chairref1, chairref2, chairref3, bedref, NPC1pressE, npcpoliceref, npcsetref, celldoorref, sleepref, buildingdoorref, idlesetref, tableref, sawmachineref, kitref, rackref, logref, idleprisonerref, idlepoliceref, stoveref, spaghettiref, unknowncanref, tomatoref, beansref, checkencanref, hammerref, brokenmarbleref, halfmarbleref, marbleref, lightref, lightEffectref, plateref, thickdoorref } = refs;
            const footstepSounds = [
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_step1.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_step2.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_step3.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_step4.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_jump1.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_jump2.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_ladder1.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_ladder2.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_ladder3.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/playeraudio/pl_ladder4.wav')
            ];
            const doorSounds = [
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/dooraudio/doormove9.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/dooraudio/doormove10.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/dooraudio/lockeddoor.flac')
            ];
            const menuSounds = [
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/menuaudio/launch_upmenu1.wav'),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/menuaudio/launch_dnmenu1.wav')
            ];
            const hammerSound = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["makeAudio"])('/assets/tools/toolsSoundeffect/dragon-studio-hammer-smash-effect-382731.mp3');
            /*--------------------Subclips setup & animation-mixer-----------------*/ let clipsReady = false;
            let policeReady = false;
            let currentClip = '';
            let animationRetry = 0;
            const npcs = [];
            let listOpen = false;
            const openList = {
                "useVRGameLoop.useEffect.openList": ()=>{
                    listOpen = true;
                    setNpcList(true);
                    if (document.pointerLockElement) document.exitPointerLock();
                }
            }["useVRGameLoop.useEffect.openList"];
            const closeList = {
                "useVRGameLoop.useEffect.closeList": ()=>{
                    listOpen = false;
                    setNpcList(false);
                    const canvas = document.querySelector('a-scene canvas');
                    if (canvas && document.pointerLockElement !== canvas) {
                        const r = canvas.requestPointerLock();
                        if (r && r.catch) r.catch({
                            "useVRGameLoop.useEffect.closeList": ()=>{}
                        }["useVRGameLoop.useEffect.closeList"]);
                    }
                }
            }["useVRGameLoop.useEffect.closeList"];
            const policeNpcs = [];
            let npcsSpawned = false;
            const NPC_SPAWNS = [
                {
                    x: 4.6,
                    y: 2.6,
                    z: 0,
                    yaw: 180,
                    clip: 'idle',
                    dealer: false,
                    cellmate: true,
                    show: 'night'
                },
                {
                    x: -25.31,
                    y: 0,
                    z: -17.69,
                    yaw: 270,
                    clip: 'idle',
                    patrol: {
                        walkDistance: 8,
                        walkSpeed: 1.2,
                        idleTime: 3
                    },
                    dealer: true
                },
                {
                    x: -12.42,
                    y: 0,
                    z: -25.9,
                    yaw: 30,
                    clip: 'idle',
                    dealer: false,
                    cellmate: true,
                    show: 'day'
                },
                {
                    x: 9.27,
                    y: 0,
                    z: -11.83,
                    yaw: -155,
                    scale: 0.9,
                    clip: "idle",
                    dealer: false,
                    cellmate: false,
                    gang: true,
                    show: "day"
                },
                {
                    x: 7.80,
                    y: 0,
                    z: -11.30,
                    yaw: -185,
                    scale: 0.9,
                    clip: "idle",
                    dealer: false,
                    cellmate: false,
                    gang: true,
                    show: "day"
                },
                {
                    x: 6.51,
                    y: 0,
                    z: -12.58,
                    yaw: 180,
                    scale: 0.9,
                    clip: "idle",
                    dealer: false,
                    cellmate: false,
                    gang: true,
                    show: "day"
                },
                {
                    x: 18.71,
                    y: 0,
                    z: -6.50,
                    yaw: 180,
                    scale: 0.9,
                    clip: "idle",
                    dealer: false,
                    cellmate: false,
                    kid: true,
                    show: "day"
                },
                {
                    x: 16.30,
                    y: 0,
                    z: -34.82,
                    yaw: 0,
                    scale: 0.9,
                    clip: "idle",
                    dealer: false,
                    cellmate: false,
                    kid: false,
                    missionC: true,
                    show: "day"
                },
                {
                    x: -29.61,
                    y: 0,
                    z: -24.64,
                    yaw: 90,
                    scale: 1.07,
                    clip: "sit",
                    dealer: false,
                    cellmate: false,
                    missionA: true,
                    show: 'day'
                },
                {
                    x: 37.42,
                    y: 0,
                    z: -34.42,
                    yaw: -45,
                    scale: 0.9,
                    clip: "idle",
                    dealer: false,
                    cellmate: false,
                    missionFinal: true,
                    show: 'day'
                }
            ];
            let policeSpawned = false;
            const POLICE_SPAWNS = [
                {
                    x: 33.34,
                    y: 0,
                    z: 39.98,
                    yaw: 0,
                    scale: 0.8,
                    clip: 'idle'
                },
                {
                    x: 64.38,
                    y: 24.2,
                    z: -61.4,
                    yaw: 0,
                    scale: 0.8,
                    clip: 'idle'
                },
                {
                    x: 0.85,
                    y: 2.8,
                    z: -5.11,
                    yaw: 230,
                    scale: 0.8,
                    clip: 'idle',
                    patrol: {
                        walkDistance: 12,
                        walkSpeed: 1.2,
                        idleTime: 3,
                        nightYaw: 0
                    }
                },
                {
                    x: 5.88,
                    y: 2.8,
                    z: -10.56,
                    yaw: 230,
                    scale: 0.8,
                    clip: 'idle',
                    patrol: {
                        walkDistance: 12,
                        walkSpeed: 1.2,
                        idleTime: 3,
                        nightYaw: 0
                    }
                },
                {
                    x: 5.07,
                    y: 0.09,
                    z: -9.15,
                    yaw: 50,
                    scale: 0.8,
                    clip: 'idle'
                },
                {
                    x: 2.42,
                    y: 0.09,
                    z: -6.12,
                    yaw: 50,
                    scale: 0.8,
                    clip: 'idle'
                },
                {
                    x: -41.12,
                    y: 0,
                    z: -29.42,
                    yaw: 50,
                    scale: 0.8,
                    clip: 'idle'
                },
                {
                    x: 0.811,
                    y: 0,
                    z: -7.53,
                    yaw: -130,
                    scale: 0.8,
                    clip: 'idle'
                },
                {
                    x: 2.267,
                    y: 0,
                    z: -29.55,
                    yaw: -45,
                    scale: 0.8,
                    clip: 'idle'
                },
                {
                    x: -36.95,
                    y: 0,
                    z: -9.49,
                    yaw: 140,
                    scale: 0.8,
                    clip: 'idle'
                }
            ];
            const SEARCH_SPAWNS = [
                {
                    x: 28.42,
                    y: 0,
                    z: -15.31,
                    yaw: 50,
                    scale: 0.9,
                    clip: 'idle'
                }
            ];
            const SEARCH_CHANCE = {
                '/assets/tools/rasp.png': 0.95,
                '/assets/tools/smoothwood.jpg': 0.30
            };
            const SEARCH_TIME = 5;
            const SEARCH_COOLDOWN = 20;
            const PRISON_SPAWN = {
                x: 3.4,
                y: 2.6,
                z: 0
            };
            let searchT = 0;
            let searchCool = 0;
            const WORK_SKIP = 30;
            const WORK_ENERGY = 50;
            const addEnergy = {
                "useVRGameLoop.useEffect.addEnergy": (v)=>{
                    const e = Math.min(100, Math.max(0, (refs.energyref?.current ?? 100) + v));
                    refs.energyref.current = e;
                    if (typeof refs.setEnergy === 'function') refs.setEnergy(e);
                }
            }["useVRGameLoop.useEffect.addEnergy"];
            const setPlate = {
                "useVRGameLoop.useEffect.setPlate": (show)=>{
                    const p = props.find({
                        "useVRGameLoop.useEffect.setPlate.p": (x)=>x.spawn.src === 'plate'
                    }["useVRGameLoop.useEffect.setPlate.p"]);
                    if (p) p.el.object3D.visible = show;
                }
            }["useVRGameLoop.useEffect.setPlate"];
            let worked = false;
            let searchedOk = false;
            let leftWorkshop = false;
            let insideDx = 0, insideDz = 0;
            let plateTaken = false;
            refs.dayFlags = ({
                "useVRGameLoop.useEffect": ()=>({
                        worked,
                        plateTaken
                    })
            })["useVRGameLoop.useEffect"];
            /* called by the saw minigame (SawGame) when the player finishes it */ refs.completeWork = ({
                "useVRGameLoop.useEffect": ()=>{
                    if (worked) return;
                    worked = true;
                    phaseT -= WORK_SKIP;
                    const left = Math.max(0, (refs.energyref?.current ?? 100) - WORK_ENERGY);
                    refs.energyref.current = left;
                    if (typeof refs.setEnergy === 'function') refs.setEnergy(left);
                }
            })["useVRGameLoop.useEffect"];
            /* stash under the bed: aim the crosshair at the box and press E */ const STASH = {
                x: 1.71,
                y: 2.75,
                z: -0.15,
                size: 0.7,
                reach: 2
            }; // size = box edge in metres
            const stashBox = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(STASH.x, STASH.y, STASH.z), new THREE.Vector3(STASH.size, STASH.size, STASH.size));
            const stashHit = new THREE.Vector3();
            /* only true while the crosshair is on the box itself */ const nearStash = {
                "useVRGameLoop.useEffect.nearStash": ()=>{
                    const cam = getCam();
                    if (!cam || pauseRef.current) return false;
                    raycaster.setFromCamera({
                        x: 0,
                        y: 0
                    }, cam);
                    const p = raycaster.ray.intersectBox(stashBox, stashHit);
                    return !!p && p.distanceTo(raycaster.ray.origin) <= STASH.reach;
                }
            }["useVRGameLoop.useEffect.nearStash"];
            const stashBlocked = {
                "useVRGameLoop.useEffect.stashBlocked": ()=>IsHovered(solidbarref, HOVERDIST) || IsHovered(solidbarref1, HOVERDIST) || IsHovered(solidbarref2, HOVERDIST) || IsPickable(rasptool, PICKUPDIST) || IsPickable(coverref, PICKUPDIST)
            }["useVRGameLoop.useEffect.stashBlocked"];
            const doors = [];
            let doorsSpawned = false;
            const DOOR_SPAWNS = [
                {
                    x: 3.95,
                    y: 2.73,
                    z: -1.05,
                    yaw: -40,
                    scale: 1,
                    cell: true,
                    src: 'cell',
                    clip: 'door_lambert24_0.004Action.001'
                },
                {
                    x: 3.19,
                    y: 0.09,
                    z: -8.95,
                    yaw: -35,
                    scale: 0.8,
                    cell: true,
                    src: 'building',
                    clip: 'doorAction'
                },
                {
                    x: 1,
                    y: 0.09,
                    z: -31.88,
                    yaw: 75,
                    scale: 0.8,
                    cell: true,
                    src: 'building',
                    clip: 'doorAction'
                },
                {
                    x: 16.88,
                    y: 0.09,
                    z: 2.75,
                    yaw: -40,
                    scale: 0.8,
                    cell: true,
                    src: 'building',
                    clip: ''
                },
                {
                    x: 12.67,
                    y: 0.09,
                    z: -45.4,
                    yaw: 50,
                    scale: 0.8,
                    cell: true,
                    src: 'building',
                    clip: ''
                },
                {
                    x: -50.73,
                    y: 0.09,
                    z: 3.2,
                    yaw: 50,
                    scale: 0.8,
                    cell: true,
                    src: 'building',
                    clip: ''
                },
                {
                    x: -53.75,
                    y: 0.09,
                    z: -43.2,
                    yaw: -40,
                    scale: 0.8,
                    cell: true,
                    src: 'building',
                    clip: ''
                },
                {
                    x: -39.4,
                    y: 0.09,
                    z: -32.4,
                    yaw: -200,
                    scale: 0.8,
                    cell: true,
                    src: 'building',
                    clip: 'doorAction'
                },
                {
                    x: -40.05,
                    y: 0.09,
                    z: -11.4,
                    yaw: -120,
                    scale: 0.8,
                    cell: true,
                    src: 'building',
                    clip: 'doorAction'
                },
                {
                    x: 26.49,
                    y: 0,
                    z: -14.7,
                    yaw: -205,
                    scale: 1,
                    cell: true,
                    src: 'thick',
                    clip: 'thickdooraction'
                },
                {
                    x: 25.95,
                    y: 0,
                    z: -27.12,
                    yaw: -145,
                    scale: 1,
                    cell: true,
                    src: 'thick',
                    clip: 'thickdooraction'
                }
            ];
            const moveDoors = {
                "useVRGameLoop.useEffect.moveDoors": (isDay)=>doors.forEach({
                        "useVRGameLoop.useEffect.moveDoors": (d)=>{
                            const n = d.spawn.night;
                            if (!n) return;
                            const o = Object.values(d).find({
                                "useVRGameLoop.useEffect.moveDoors": (v)=>v?.isObject3D
                            }["useVRGameLoop.useEffect.moveDoors"]) || Object.values(d).find({
                                "useVRGameLoop.useEffect.moveDoors": (v)=>v?.object3D
                            }["useVRGameLoop.useEffect.moveDoors"])?.object3D;
                            if (!o) return;
                            o.userData.base ||= {
                                x: o.position.x,
                                y: o.position.y,
                                z: o.position.z,
                                ry: o.rotation.y
                            };
                            const b = o.userData.base, s = d.spawn, k = isDay ? 0 : 1;
                            o.position.set(b.x + k * (n.x - s.x), b.y + k * (n.y - s.y), b.z + k * (n.z - s.z));
                            o.rotation.y = b.ry + k * THREE.MathUtils.degToRad(n.yaw - s.yaw);
                        }
                    }["useVRGameLoop.useEffect.moveDoors"])
            }["useVRGameLoop.useEffect.moveDoors"];
            const props = [];
            let propsSpawned = false;
            const PROP_SPAWNS = [
                {
                    x: 33.51,
                    y: 0.09,
                    z: -5.55,
                    yaw: -37,
                    scale: 2.7,
                    src: 'table'
                },
                {
                    x: 33.51,
                    y: 1.05,
                    z: -5.55,
                    yaw: 55,
                    scale: 0.38,
                    src: 'saw'
                },
                {
                    x: 31.79,
                    y: 0.09,
                    z: -6.85,
                    yaw: -37,
                    scale: 2.7,
                    src: 'table'
                },
                {
                    x: 31.79,
                    y: 1.05,
                    z: -6.85,
                    yaw: 55,
                    scale: 0.38,
                    src: 'saw'
                },
                {
                    x: 29.8,
                    y: 0.09,
                    z: -8.41,
                    yaw: -37,
                    scale: 2.7,
                    src: 'table'
                },
                {
                    x: 29.8,
                    y: 1.05,
                    z: -8.41,
                    yaw: 55,
                    scale: 0.38,
                    src: 'saw'
                },
                {
                    x: 27.94,
                    y: 0.09,
                    z: -9.91,
                    yaw: -37,
                    scale: 2.7,
                    src: 'table'
                },
                {
                    x: 27.94,
                    y: 1.05,
                    z: -9.91,
                    yaw: 55,
                    scale: 0.38,
                    src: 'saw'
                },
                {
                    x: 26.13,
                    y: 0.09,
                    z: -11.42,
                    yaw: -37,
                    scale: 2.7,
                    src: 'table'
                },
                {
                    x: 26.13,
                    y: 1.05,
                    z: -11.42,
                    yaw: 55,
                    scale: 0.38,
                    src: 'saw'
                },
                {
                    x: 32.3,
                    y: 0,
                    z: -14.06,
                    yaw: -37,
                    scale: 1.2,
                    src: 'rack'
                },
                {
                    x: 34.09,
                    y: 0,
                    z: -12.65,
                    yaw: -37,
                    scale: 1.2,
                    src: 'rack'
                },
                {
                    x: 34.09,
                    y: 0.5,
                    z: -12.65,
                    yaw: -37,
                    scale: 0.7,
                    src: 'toolkit'
                },
                {
                    x: 38.42,
                    y: 0,
                    z: -9.04,
                    yaw: 50,
                    scale: 0.5,
                    src: 'log'
                },
                {
                    x: 32.23,
                    y: 0.5,
                    z: -14,
                    yaw: -37,
                    scale: 0.7,
                    src: 'toolkit'
                },
                {
                    x: 32.23,
                    y: 0.7,
                    z: -14,
                    yaw: -37,
                    scale: 0.02,
                    src: 'hammer'
                },
                {
                    x: 36.87,
                    y: 1.035,
                    z: -34.17,
                    yaw: -55,
                    scale: 0.8,
                    src: 'plate'
                }
            ];
            const sleepernpcs = [];
            let sleepSpawned = false;
            const SLEEP_SPAWNS = [
                {
                    x: 10.58,
                    y: 3.22,
                    z: -10.58,
                    yaw: -35,
                    scale: 1,
                    clip: 'sleep'
                },
                {
                    x: 12.48,
                    y: 3.22,
                    z: -8.88,
                    yaw: -35,
                    scale: 1,
                    clip: 'sleep'
                },
                {
                    x: 14.5,
                    y: 3.22,
                    z: -7.31,
                    yaw: -35,
                    scale: 1,
                    clip: 'sleep'
                },
                {
                    x: 16.2,
                    y: 3.22,
                    z: -5.58,
                    yaw: -35,
                    scale: 1,
                    clip: 'sleep'
                },
                {
                    x: 16.2,
                    y: 0.62,
                    z: -5.58,
                    yaw: -35,
                    scale: 1,
                    clip: 'sleep'
                },
                {
                    x: 10.58,
                    y: 0.62,
                    z: -10.58,
                    yaw: -35,
                    scale: 1,
                    clip: 'sleep'
                },
                {
                    x: 12.48,
                    y: 0.62,
                    z: -8.88,
                    yaw: -35,
                    scale: 1,
                    clip: 'sleep'
                },
                {
                    x: 14.5,
                    y: 0.62,
                    z: -7.31,
                    yaw: -35,
                    scale: 1,
                    clip: 'sleep'
                }
            ];
            /*--------------------day / night cycle-----------------*/ const DAY_TIME = 120;
            const NIGHT_TIME = 60;
            const SLEEP_KEY = 'KeyZ';
            const CELL_SPAWN = {
                x: 3.4,
                y: 2.6,
                z: 0
            };
            const DAY_SPAWN = {
                x: 32.61,
                y: 0,
                z: -10.43
            };
            let phase = 'night';
            let phaseT = NIGHT_TIME;
            let shownSec = NIGHT_TIME;
            /*--------------------mission tracking-----------------*/ /*
  activeMission reflects the current mission the player is in.
  Values: null | 'intro' | 'night1' | 'missionA' | 'missionB' | 'missionC' | 'missionFinal' | 'escape'

  When the light catches the player we call resetMission() which
  reverts all progress for the current mission back to its start state,
  respawns the player, and closes any open dialogue.
*/ let activeMission = null;
            const setActiveMission = {
                "useVRGameLoop.useEffect.setActiveMission": (key)=>{
                    activeMission = key;
                    if (typeof setMission === 'function') setMission(key);
                }
            }["useVRGameLoop.useEffect.setActiveMission"];
            /* store the state at the START of each mission so we can roll back */ const missionCheckpoint = {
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
                stash: []
            };
            const saveMissionCheckpoint = {
                "useVRGameLoop.useEffect.saveMissionCheckpoint": (spawnPos)=>{
                    missionCheckpoint.items = [
                        ...itemsref.current ?? []
                    ];
                    missionCheckpoint.bar1 = progress_firstbar.current;
                    missionCheckpoint.bar2 = progress_secondbar.current;
                    missionCheckpoint.rock = progress_rock.current;
                    missionCheckpoint.yaw = yaw;
                    missionCheckpoint.position = spawnPos ?? null;
                    missionCheckpoint.missionRef = refs.missionRef?.current ?? null;
                    missionCheckpoint.missionBRef = refs.missionBRef?.current ?? null;
                    missionCheckpoint.missionCRef = refs.missionCRef?.current ?? null;
                    missionCheckpoint.missionFinalRef = refs.missionFinalRef?.current ?? null;
                    missionCheckpoint.kidDealRef = refs.kidDealRef?.current ?? null;
                    missionCheckpoint.dealRef = refs.dealRef?.current ?? null;
                    missionCheckpoint.stash = [
                        ...refs.stash?.get?.() ?? []
                    ];
                }
            }["useVRGameLoop.useEffect.saveMissionCheckpoint"];
            const resetMission = {
                "useVRGameLoop.useEffect.resetMission": ()=>{
                    /* restore inventory (a tool picked up during the mission goes back to where it was) */ setItems([
                        ...missionCheckpoint.items
                    ]);
                    refs.stash?.set?.([
                        ...missionCheckpoint.stash ?? []
                    ]);
                    const hadItem = {
                        "useVRGameLoop.useEffect.resetMission.hadItem": (url)=>missionCheckpoint.items.includes(url)
                    }["useVRGameLoop.useEffect.resetMission.hadItem"];
                    if (!hadItem('/assets/tools/rasp.png') && rasptool?.current) rasptool.current.object3D.visible = true;
                    if (!hadItem('/assets/tools/cover.jpg') && coverref?.current) coverref.current.object3D.visible = true;
                    const hammerProp = props.find({
                        "useVRGameLoop.useEffect.resetMission.hammerProp": (p)=>p.spawn.src === 'hammer'
                    }["useVRGameLoop.useEffect.resetMission.hammerProp"]);
                    if (hammerProp && !hadItem(HAMMER) && !hammerProp.el.object3D.visible) {
                        hammerProp.el.object3D.visible = true;
                        hammerProp.el.object3D.updateMatrixWorld(true);
                        hammerProp.phys = physics.addStatic(hammerProp.mesh);
                    }
                    /* restore bar progress visually */ progress_firstbar.current = missionCheckpoint.bar1;
                    progress_secondbar.current = missionCheckpoint.bar2;
                    drawGauges(progress_firstbar);
                    /* restore bar 3D visibility */ if (progress_firstbar.current < 100) {
                        if (solidbarref?.current) solidbarref.current.object3D.visible = true;
                        if (brokensolidref?.current) brokensolidref.current.object3D.visible = false;
                    }
                    if (progress_secondbar.current < 100) {
                        if (solidbarref1?.current) solidbarref1.current.object3D.visible = true;
                        if (brokensolidref1?.current) brokensolidref1.current.object3D.visible = false;
                        if (roperef?.current) roperef.current.object3D.visible = false;
                    }
                    /* restore rock progress (a rock already broken when the mission started stays broken) */ progress_rock.current = missionCheckpoint.rock;
                    if (progress_rock.current < 100 && brokenmarbleref?.current && !brokenmarbleref.current.object3D.visible) {
                        brokenmarbleref.current.object3D.visible = true;
                        marblePrepared = false; // prepareMarble() adds the rock collider again
                    }
                    drawGauges(progress_rock);
                    setGauges(false);
                    /* restore mission flags */ if (refs.missionRef) refs.missionRef.current = missionCheckpoint.missionRef;
                    if (refs.missionBRef) refs.missionBRef.current = missionCheckpoint.missionBRef;
                    if (refs.missionCRef) refs.missionCRef.current = missionCheckpoint.missionCRef;
                    if (refs.missionFinalRef) refs.missionFinalRef.current = missionCheckpoint.missionFinalRef;
                    if (refs.kidDealRef) refs.kidDealRef.current = missionCheckpoint.kidDealRef;
                    if (refs.dealRef) refs.dealRef.current = missionCheckpoint.dealRef;
                    /* close any open dialogue */ setChatStep(-1);
                    closeList();
                    /* back to where the mission started */ teleportPlayer(missionCheckpoint.position ?? CELL_SPAWN, missionCheckpoint.yaw);
                    /* notify parent (triggers red flash overlay) */ if (typeof onLightHitPlayer === 'function') onLightHitPlayer();
                }
            }["useVRGameLoop.useEffect.resetMission"];
            /* hook for the parent to set a one-time reset callback */ refs.onLightHit = resetMission;
            const CELL_YAW = DOOR_SPAWNS[0].yaw;
            const rebuildCellDoor = {
                "useVRGameLoop.useEffect.rebuildCellDoor": ()=>{
                    const scn = document.querySelector('a-scene');
                    const old = doors[0];
                    if (!scn || !old) return;
                    if (old.mixer) {
                        old.mixer.stopAllAction();
                        old.mixer.uncacheRoot(old.mesh);
                    }
                    old.dispose();
                    old.phys?.remove();
                    const s = DOOR_SPAWNS[0];
                    const d = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnDoor"])(THREE, celldoorref, scn, s);
                    if (!d) return;
                    const anims = celldoorref.current.getObject3D('mesh').animations;
                    d.clip = s.clip ? anims.find({
                        "useVRGameLoop.useEffect.rebuildCellDoor": (c)=>c.name === s.clip
                    }["useVRGameLoop.useEffect.rebuildCellDoor"]) || anims[0] : null;
                    prepareSpawnedDoor(d);
                    doors[0] = d;
                }
            }["useVRGameLoop.useEffect.rebuildCellDoor"];
            const setDoor = {
                "useVRGameLoop.useEffect.setDoor": (open)=>{
                    moveDoors(open);
                    if (DOOR_SPAWNS[0].yaw !== CELL_YAW) {
                        DOOR_SPAWNS[0].yaw = CELL_YAW;
                        rebuildCellDoor();
                    }
                    [
                        celldoorref,
                        buildingdoorref
                    ].forEach({
                        "useVRGameLoop.useEffect.setDoor": (r)=>{
                            if (r?.current) r.current.object3D.visible = false;
                        }
                    }["useVRGameLoop.useEffect.setDoor"]); // the source door models stay hidden, only their clones are shown
                    doors.forEach({
                        "useVRGameLoop.useEffect.setDoor": (d)=>{
                            if (!d.spawn.cell) return;
                            d.el.object3D.visible = true;
                            // an opening door swings out of the way: its (static) collider is switched off while it is open
                            d.phys?.suppress(open && !!d.clip);
                            if (d.mixer) {
                                d.mixer.stopAllAction();
                                d.mixer.uncacheRoot(d.mesh);
                                d.mixer = null;
                            }
                            if (!open || !d.clip) return;
                            d.mixer = new THREE.AnimationMixer(d.mesh);
                            const action = d.mixer.clipAction(d.clip);
                            action.setLoop(THREE.LoopOnce, 1);
                            action.clampWhenFinished = true;
                            action.play();
                        }
                    }["useVRGameLoop.useEffect.setDoor"]);
                }
            }["useVRGameLoop.useEffect.setDoor"];
            const setSleepers = {
                "useVRGameLoop.useEffect.setSleepers": (show)=>sleepernpcs.forEach({
                        "useVRGameLoop.useEffect.setSleepers": (n)=>{
                            n.el.object3D.visible = show;
                        }
                    }["useVRGameLoop.useEffect.setSleepers"])
            }["useVRGameLoop.useEffect.setSleepers"];
            let activeDealer = null;
            let dealerSeated = true;
            let days = 0; // day 1 always shows the sitting dealer, then it is random
            // every dealer: the NPC_SPAWNS ones (dealer: true) + the sitting entity (npcsetref)
            const dealerEls = {
                "useVRGameLoop.useEffect.dealerEls": ()=>[
                        ...npcs.filter({
                            "useVRGameLoop.useEffect.dealerEls": (n)=>n.isDealer
                        }["useVRGameLoop.useEffect.dealerEls"]).map({
                            "useVRGameLoop.useEffect.dealerEls": (n)=>n.el
                        }["useVRGameLoop.useEffect.dealerEls"]),
                        npcsetref?.current
                    ].filter(Boolean)
            }["useVRGameLoop.useEffect.dealerEls"];
            const pickDealer = {
                "useVRGameLoop.useEffect.pickDealer": (seated = false)=>{
                    const d = dealerEls();
                    activeDealer = seated && npcsetref?.current ? npcsetref.current : d.length ? d[Math.floor(Math.random() * d.length)] : null;
                    dealerSeated = activeDealer === npcsetref?.current;
                }
            }["useVRGameLoop.useEffect.pickDealer"];
            const restoreDealer = {
                "useVRGameLoop.useEffect.restoreDealer": ()=>{
                    activeDealer = (dealerSeated ? npcsetref?.current : npcs.find({
                        "useVRGameLoop.useEffect.restoreDealer": (n)=>n.isDealer
                    }["useVRGameLoop.useEffect.restoreDealer"])?.el) ?? null;
                }
            }["useVRGameLoop.useEffect.restoreDealer"];
            const setNpcVisibility = {
                "useVRGameLoop.useEffect.setNpcVisibility": ()=>{
                    dealerEls().forEach({
                        "useVRGameLoop.useEffect.setNpcVisibility": (el)=>{
                            el.object3D.visible = !activeDealer || el === activeDealer;
                        }
                    }["useVRGameLoop.useEffect.setNpcVisibility"]);
                    npcs.forEach({
                        "useVRGameLoop.useEffect.setNpcVisibility": (n)=>{
                            if (!n.isDealer && n.spawn?.show) n.el.object3D.visible = n.spawn.show === phase;
                        }
                    }["useVRGameLoop.useEffect.setNpcVisibility"]);
                    lights.forEach({
                        "useVRGameLoop.useEffect.setNpcVisibility": (l)=>{
                            l.el.object3D.visible = l.fxEl.object3D.visible = phase === 'night';
                        }
                    }["useVRGameLoop.useEffect.setNpcVisibility"]); // light props: night only
                }
            }["useVRGameLoop.useEffect.setNpcVisibility"];
            const resetNpc = {
                "useVRGameLoop.useEffect.resetNpc": (n)=>{
                    const s = n.spawn;
                    if (!s) return;
                    n.el.setAttribute('position', {
                        x: s.x,
                        y: s.y,
                        z: s.z
                    });
                    n.el.setAttribute('rotation', {
                        x: 0,
                        y: s.yaw ?? 0,
                        z: 0
                    });
                    n.physics.vy = 0;
                    n.physics.onGround = false;
                    n.patrolState = null;
                    n.play(s.clip ?? 'idle', 0);
                }
            }["useVRGameLoop.useEffect.resetNpc"];
            const TELEPORT_DISABLED = false;
            const respawnPlayer = {
                "useVRGameLoop.useEffect.respawnPlayer": (spawn = CELL_SPAWN)=>{
                    searchT = 0;
                    const p = walkref.current.object3D;
                    if ("TURBOPACK compile-time truthy", 1) p.position.set(spawn.x, spawn.y, spawn.z);
                    yaw = 0;
                    pitch = 0;
                    p.rotation.y = 0;
                    camref.current.object3D.rotation.x = 0;
                    playerPhysics.vy = 0;
                }
            }["useVRGameLoop.useEffect.respawnPlayer"];
            /* mission reset: always moves the player (respawnPlayer is switched off by TELEPORT_DISABLED) and keeps the look direction of the mission start */ const teleportPlayer = {
                "useVRGameLoop.useEffect.teleportPlayer": (pos, lookYaw = 0)=>{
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
                }
            }["useVRGameLoop.useEffect.teleportPlayer"];
            const startNight = {
                "useVRGameLoop.useEffect.startNight": ()=>{
                    setPlate(false);
                    phase = 'night';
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
                }
            }["useVRGameLoop.useEffect.startNight"];
            const startDay = {
                "useVRGameLoop.useEffect.startDay": ()=>{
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
                    days += 1;
                    if (refs.dayRef) refs.dayRef.current = days; // Play/page.jsx reads the day number from here
                    pickDealer(days === 1);
                    setNpcVisibility();
                    if (!refs.morningDoneRef?.current) setActiveMission('missionA');
                    saveMissionCheckpoint(DAY_SPAWN);
                }
            }["useVRGameLoop.useEffect.startDay"];
            /*--------------------body auto-fit (feet on ground, centered under camera)-----------------*/ const BODY_BACK = 0.3;
            let bodyFitted = false;
            let bodyFitTimer = 0;
            const bodyBox = new THREE.Box3();
            const bodyCenter = new THREE.Vector3();
            const bodyFoot = new THREE.Vector3();
            const fitBody = {
                "useVRGameLoop.useEffect.fitBody": ()=>{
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
                }
            }["useVRGameLoop.useEffect.fitBody"];
            chooseref.current?.setAttribute('visible', false);
            /*--------------------first-person configs-----------------*/ const raycaster = new THREE.Raycaster();
            let sceneEl = null;
            const getCam = {
                "useVRGameLoop.useEffect.getCam": ()=>{
                    sceneEl = sceneEl || document.querySelector('a-scene');
                    return sceneEl?.camera;
                }
            }["useVRGameLoop.useEffect.getCam"];
            let SPEED = 9;
            const SENS = 0.0022 * (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$settings$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadSettings"])().sens;
            const keys = {};
            let yaw = 0;
            let pitch = 0;
            let doorOpen = false;
            const playerPhysics = {
                vy: 0,
                onGround: false,
                nx: 0,
                ny: 0
            };
            /*--------------------sound loop---------------------*/ let stepIndex = 0;
            let stepTimer = 0;
            const STEP_INTERVAL = 0.4;
            /*-------------------gravity configs------------------*/ // The old loop ran two ground blocks and integrated gravity TWICE per frame.
            // These are the single-step values that give the exact same jump as before.
            const GRAVITY = 120;
            const MAX_STEP = 0.4;
            const STEP_UP = MAX_STEP + 0.05; // highest ledge we walk onto
            const GROUND_FAR = STEP_UP + MAX_STEP + 0.1; // NPC ground ray length (it starts at the ledge height)
            const CAM_H = 1.7;
            const WALL_RADIUS = 0.25;
            let landPrepared = false;
            /*-------------------Rapier (collision + ground)------------------*/ // Rapier loads its wasm asynchronously: the loop waits for it (see `if (!physics) return;`).
            let physics = null;
            let disposed = false;
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$rapier$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadRapier"])().then({
                "useVRGameLoop.useEffect": (R)=>{
                    if (disposed) return;
                    physics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$rapier$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createPhysics"])(THREE, R, {
                        radius: WALL_RADIUS,
                        height: CAM_H,
                        stepUp: STEP_UP,
                        snap: MAX_STEP
                    });
                }
            }["useVRGameLoop.useEffect"]).catch({
                "useVRGameLoop.useEffect": (err)=>console.error('[rapier] failed to load', err)
            }["useVRGameLoop.useEffect"]);
            // three.js raycasts ignore back faces, that is the only reason every material used to be forced to DoubleSide
            const doubleSide = {
                "useVRGameLoop.useEffect.doubleSide": (root)=>{
                    if (!__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$rapier$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["FORCE_DOUBLE_SIDE"]) return;
                    root.traverse({
                        "useVRGameLoop.useEffect.doubleSide": (o)=>{
                            if (o.isMesh) [].concat(o.material).forEach({
                                "useVRGameLoop.useEffect.doubleSide": (m)=>m.side = THREE.DoubleSide
                            }["useVRGameLoop.useEffect.doubleSide"]);
                        }
                    }["useVRGameLoop.useEffect.doubleSide"]);
                }
            }["useVRGameLoop.useEffect.doubleSide"];
            let chairsPrepared = false;
            const prepareChairs = {
                "useVRGameLoop.useEffect.prepareChairs": ()=>{
                    const els = [
                        chairref1,
                        chairref2,
                        chairref3
                    ].map({
                        "useVRGameLoop.useEffect.prepareChairs.els": (r)=>r?.current
                    }["useVRGameLoop.useEffect.prepareChairs.els"]);
                    if (els.some({
                        "useVRGameLoop.useEffect.prepareChairs": (el)=>!el?.getObject3D('mesh')
                    }["useVRGameLoop.useEffect.prepareChairs"])) return;
                    chairsPrepared = true;
                    els.forEach({
                        "useVRGameLoop.useEffect.prepareChairs": (el)=>{
                            el.object3D.updateMatrixWorld(true);
                            const mesh = el.getObject3D('mesh');
                            doubleSide(mesh);
                            physics.addStatic(mesh);
                        }
                    }["useVRGameLoop.useEffect.prepareChairs"]);
                }
            }["useVRGameLoop.useEffect.prepareChairs"];
            let bedPrepared = false;
            const prepareBed = {
                "useVRGameLoop.useEffect.prepareBed": ()=>{
                    const el = bedref?.current;
                    const mesh = el?.getObject3D('mesh');
                    if (!mesh) return;
                    bedPrepared = true;
                    el.object3D.updateMatrixWorld(true);
                    doubleSide(mesh);
                    physics.addStatic(mesh);
                }
            }["useVRGameLoop.useEffect.prepareBed"];
            let doorPrepared = false;
            const prepareDoor = {
                "useVRGameLoop.useEffect.prepareDoor": ()=>{
                    const el = celldoorref?.current;
                    const mesh = el?.getObject3D('mesh');
                    if (!mesh) return;
                    doorPrepared = true;
                    el.object3D.updateMatrixWorld(true);
                    doubleSide(mesh);
                    physics.addStatic(mesh); // collides only while the cell door entity is visible (closed)
                }
            }["useVRGameLoop.useEffect.prepareDoor"];
            const prepareSpawnedDoor = {
                "useVRGameLoop.useEffect.prepareSpawnedDoor": (d)=>{
                    d.el.object3D.updateMatrixWorld(true);
                    doubleSide(d.mesh);
                    d.phys = physics.addStatic(d.mesh);
                }
            }["useVRGameLoop.useEffect.prepareSpawnedDoor"];
            let marblePrepared = false;
            let marblePhys = null;
            const HAMMER = '/assets/tools/hammer.png';
            const ROCK_HIT = 2; // progress per [E] press (hold E = key repeat). The rock has progress only, no alert
            const rockHovered = {
                "useVRGameLoop.useEffect.rockHovered": ()=>!!brokenmarbleref?.current?.object3D.visible && IsHovered(brokenmarbleref, PICKUPDIST)
            }["useVRGameLoop.useEffect.rockHovered"];
            const prepareMarble = {
                "useVRGameLoop.useEffect.prepareMarble": ()=>{
                    const el = brokenmarbleref?.current;
                    const mesh = el?.getObject3D('mesh');
                    if (!mesh) return;
                    marblePrepared = true;
                    el.object3D.updateMatrixWorld(true);
                    marblePhys = physics.addBox(el.object3D, new THREE.Box3().setFromObject(mesh));
                }
            }["useVRGameLoop.useEffect.prepareMarble"];
            const JUMP = 24; // see GRAVITY
            let JumpEffects = false;
            /*-------------------window escape cutscene------------------*/ let cine = null;
            let won = false;
            let ladderTimer = 0;
            let ladderIndex = 6;
            const CINE_HANG = 1;
            const CINE_SPEED = 1.6;
            const smooth = {
                "useVRGameLoop.useEffect.smooth": (t)=>t * t * (3 - 2 * t)
            }["useVRGameLoop.useEffect.smooth"];
            const lerpAngle = {
                "useVRGameLoop.useEffect.lerpAngle": (a, b, t)=>a + (((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * t
            }["useVRGameLoop.useEffect.lerpAngle"];
            const startCine = {
                "useVRGameLoop.useEffect.startCine": ()=>{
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
                    const B = new THREE.Vector3(bar.x, topY, bar.z);
                    const C = new THREE.Vector3(c.x, topY, c.z);
                    const D = new THREE.Vector3(c.x, groundY, c.z);
                    cine = {
                        t: 0,
                        A,
                        B,
                        C,
                        D,
                        T1: 1,
                        T2: 0.5,
                        T3: Math.max((topY - groundY) / CINE_SPEED, 0.5),
                        yaw0: yaw,
                        yawT: Math.atan2(-(C.x - A.x), -(C.z - A.z)),
                        pitch0: pitch
                    };
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(chooseref, 'idle', 0.0001);
                }
            }["useVRGameLoop.useEffect.startCine"];
            /*-------------------rock tunnel cutscene------------------*/ const ROCK_CINE = {
                start: {
                    x: 64.32,
                    y: 0,
                    z: -35.2
                },
                dx: 11,
                down: 3.1,
                up: 1.2,
                turnAt: 0.5,
                time: 5,
                camYaw: -90,
                end: {
                    x: 74.62,
                    y: 0,
                    z: -35.2,
                    yaw: -90
                }
            };
            const startRockCine = {
                "useVRGameLoop.useEffect.startRockCine": ()=>{
                    const c = ROCK_CINE;
                    walkref.current.object3D.position.set(c.start.x, c.start.y, c.start.z);
                    cine = {
                        rock: true,
                        t: 0
                    };
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(chooseref, 'idle', 0.0001);
                }
            }["useVRGameLoop.useEffect.startRockCine"];
            /*-------------------run configs------------------*/ let runEffect = false;
            const PICKUPDIST = 3;
            let alertLevel = 0;
            const ALERT_DECAY = 10;
            /*------------------pick up objects---------------*/ const ispicked = false;
            /*-------------hover states------------------*/ const HOVERDIST = 1;
            const NPC_HOVERDIST = 3;
            const MISSION_MIN_ENERGY = 70;
            const finalOpen = {
                "useVRGameLoop.useEffect.finalOpen": ()=>(refs.energyref?.current ?? 100) >= MISSION_MIN_ENERGY && !!refs.morning4DoneRef?.current
            }["useVRGameLoop.useEffect.finalOpen"];
            const missionBlocked = {
                "useVRGameLoop.useEffect.missionBlocked": ()=>phase === 'day' && (refs.energyref?.current ?? 100) < MISSION_MIN_ENERGY && npcs.some({
                        "useVRGameLoop.useEffect.missionBlocked": (n)=>(n.isMissionA || n.isMissionC || n.isMissionFinal || n.isKid || n.isGang) && IsHovered({
                                current: n.el
                            }, NPC_HOVERDIST)
                    }["useVRGameLoop.useEffect.missionBlocked"])
            }["useVRGameLoop.useEffect.missionBlocked"];
            let hoverTimer = 0;
            /*-------------input event handlers-------------*/ const npcHovered = {
                "useVRGameLoop.useEffect.npcHovered": (flag)=>npcs.some({
                        "useVRGameLoop.useEffect.npcHovered": (n)=>n[flag] && IsHovered({
                                current: n.el
                            }, NPC_HOVERDIST)
                    }["useVRGameLoop.useEffect.npcHovered"])
            }["useVRGameLoop.useEffect.npcHovered"];
            const talk = {
                "useVRGameLoop.useEffect.talk": (flag, step, { save = false, when = {
                    "useVRGameLoop.useEffect.talk": ()=>true
                }["useVRGameLoop.useEffect.talk"] } = {})=>({
                        "useVRGameLoop.useEffect.talk": ()=>{
                            if (phase !== 'day' || !when() || !npcHovered(flag)) return false;
                            setChatStep(step);
                            if (save) {
                                saveMissionCheckpoint(walkref.current?.object3D.position.clone() ?? DAY_SPAWN);
                                autosave();
                            }
                            return true;
                        }
                    })["useVRGameLoop.useEffect.talk"]
            }["useVRGameLoop.useEffect.talk"];
            const KEYS = {
                [SLEEP_KEY]: {
                    down: [
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (phase === 'night' && !(progress_firstbar.current >= 100 && progress_secondbar.current >= 100)) {
                                    startDay();
                                    return true;
                                }
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (phase === 'day' && (refs.energyref?.current ?? 100) <= 0) {
                                    startNight();
                                    return true;
                                }
                            }
                        }["useVRGameLoop.useEffect"]
                    ]
                },
                KeyE: {
                    down: [
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (phase === 'day' && !worked && props.some({
                                    "useVRGameLoop.useEffect": (p)=>p.isSaw && IsHovered({
                                            current: p.el
                                        }, HOVERDIST)
                                }["useVRGameLoop.useEffect"])) {
                                    if (typeof refs.openSawGame === 'function') refs.openSawGame();
                                    return true;
                                }
                            }
                        }["useVRGameLoop.useEffect"],
                        talk('isCellmate', 'morning'),
                        {
                            "useVRGameLoop.useEffect": ()=>!!missionBlocked()
                        }["useVRGameLoop.useEffect"],
                        talk('isMissionA', 'missionA', {
                            save: true,
                            when: {
                                "useVRGameLoop.useEffect": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$dayConversations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["talkOpen"])('missionA', days)
                            }["useVRGameLoop.useEffect"]
                        }),
                        talk('isMissionC', 'missionC', {
                            save: true,
                            when: {
                                "useVRGameLoop.useEffect": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$dayConversations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["talkOpen"])('missionC', days)
                            }["useVRGameLoop.useEffect"]
                        }),
                        talk('isMissionFinal', 'missionFinal', {
                            save: true,
                            when: {
                                "useVRGameLoop.useEffect": ()=>finalOpen() && (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$dayConversations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["talkOpen"])('missionFinal', days) && !itemsref.current.includes('/assets/tools/map.jpg')
                            }["useVRGameLoop.useEffect"]
                        }),
                        talk('isKid', 'kid', {
                            save: true,
                            when: {
                                "useVRGameLoop.useEffect": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$dayConversations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["talkOpen"])('kid', days)
                            }["useVRGameLoop.useEffect"]
                        }),
                        talk('isGang', 'gang', {
                            when: {
                                "useVRGameLoop.useEffect": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$dayConversations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["talkOpen"])('gang', days)
                            }["useVRGameLoop.useEffect"]
                        }),
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (!(npcs.some({
                                    "useVRGameLoop.useEffect": (n)=>n.isDealer && IsHovered({
                                            current: n.el
                                        }, NPC_HOVERDIST)
                                }["useVRGameLoop.useEffect"]) || IsHovered(npcsetref, NPC_HOVERDIST))) return;
                                if (phase === 'day' && !refs.morning4DoneRef?.current && (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$dayConversations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["talkOpen"])('morning4', days)) setChatStep('morning4');
                                else openList();
                                return true;
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (!nearStash() || stashBlocked() || typeof refs.openStash !== 'function') return;
                                refs.openStash();
                                return true;
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (!itemsref.current.includes('/assets/tools/rasp.png')) PickUp(rasptool, '/assets/tools/rasp.png', PICKUPDIST);
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (!itemsref.current.includes('/assets/tools/cover.jpg')) PickUp(coverref, '/assets/tools/cover.jpg', PICKUPDIST);
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (IsHovered(solidbarref, HOVERDIST) && itemsref.current.includes('/assets/tools/rasp.png')) {
                                    setGauges(true);
                                    addProgress(1, progress_firstbar, solidbarref, brokensolidref, 'bar1');
                                    addAlert(2, progress_firstbar);
                                }
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (IsHovered(solidbarref1, HOVERDIST) && itemsref.current.includes('/assets/tools/rasp.png')) {
                                    setGauges(true);
                                    addProgress(1, progress_secondbar, solidbarref1, brokensolidref1, 'bar2');
                                    addAlert(2, progress_secondbar);
                                }
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (IsHovered(solidbarref2, HOVERDIST) && itemsref.current.includes('/assets/tools/cover.jpg')) {
                                    roperef.current.object3D.visible = true;
                                    if (progress_firstbar.current >= 100 && progress_secondbar.current >= 100 && !cine) startCine();
                                }
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                const pl = props.find({
                                    "useVRGameLoop.useEffect.pl": (p)=>p.spawn.src === 'plate' && p.el.object3D.visible
                                }["useVRGameLoop.useEffect.pl"]);
                                if (pl && IsHovered({
                                    current: pl.el
                                }, PICKUPDIST)) {
                                    pl.el.object3D.visible = false;
                                    plateTaken = true;
                                    addEnergy(20);
                                }
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                const h = props.find({
                                    "useVRGameLoop.useEffect.h": (p)=>p.spawn.src === 'hammer' && p.el.object3D.visible
                                }["useVRGameLoop.useEffect.h"]);
                                if (h) {
                                    PickUp({
                                        current: h.el
                                    }, '/assets/tools/hammer.png', PICKUPDIST);
                                    if (!h.el.object3D.visible) h.phys?.remove();
                                }
                            }
                        }["useVRGameLoop.useEffect"],
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (itemsref.current.includes(HAMMER) && rockHovered()) hitRock();
                            }
                        }["useVRGameLoop.useEffect"]
                    ]
                },
                ShiftLeft: {
                    down: [
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(chooseref, 'run', 0.0001);
                                SPEED = 18;
                                runEffect = true;
                            }
                        }["useVRGameLoop.useEffect"]
                    ],
                    up: [
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(chooseref, 'walk', 0.0001);
                                SPEED = 9;
                                runEffect = false;
                            }
                        }["useVRGameLoop.useEffect"]
                    ]
                },
                KeyG: {
                    down: [
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (inventoryref.current) inventoryref.current.style.display = 'grid';
                            }
                        }["useVRGameLoop.useEffect"]
                    ],
                    up: [
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (inventoryref.current) inventoryref.current.style.display = 'none';
                            }
                        }["useVRGameLoop.useEffect"]
                    ]
                },
                Space: {
                    down: [
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                if (playerPhysics.onGround) {
                                    playerPhysics.vy = JUMP;
                                    JumpEffects = true;
                                }
                            }
                        }["useVRGameLoop.useEffect"]
                    ]
                },
                Escape: {
                    down: [
                        {
                            "useVRGameLoop.useEffect": ()=>{
                                menuSounds[0].play();
                                setPause({
                                    "useVRGameLoop.useEffect": (p)=>!p
                                }["useVRGameLoop.useEffect"]);
                            }
                        }["useVRGameLoop.useEffect"]
                    ]
                }
            };
            const run = {
                "useVRGameLoop.useEffect.run": (code, type, e)=>{
                    for (const h of KEYS[code]?.[type] ?? [])if (h(e)) return;
                }
            }["useVRGameLoop.useEffect.run"];
            const down = {
                "useVRGameLoop.useEffect.down": (e)=>{
                    keys[e.code] = true;
                    if ((NPC1pressE.current || searchT > 0) && e.code !== 'Escape') return;
                    if (listOpen) {
                        if (!e.repeat && (e.code === 'KeyE' || e.code === 'Escape')) closeList();
                        return;
                    }
                    if (cine && e.code !== 'Escape') return;
                    if (NPC1pressE.current && e.code !== 'Escape') return;
                    run(e.code, 'down', e);
                }
            }["useVRGameLoop.useEffect.down"];
            const up = {
                "useVRGameLoop.useEffect.up": (e)=>{
                    keys[e.code] = false;
                    run(e.code, 'up', e);
                }
            }["useVRGameLoop.useEffect.up"];
            const onMouseMovenormal = {
                "useVRGameLoop.useEffect.onMouseMovenormal": (e)=>{
                    if (!document.pointerLockElement || cine || NPC1pressE.current || searchT > 0) return;
                    yaw -= e.movementX * SENS;
                    yaw = ((yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
                    pitch = Math.max(-1.55, Math.min(1.55, pitch - e.movementY * SENS));
                    if (walkref.current?.object3D) walkref.current.object3D.rotation.y = yaw;
                    if (camref.current?.object3D) camref.current.object3D.rotation.x = pitch;
                }
            }["useVRGameLoop.useEffect.onMouseMovenormal"];
            const onClick = {
                "useVRGameLoop.useEffect.onClick": ()=>{
                    if (listOpen) return;
                    const canvas = document.querySelector('a-scene canvas');
                    if (canvas && document.pointerLockElement !== canvas) {
                        canvas.requestPointerLock();
                        return;
                    }
                    const cam = getCam();
                    if (!cam) return;
                    raycaster.setFromCamera({
                        x: 0,
                        y: 0
                    }, cam);
                }
            }["useVRGameLoop.useEffect.onClick"];
            window.addEventListener('keydown', down);
            window.addEventListener('keyup', up);
            window.addEventListener('mousemove', onMouseMovenormal);
            window.addEventListener('click', onClick);
            /*-------------------save / load------------------*/ const slotLabel = {
                "useVRGameLoop.useEffect.slotLabel": ()=>{
                    const t = Math.max(0, Math.ceil(phaseT));
                    return `${phase === 'night' ? 'Night' : 'Day'} · ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} left`;
                }
            }["useVRGameLoop.useEffect.slotLabel"];
            const buildSave = {
                "useVRGameLoop.useEffect.buildSave": ()=>{
                    const p = walkref.current.object3D;
                    return {
                        player: {
                            x: p.position.x,
                            y: p.position.y,
                            z: p.position.z,
                            yaw,
                            pitch
                        },
                        timer: Math.ceil(phaseT),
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
                            seen: [
                                ...refs.seenTalksRef?.current ?? []
                            ]
                        },
                        bars: {
                            b1: progress_firstbar.current,
                            b2: progress_secondbar.current,
                            rock: progress_rock.current
                        },
                        energy: refs.energyref?.current ?? 100,
                        dealerSeated,
                        dealerStock: refs.dealerStock?.get?.() ?? null,
                        stash: refs.stash?.get?.() ?? []
                    };
                }
            }["useVRGameLoop.useEffect.buildSave"];
            const save = {
                "useVRGameLoop.useEffect.save": async (slot)=>{
                    try {
                        return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$saveStore$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["saveSlot"])(slot, slotLabel(), buildSave());
                    } catch  {
                        return false;
                    }
                }
            }["useVRGameLoop.useEffect.save"];
            const autosave = {
                "useVRGameLoop.useEffect.autosave": ()=>{
                    save('auto');
                }
            }["useVRGameLoop.useEffect.autosave"];
            const load = {
                "useVRGameLoop.useEffect.load": async (slot)=>{
                    try {
                        const s = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$saveStore$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loadSlot"])(slot);
                        if (!s) return false;
                        const p = walkref.current.object3D;
                        yaw = s.player.yaw;
                        pitch = s.player.pitch;
                        p.position.set(s.player.x, s.player.y, s.player.z);
                        p.rotation.y = yaw;
                        camref.current.object3D.rotation.x = pitch;
                        playerPhysics.vy = 0;
                        const items = s.items ?? [];
                        setItems(items);
                        phase = s.phase === 'night' ? 'night' : 'day';
                        const maxT = phase === 'day' ? DAY_TIME : NIGHT_TIME;
                        phaseT = typeof s.timer === 'number' ? Math.min(s.timer, maxT) : maxT;
                        shownSec = Math.ceil(phaseT);
                        /* day number (older saves don't have it: guess it from the story flags) */ const sm = s.mission ?? {};
                        days = typeof sm.day === 'number' ? sm.day : sm.morning4Done ? 4 : sm.night2Done ? 2 : sm.morningDone ? 1 : 0;
                        if (refs.dayRef) refs.dayRef.current = days;
                        if (refs.seenTalksRef) refs.seenTalksRef.current = new Set(sm.seen ?? []);
                        setPhase(phase);
                        setinterialtimer(shownSec);
                        setDoor(phase === 'day');
                        setSleepers(phase === 'night');
                        dealerSeated = s.dealerSeated ?? true;
                        restoreDealer();
                        setNpcVisibility();
                        /* missions / story flags (older saves don't have them) */ const m = s.mission;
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
                            setActiveMission(m.key ?? null);
                        }
                        if (typeof s.energy === 'number') {
                            refs.energyref.current = s.energy;
                            refs.setEnergy?.(s.energy);
                        }
                        if (s.dealerStock) refs.dealerStock?.set?.(s.dealerStock);
                        refs.stash?.set?.(Array.isArray(s.stash) ? s.stash : []);
                        /* bars + rock + pickups, rebuilt from the saved progress / inventory */ if (s.bars) {
                            progress_firstbar.current = s.bars.b1 ?? 0;
                            progress_secondbar.current = s.bars.b2 ?? 0;
                            progress_rock.current = s.bars.rock ?? 0;
                            const b1 = progress_firstbar.current >= 100;
                            const b2 = progress_secondbar.current >= 100;
                            if (solidbarref?.current) solidbarref.current.object3D.visible = !b1;
                            if (brokensolidref?.current) brokensolidref.current.object3D.visible = b1;
                            if (solidbarref1?.current) solidbarref1.current.object3D.visible = !b2;
                            if (brokensolidref1?.current) brokensolidref1.current.object3D.visible = b2;
                            if (roperef?.current) roperef.current.object3D.visible = b2;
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
                        if (rasptool?.current) rasptool.current.object3D.visible = !items.includes('/assets/tools/rasp.png');
                        if (coverref?.current) coverref.current.object3D.visible = !items.includes('/assets/tools/cover.jpg');
                        const hammerProp = props.find({
                            "useVRGameLoop.useEffect.load.hammerProp": (q)=>q.spawn.src === 'hammer'
                        }["useVRGameLoop.useEffect.load.hammerProp"]);
                        if (hammerProp) {
                            if (items.includes(HAMMER)) {
                                if (hammerProp.el.object3D.visible) {
                                    hammerProp.el.object3D.visible = false;
                                    hammerProp.phys?.remove();
                                }
                            } else if (!hammerProp.el.object3D.visible) {
                                hammerProp.el.object3D.visible = true;
                                hammerProp.el.object3D.updateMatrixWorld(true);
                                hammerProp.phys = physics.addStatic(hammerProp.mesh);
                            }
                        }
                        return true;
                    } catch  {
                        return false;
                    }
                }
            }["useVRGameLoop.useEffect.load"];
            saveRef.current = {
                save,
                load,
                closeList
            };
            let pendingLoad = new URLSearchParams(window.location.search).get('continue') === '1';
            let raf;
            let last = 0;
            const prepareLand = {
                "useVRGameLoop.useEffect.prepareLand": (land)=>{
                    land.updateMatrixWorld(true);
                    doubleSide(land);
                    physics.addStatic(land);
                    // the map never moves: stop three.js from recomputing every node's matrix each frame
                    land.traverse({
                        "useVRGameLoop.useEffect.prepareLand": (o)=>{
                            o.matrixAutoUpdate = false;
                            o.matrixWorldAutoUpdate = false;
                        }
                    }["useVRGameLoop.useEffect.prepareLand"]);
                }
            }["useVRGameLoop.useEffect.prepareLand"];
            const PickUp = {
                "useVRGameLoop.useEffect.PickUp": (ref, url, dist = PICKUPDIST)=>{
                    const el = ref.current;
                    const mesh = el?.getObject3D('mesh');
                    const cam = getCam();
                    if (!mesh || !cam || !el.object3D.visible || pauseRef.current) return;
                    raycaster.setFromCamera({
                        x: 0,
                        y: 0
                    }, cam);
                    const box = new THREE.Box3().setFromObject(mesh).expandByScalar(0.05);
                    const point = raycaster.ray.intersectBox(box, new THREE.Vector3());
                    if (!point || point.distanceTo(raycaster.ray.origin) > dist) return;
                    el.object3D.visible = false;
                    setItems({
                        "useVRGameLoop.useEffect.PickUp": (s)=>[
                                ...s ?? [],
                                url
                            ]
                    }["useVRGameLoop.useEffect.PickUp"]);
                }
            }["useVRGameLoop.useEffect.PickUp"];
            const IsPickable = {
                "useVRGameLoop.useEffect.IsPickable": (ref, dist = PICKUPDIST)=>{
                    const el = ref?.current;
                    const mesh = el?.getObject3D('mesh');
                    const cam = getCam();
                    if (!mesh || !cam || !el.object3D.visible || pauseRef.current) return false;
                    raycaster.setFromCamera({
                        x: 0,
                        y: 0
                    }, cam);
                    const box = new THREE.Box3().setFromObject(mesh).expandByScalar(0.05);
                    const point = raycaster.ray.intersectBox(box, new THREE.Vector3());
                    return !!point && point.distanceTo(raycaster.ray.origin) <= dist;
                }
            }["useVRGameLoop.useEffect.IsPickable"];
            const IsHovered = {
                "useVRGameLoop.useEffect.IsHovered": (ref, dist = HOVERDIST)=>{
                    const el = ref.current;
                    const mesh = el?.getObject3D('mesh');
                    const cam = getCam();
                    if (!mesh || !cam || !el.object3D.visible || pauseRef.current) return false;
                    raycaster.setFromCamera({
                        x: 0,
                        y: 0
                    }, cam);
                    const hit = raycaster.intersectObject(mesh, true)[0];
                    return !!hit && hit.distance <= dist;
                }
            }["useVRGameLoop.useEffect.IsHovered"];
            const drawGauges = {
                "useVRGameLoop.useEffect.drawGauges": (progressref)=>{
                    if (progressref && progressfillref.current) progressfillref.current.style.height = progressref.current + '%';
                    if (alertfillref.current) alertfillref.current.style.height = alertLevel + '%';
                }
            }["useVRGameLoop.useEffect.drawGauges"];
            const setGauges = {
                "useVRGameLoop.useEffect.setGauges": (v, withAlert = true)=>{
                    [
                        [
                            progressfillref,
                            true
                        ],
                        [
                            alertfillref,
                            withAlert
                        ]
                    ].forEach({
                        "useVRGameLoop.useEffect.setGauges": ([r, on])=>{
                            const root = r.current?.parentElement?.parentElement;
                            if (root) root.style.visibility = v && on ? 'visible' : 'hidden';
                        }
                    }["useVRGameLoop.useEffect.setGauges"]);
                }
            }["useVRGameLoop.useEffect.setGauges"];
            /* rock: progress thermometer only (no alert). At 100% the rock disappears and the escape mission starts */ const hitRock = {
                "useVRGameLoop.useEffect.hitRock": ()=>{
                    if (hammerSound.paused) {
                        hammerSound.currentTime = 0;
                        hammerSound.play().catch({
                            "useVRGameLoop.useEffect.hitRock": ()=>{}
                        }["useVRGameLoop.useEffect.hitRock"]);
                    }
                    setGauges(true, false);
                    progress_rock.current = Math.min(100, progress_rock.current + ROCK_HIT);
                    drawGauges(progress_rock);
                    if (progress_rock.current < 100) return;
                    setGauges(false);
                    brokenmarbleref.current.object3D.visible = false;
                    marblePhys?.remove();
                    startRockCine();
                }
            }["useVRGameLoop.useEffect.hitRock"];
            const addProgress = {
                "useVRGameLoop.useEffect.addProgress": (v, progressref, refbar, refbrokenbar, barName)=>{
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
                }
            }["useVRGameLoop.useEffect.addProgress"];
            const addAlert = {
                "useVRGameLoop.useEffect.addAlert": (v, progressref)=>{
                    alertLevel = Math.min(100, Math.max(0, alertLevel + v));
                    drawGauges(progressref);
                    if (alertLevel >= 100) {
                        alertLevel = 0;
                        drawGauges(progressref);
                        setGauges(false);
                        try {
                            doorSounds[2]?.play();
                        } catch (e) {}
                        // Trigger police_action: show dialogue + apply penalty (undo last broken bar / mission)
                        if (typeof onPoliceAction === 'function') {
                            onPoliceAction({
                                progress_firstbar,
                                progress_secondbar,
                                resetBar1: {
                                    "useVRGameLoop.useEffect.addAlert": ()=>{
                                        // reset first bar visually
                                        progress_firstbar.current = 0;
                                        if (brokensolidref.current) brokensolidref.current.object3D.visible = false;
                                        if (solidbarref.current) solidbarref.current.object3D.visible = true;
                                        drawGauges(progress_firstbar);
                                    }
                                }["useVRGameLoop.useEffect.addAlert"],
                                resetBar2: {
                                    "useVRGameLoop.useEffect.addAlert": ()=>{
                                        // reset second bar visually
                                        progress_secondbar.current = 0;
                                        if (brokensolidref1.current) brokensolidref1.current.object3D.visible = false;
                                        if (solidbarref1.current) solidbarref1.current.object3D.visible = true;
                                        if (roperef.current) roperef.current.object3D.visible = false;
                                        drawGauges(progress_secondbar);
                                    }
                                }["useVRGameLoop.useEffect.addAlert"]
                            });
                        }
                        respawnPlayer(CELL_SPAWN);
                    }
                }
            }["useVRGameLoop.useEffect.addAlert"];
            const GROUND_PROBES = [
                [
                    0,
                    0
                ],
                [
                    0.2,
                    0
                ],
                [
                    -0.2,
                    0
                ],
                [
                    0,
                    0.2
                ],
                [
                    0,
                    -0.2
                ]
            ];
            const npcHit = {
                point: {
                    y: 0
                }
            }; // reused: GravityAndWithJump only reads hit.point.y
            const npcGround = {
                "useVRGameLoop.useEffect.npcGround": (npc, dt)=>{
                    const p = npc.el.object3D.position;
                    // one Rapier ray per probe, starting at the highest ledge the NPC can step on, so the first hit is the ground
                    let best = null;
                    for(let i = 0; i < GROUND_PROBES.length; i++){
                        const gy = physics.groundY(p.x + GROUND_PROBES[i][0], p.y + STEP_UP, p.z + GROUND_PROBES[i][1], GROUND_FAR);
                        if (gy !== null && (best === null || gy > best)) best = gy;
                    }
                    if (best !== null) npcHit.point.y = best;
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GravityAndWithJump"])(best !== null ? npcHit : null, npc.el, npc.physics, dt, GRAVITY, MAX_STEP);
                }
            }["useVRGameLoop.useEffect.npcGround"];
            const POLICE_DIST = 2.7; // within this distance (x and z) of a policeman -> the player stops + the police chat
            const POLICE_LAST = 4; // only the last 4 police in POLICE_SPAWNS count
            const POLICE_FIRST_BLOCKED = POLICE_SPAWNS.length - POLICE_LAST;
            let policeCool = 0;
            const lights = [];
            let lightsSpawned = false;
            const playerBox = new THREE.Box3();
            const light_props_spawn = [
                {
                    x: 63.93,
                    y: 20.55,
                    z: -61.05,
                    yaw: -180,
                    fx: {
                        x: 64.18,
                        y: -0.2,
                        z: -60.85
                    },
                    xMin: -90,
                    xMax: -5,
                    speed: 25,
                    zPerDeg: 1.3,
                    maxTravel: 1000,
                    zDir: 1,
                    respawn: {
                        x: 65.09,
                        y: 0.02,
                        z: 0.92
                    },
                    cooldown: 2
                },
                {
                    x: -64.12,
                    y: 20.55,
                    z: -61.05,
                    yaw: -90,
                    fx: {
                        x: -64.12,
                        y: -0.2,
                        z: -60.85
                    },
                    xMin: -90,
                    xMax: -5,
                    speed: 25,
                    zPerDeg: 1.41,
                    maxTravel: 1000,
                    axis: 'x',
                    zDir: 1,
                    respawn: {
                        x: 65.09,
                        y: 0.02,
                        z: 0.92
                    },
                    cooldown: 2
                },
                {
                    x: -64.67,
                    y: 20.55,
                    z: 55.9,
                    yaw: 360,
                    fx: {
                        x: -64.67,
                        y: -0.2,
                        z: 55.9
                    },
                    xMin: -90,
                    xMax: -5,
                    speed: 25,
                    zPerDeg: 1.41,
                    maxTravel: 1000,
                    zDir: -1,
                    respawn: {
                        x: 65.09,
                        y: 0.02,
                        z: 0.92
                    },
                    cooldown: 2
                },
                {
                    x: 63.73,
                    y: 20.55,
                    z: 55.6,
                    yaw: 90,
                    fx: {
                        x: 63.73,
                        y: -0.2,
                        z: 55.6
                    },
                    xMin: -90,
                    xMax: -5,
                    speed: 25,
                    zPerDeg: 1.41,
                    maxTravel: 1000,
                    axis: 'x',
                    zDir: -1,
                    respawn: {
                        x: 65.09,
                        y: 0.02,
                        z: 0.92
                    },
                    cooldown: 2
                },
                {
                    x: 63.73,
                    y: 20.55,
                    z: 55.6,
                    yaw: 90,
                    fx: {
                        x: 63.73,
                        y: -0.2,
                        z: 55.6
                    },
                    xMin: -90,
                    xMax: -5,
                    speed: 25,
                    zPerDeg: 1.41,
                    maxTravel: 1000,
                    axis: 'x',
                    zDir: -1,
                    respawn: {
                        x: 65.09,
                        y: 0.02,
                        z: 0.92
                    },
                    cooldown: 2
                },
                {
                    x: 15.48,
                    y: 16.8,
                    z: 12.45,
                    yaw: -132.2,
                    fx: {
                        x: -4.22,
                        y: 0,
                        z: -4.14
                    },
                    fxEnd: {
                        x: 12.34,
                        y: 0,
                        z: 10.86
                    },
                    xMin: -90,
                    xMax: -5,
                    speed: 25,
                    respawn: {
                        x: 65.09,
                        y: 0.02,
                        z: 0.92
                    },
                    cooldown: 2
                },
                {
                    x: 1.38,
                    y: 16.8,
                    z: 13.85,
                    yaw: 90,
                    fx: {
                        x: 14.09,
                        y: 0,
                        z: 8.59
                    },
                    fxEnd: {
                        x: 27.07,
                        y: 0,
                        z: -7.37
                    },
                    xMin: 0,
                    xMax: 180,
                    reverse: true,
                    swing: 'y',
                    speed: 25,
                    respawn: {
                        x: 65.09,
                        y: 0.02,
                        z: 0.92
                    },
                    cooldown: 2
                }
            ];
            const step = {
                "useVRGameLoop.useEffect.step": (now)=>{
                    const dt = last !== 0 ? Math.min((now - last) / 1000, 0.1) : 0;
                    last = now;
                    if (pauseRef.current) return;
                    if (!walkref.current?.object3D) return;
                    if (!physics) return; // Rapier is still loading
                    /* WIN: during the escape mission, reaching the escape point (MISSION_LOCATIONS.escape in missionLocations.js) ends the game */ if (!won && !cine && refs.activeMissionKeyRef?.current === 'escape') {
                        const goal = __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$missionLocations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MISSION_LOCATIONS"].escape?.steps?.[0];
                        const pw = walkref.current.object3D.position;
                        if (Number.isFinite(goal?.x) && Number.isFinite(goal?.z) && Math.hypot(goal.x - pw.x, goal.z - pw.z) < __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$missionLocations$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["STEP_RADIUS"]) {
                            won = true;
                            refs.winGame?.();
                        }
                    }
                    // animate only NPCs that are shown AND close: hidden / far ones keep their last pose
                    const pp0 = walkref.current.object3D.position;
                    for(let i = 0; i < npcs.length; i++){
                        const n = npcs[i];
                        if (!n.el.object3D.visible) continue;
                        const q = n.el.object3D.position;
                        if ((q.x - pp0.x) ** 2 + (q.z - pp0.z) ** 2 > MIXER_FAR * MIXER_FAR) continue;
                        n.mixer.update(dt);
                    }
                    for(let i = 0; i < policeNpcs.length; i++)policeNpcs[i].mixer.update(dt);
                    for(let i = 0; i < lights.length; i++)(0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateLight"])(THREE, lights[i], dt);
                    if (cine) {
                        if (cine.rock) {
                            const c = ROCK_CINE;
                            const p = walkref.current.object3D.position;
                            cine.t += dt;
                            const k = Math.min(cine.t / c.time, 1);
                            const a = Math.min(Math.max(c.turnAt, 0.01), 0.99);
                            p.x = c.start.x + c.dx * smooth(k);
                            p.y = k < a ? c.start.y - c.down * smooth(k / a) : c.start.y - c.down + c.up * smooth((k - a) / (1 - a));
                            p.z = c.start.z;
                            yaw = c.camYaw * Math.PI / 180;
                            pitch = 0;
                            if (k >= 1) {
                                p.set(c.end.x, c.end.y, c.end.z);
                                yaw = c.end.yaw * Math.PI / 180;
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
                            playerPhysics.vy = 0;
                            JumpEffects = false;
                            setActiveMission(progress_rock.current >= 100 ? 'escape' : 'breakRock');
                            saveMissionCheckpoint(p.clone());
                        }
                        walkref.current.object3D.rotation.y = yaw;
                        camref.current.object3D.rotation.x = pitch;
                        return;
                    }
                    const barsDone = progress_firstbar.current >= 100 && progress_secondbar.current >= 100;
                    if (!barsDone) {
                        if (!NPC1pressE.current) phaseT -= dt;
                        const sec = Math.max(Math.ceil(phaseT), 0);
                        if (sec !== shownSec) {
                            shownSec = sec;
                            setinterialtimer(sec);
                        }
                        if (phaseT <= 0) {
                            if (phase === 'day') startNight();
                            else startDay();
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
                            if (props.some({
                                "useVRGameLoop.useEffect.step": (p)=>p.spawn.src === 'hammer' && IsPickable({
                                        current: p.el
                                    }, PICKUPDIST)
                            }["useVRGameLoop.useEffect.step"])) {
                                prompt = '[E] Take Hammer';
                            } else if (!itemsref.current.includes("/assets/tools/cover.jpg") && IsPickable(coverref, PICKUPDIST)) {
                                prompt = '[E] Take Bed Sheet';
                            } else if (phase === 'day' && !worked && props.some({
                                "useVRGameLoop.useEffect.step": (p)=>p.isSaw && IsHovered({
                                        current: p.el
                                    }, HOVERDIST)
                            }["useVRGameLoop.useEffect.step"])) {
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
                            } else if (phase === 'day' && npcs.some({
                                "useVRGameLoop.useEffect.step": (n)=>n.isCellmate && IsHovered({
                                        current: n.el
                                    }, NPC_HOVERDIST)
                            }["useVRGameLoop.useEffect.step"])) {
                                prompt = '[E] Talk to Cellmate';
                            } else if (phase === 'day' && npcs.some({
                                "useVRGameLoop.useEffect.step": (n)=>n.isMissionA && IsHovered({
                                        current: n.el
                                    }, NPC_HOVERDIST)
                            }["useVRGameLoop.useEffect.step"])) {
                                prompt = '[E] Confront Inmate';
                            } else if (phase === 'day' && npcs.some({
                                "useVRGameLoop.useEffect.step": (n)=>n.isMissionC && IsHovered({
                                        current: n.el
                                    }, NPC_HOVERDIST)
                            }["useVRGameLoop.useEffect.step"])) {
                                prompt = '[E] Talk to Inmate (Wood Deal)';
                            } else if (phase === 'day' && refs.missionRef.current === 'won' && npcs.some({
                                "useVRGameLoop.useEffect.step": (n)=>n.isKid && IsHovered({
                                        current: n.el
                                    }, NPC_HOVERDIST)
                            }["useVRGameLoop.useEffect.step"])) {
                                prompt = '[E] Talk to Inmate';
                            } else if (phase === 'day' && refs.missionRef.current === 'won' && refs.kidDealRef.current === 'accepted' && ![
                                'won',
                                'failed'
                            ].includes(refs.missionBRef.current) && npcs.some({
                                "useVRGameLoop.useEffect.step": (n)=>n.isGang && IsHovered({
                                        current: n.el
                                    }, NPC_HOVERDIST)
                            }["useVRGameLoop.useEffect.step"])) {
                                prompt = '[E] Confront Gang';
                            } else if (npcs.some({
                                "useVRGameLoop.useEffect.step": (n)=>n.isDealer && IsHovered({
                                        current: n.el
                                    }, NPC_HOVERDIST)
                            }["useVRGameLoop.useEffect.step"]) || IsHovered(npcsetref, NPC_HOVERDIST)) {
                                prompt = '[E] Trade with Dealer';
                            } else if (phase === 'night') {
                                prompt = '[Z] Sleep';
                            } else if (phase === 'day' && finalOpen() && !itemsref.current.includes('/assets/tools/map.jpg') && npcs.some({
                                "useVRGameLoop.useEffect.step": (n)=>n.isMissionFinal && IsHovered({
                                        current: n.el
                                    }, NPC_HOVERDIST)
                            }["useVRGameLoop.useEffect.step"])) {
                                prompt = '[E] Talk to the Cook';
                            }
                            if (props.some({
                                "useVRGameLoop.useEffect.step": (p)=>p.spawn.src === 'plate' && p.el.object3D.visible && IsHovered({
                                        current: p.el
                                    }, PICKUPDIST)
                            }["useVRGameLoop.useEffect.step"])) prompt = '[E] Take Plate';
                            if (nearStash() && (!prompt || prompt === '[Z] Sleep')) prompt = prompt ? '[E] Stash  ·  [Z] Sleep' : '[E] Open Stash (Under Bed)';
                            if (missionBlocked()) prompt = 'Need 70 energy to start a mission';
                            setInteractPrompt(searchT > 0 ? 'SEARCH' : prompt);
                        }
                    }
                    if (!clipsReady && animationRetry < 300) {
                        animationRetry++;
                        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setupSubclips"])(chooseref)) {
                            currentClip = '';
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(chooseref, 'idle', 0.0001);
                            clipsReady = true;
                        }
                    }
                    if (!policeReady && (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setupSubclips"])(npcpoliceref, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["POLICE_RANGES"])) {
                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(npcpoliceref, 'idle', 0.0001, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["POLICE_RANGES"]);
                        policeReady = true;
                    }
                    if (policeReady && !policeSpawned && idlepoliceref?.current?.getObject3D('mesh')) {
                        const scn = document.querySelector('a-scene');
                        if (scn) {
                            policeSpawned = true;
                            POLICE_SPAWNS.forEach({
                                "useVRGameLoop.useEffect.step": (s, i)=>{
                                    const npc = s.patrol ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnNpc"])(THREE, npcpoliceref, scn, s, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["POLICE_RANGES"]) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnNpc"])(THREE, idlepoliceref, scn, s, false);
                                    if (npc) {
                                        npc.nightOnly = true;
                                        npc.policeIdx = i;
                                        npcs.push(npc);
                                    }
                                    if (npc) setTimeout({
                                        "useVRGameLoop.useEffect.step": ()=>{
                                            npc.el.object3D.updateMatrixWorld(true);
                                            const b = new THREE.Box3().setFromObject(npc.mesh);
                                            console.log('[police] pos', npc.el.object3D.position.toArray(), 'min', b.min.toArray(), 'max', b.max.toArray());
                                        }
                                    }["useVRGameLoop.useEffect.step"], 2000);
                                }
                            }["useVRGameLoop.useEffect.step"]);
                            SEARCH_SPAWNS.forEach({
                                "useVRGameLoop.useEffect.step": (s)=>{
                                    const npc = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnNpc"])(THREE, idlepoliceref, scn, s, false);
                                    if (npc) {
                                        npc.isSearcher = true;
                                        npcs.push(npc);
                                    }
                                }
                            }["useVRGameLoop.useEffect.step"]);
                        }
                    }
                    if (clipsReady && !npcsSpawned && idlesetref?.current?.getObject3D('mesh') && idleprisonerref?.current?.getObject3D('mesh')) {
                        const scn = document.querySelector('a-scene');
                        if (scn) {
                            npcsSpawned = true;
                            NPC_SPAWNS.forEach({
                                "useVRGameLoop.useEffect.step": (s)=>{
                                    const isSit = s.clip === 'sit';
                                    const useIdle = !isSit && !s.patrol;
                                    const npc = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnNpc"])(THREE, isSit ? idlesetref : useIdle ? idleprisonerref : chooseref, scn, s, isSit || useIdle ? false : undefined);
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
                                }
                            }["useVRGameLoop.useEffect.step"]);
                            restoreDealer();
                            setNpcVisibility();
                        }
                    }
                    if (!sleepSpawned) {
                        const scn = document.querySelector('a-scene');
                        if (scn && sleepref?.current?.getObject3D('mesh')) {
                            sleepSpawned = true;
                            SLEEP_SPAWNS.forEach({
                                "useVRGameLoop.useEffect.step": (s)=>{
                                    const n = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnSleep"])(THREE, sleepref, scn, s);
                                    if (n) sleepernpcs.push(n);
                                }
                            }["useVRGameLoop.useEffect.step"]);
                            setSleepers(phase === 'night');
                        }
                    }
                    if (!bodyFitted && (clipsReady || animationRetry >= 300)) {
                        bodyFitTimer += dt;
                        if (bodyFitTimer > 0.4) {
                            fitBody();
                            bodyFitted = true;
                            chooseref.current?.setAttribute('visible', true);
                        }
                    }
                    if (pendingLoad && camref.current?.object3D) {
                        pendingLoad = false;
                        const wanted = new URLSearchParams(window.location.search).get('slot');
                        (wanted ? Promise.resolve(wanted) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$saveStore$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["latestSlot"])()).then({
                            "useVRGameLoop.useEffect.step": (id)=>{
                                if (id) load(id);
                            }
                        }["useVRGameLoop.useEffect.step"]);
                    }
                    const land = landref.current?.getObject3D('mesh');
                    if (land && !landPrepared) {
                        landPrepared = true;
                        prepareLand(land);
                    }
                    if (!chairsPrepared) prepareChairs();
                    if (!bedPrepared) prepareBed();
                    if (!doorPrepared) prepareDoor();
                    if (!marblePrepared) prepareMarble();
                    if (!doorsSpawned) {
                        const scn = document.querySelector('a-scene');
                        if (scn && celldoorref?.current?.getObject3D('mesh') && buildingdoorref?.current?.getObject3D('mesh') && thickdoorref?.current?.getObject3D('mesh')) {
                            doorsSpawned = true;
                            DOOR_SPAWNS.forEach({
                                "useVRGameLoop.useEffect.step": (s)=>{
                                    const srcRef = s.src === 'building' ? buildingdoorref : s.src === 'thick' ? thickdoorref : celldoorref;
                                    const d = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnDoor"])(THREE, srcRef, scn, s);
                                    if (d) {
                                        d.spawn = s;
                                        const anims = srcRef.current.getObject3D('mesh').animations;
                                        d.clip = s.clip ? anims.find({
                                            "useVRGameLoop.useEffect.step": (c)=>c.name === s.clip
                                        }["useVRGameLoop.useEffect.step"]) || anims[0] : null;
                                        prepareSpawnedDoor(d);
                                        doors.push(d);
                                    }
                                }
                            }["useVRGameLoop.useEffect.step"]);
                            setDoor(phase === 'day');
                            moveDoors(phase === 'day');
                        }
                    }
                    if (!propsSpawned && [
                        tableref,
                        sawmachineref,
                        rackref,
                        kitref,
                        hammerref
                    ].every({
                        "useVRGameLoop.useEffect.step": (r)=>r?.current?.getObject3D('mesh')
                    }["useVRGameLoop.useEffect.step"])) {
                        const scn = document.querySelector('a-scene');
                        if (scn) {
                            propsSpawned = true;
                            const SRC = {
                                table: tableref,
                                saw: sawmachineref,
                                rack: rackref,
                                toolkit: kitref,
                                log: logref,
                                stove: stoveref,
                                tomato: tomatoref,
                                spaghetti: spaghettiref,
                                unknowncan: unknowncanref,
                                beans: beansref,
                                checken: checkencanref,
                                hammer: hammerref,
                                halfmarble: halfmarbleref,
                                marble: marbleref,
                                plate: plateref
                            };
                            PROP_SPAWNS.forEach({
                                "useVRGameLoop.useEffect.step": (s)=>{
                                    const p = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnDoor"])(THREE, SRC[s.src] ?? tableref, scn, s);
                                    if (p) {
                                        prepareSpawnedDoor(p);
                                        if (s.src === 'saw') p.isSaw = true;
                                        if (s.src === 'plate') {
                                            p.el.object3D.visible = false;
                                            p.phys?.remove();
                                        }
                                        props.push(p);
                                    }
                                }
                            }["useVRGameLoop.useEffect.step"]);
                        }
                    }
                    if (!lightsSpawned && [
                        lightref,
                        lightEffectref
                    ].every({
                        "useVRGameLoop.useEffect.step": (r)=>r?.current?.getObject3D('mesh')
                    }["useVRGameLoop.useEffect.step"])) {
                        const scn = document.querySelector('a-scene');
                        if (scn) {
                            lightsSpawned = true;
                            light_props_spawn.forEach({
                                "useVRGameLoop.useEffect.step": (s)=>{
                                    const l = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["spawnLight"])(THREE, lightref, lightEffectref, scn, s);
                                    if (l) {
                                        l.el.object3D.visible = l.fxEl.object3D.visible = phase === 'night';
                                        lights.push(l);
                                    }
                                }
                            }["useVRGameLoop.useEffect.step"]);
                        }
                    }
                    // doors / props shown or hidden since last frame -> colliders on / off (once per frame)
                    for(let i = 0; i < npcs.length; i++)if (npcs[i].isMissionFinal) npcs[i].el.object3D.visible = phase === 'day';
                    physics.update();
                    if (land) {
                        // gravity + jump + ground snap + head bump in one Rapier character-controller call
                        physics.fall(walkref.current.object3D.position, playerPhysics, dt, GRAVITY);
                        if (JumpEffects && playerPhysics.onGround) {
                            JumpEffects = false;
                            footstepSounds[2].play();
                        }
                    }
                    if (land) {
                        for(let i = 0; i < npcs.length; i++){
                            const n = npcs[i];
                            if (!n.el.object3D.visible) continue;
                            if (n.patrolCfg && (phase === 'night' || !n.nightOnly)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["npcPatrol"])(n, dt, n.patrolCfg);
                            else if (!n.physics.onGround) npcGround(n, dt); // a standing NPC never moves: ground it once, then no more rays
                        }
                        for(let i = 0; i < policeNpcs.length; i++)npcGround(policeNpcs[i], dt);
                        if (phase === 'night') for(let i = 0; i < sleepernpcs.length; i++)sleepernpcs[i].mixer.update(dt);
                        for(let i = 0; i < doors.length; i++)doors[i].mixer?.update(dt);
                    }
                    const X = NPC1pressE.current || searchT > 0 ? 0 : (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
                    const Z = NPC1pressE.current || searchT > 0 ? 0 : (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
                    if (playerPhysics.onGround && !JumpEffects) {
                        if (!X && !Z) {
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(chooseref, 'idle', 0.0001);
                            stepTimer = STEP_INTERVAL;
                        } else {
                            if (runEffect) {
                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(chooseref, 'run', 0.0001);
                            } else {
                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setAnimation"])(chooseref, 'walk', 0.0001);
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
                        const len = Math.sqrt(X ** 2 + Z ** 2);
                        const sin = Math.sin(yaw);
                        const cos = Math.cos(yaw);
                        const dx = (X * cos + Z * sin) / len;
                        const dz = (-X * sin + Z * cos) / len;
                        const p = walkref.current.object3D.position;
                        const mx = dx * SPEED * dt;
                        const mz = dz * SPEED * dt;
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
                            const caught = Object.keys(SEARCH_CHANCE).some({
                                "useVRGameLoop.useEffect.step.caught": (u)=>itemsref.current.includes(u) && Math.random() < SEARCH_CHANCE[u]
                            }["useVRGameLoop.useEffect.step.caught"]);
                            if (caught && PRISON_SPAWN) {
                                respawnPlayer(PRISON_SPAWN);
                                DOOR_SPAWNS[0].yaw = -40;
                                rebuildCellDoor();
                            } else {
                                searchedOk = true;
                                setPlate(true);
                            }
                        }
                    } else {
                        searchCool -= dt;
                        if (!NPC1pressE.current) {
                            const pp = walkref.current.object3D.position;
                            for(let i = 0; i < npcs.length; i++){
                                const n = npcs[i];
                                if (!n.isSearcher) continue;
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
                                    if (policeCool <= 0) {
                                        policeCool = 3;
                                        setChatStep(leftWorkshop ? 'police_after_leave' : 'police_workshop');
                                    }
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
                        for(let i = 0; i < npcs.length; i++){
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
                            if (policeCool <= 0) {
                                policeCool = 3;
                                setChatStep('police');
                            }
                        }
                    }
                    const lp = walkref.current.object3D.position;
                    playerBox.min.set(lp.x - WALL_RADIUS, lp.y, lp.z - WALL_RADIUS);
                    playerBox.max.set(lp.x + WALL_RADIUS, lp.y + CAM_H, lp.z + WALL_RADIUS);
                    for(let i = 0; i < lights.length; i++){
                        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$utils$2f$vrPhysics$2f$page$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["lightHitsPlayer"])(THREE, lights[i], playerBox, dt)) {
                            /* player caught by spotlight → reset current mission */ resetMission();
                            playerPhysics.nx = lp.x;
                            playerPhysics.nz = lp.z;
                            break;
                        }
                    }
                    console.log(walkref.current.object3D.position.x + " " + walkref.current.object3D.position.y + " " + walkref.current.object3D.position.z);
                }
            }["useVRGameLoop.useEffect.step"];
            const perf = {
                frames: 0,
                sum: 0,
                max: 0,
                t: 0
            };
            const loop = {
                "useVRGameLoop.useEffect.loop": (now)=>{
                    raf = requestAnimationFrame(loop);
                    if ("TURBOPACK compile-time truthy", 1) {
                        step(now);
                        return;
                    }
                    //TURBOPACK unreachable
                    ;
                    const t0 = undefined;
                    const cost = undefined;
                }
            }["useVRGameLoop.useEffect.loop"];
            raf = requestAnimationFrame(loop);
            return ({
                "useVRGameLoop.useEffect": ()=>{
                    disposed = true;
                    cancelAnimationFrame(raf);
                    npcs.forEach({
                        "useVRGameLoop.useEffect": (n)=>n.dispose()
                    }["useVRGameLoop.useEffect"]);
                    policeNpcs.forEach({
                        "useVRGameLoop.useEffect": (n)=>n.dispose()
                    }["useVRGameLoop.useEffect"]);
                    sleepernpcs.forEach({
                        "useVRGameLoop.useEffect": (n)=>n.dispose()
                    }["useVRGameLoop.useEffect"]);
                    lights.forEach({
                        "useVRGameLoop.useEffect": (l)=>l.dispose()
                    }["useVRGameLoop.useEffect"]);
                    doors.forEach({
                        "useVRGameLoop.useEffect": (d)=>d.dispose()
                    }["useVRGameLoop.useEffect"]);
                    physics?.dispose();
                    window.removeEventListener('keydown', down);
                    window.removeEventListener('keyup', up);
                    window.removeEventListener('mousemove', onMouseMovenormal);
                    window.removeEventListener('click', onClick);
                }
            })["useVRGameLoop.useEffect"];
        }
    }["useVRGameLoop.useEffect"], []);
}
_s(useVRGameLoop, "Yvl0QQAt6DKf89n3fJiD50Hqojc=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/utils/dayConversations.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/* ---------- conversations per day (day1 -> day5) ----------
   night     = الليل اللي قبل صباح هاد اليوم (اللعبة بتبدأ بليل، فـ night1 قبل day1)
   day_talks = حوارات مرحلة النهار
   القيم = مفاتيح من DIALOGUES (public/data/dialogues.json)

   هاد الترتيب هو اللي بيشغّل اللعبة:
   - الليل: لما يبدأ ليل رقم N بتشتغل حوارات DAY_CONVERSATIONS[N].night (من night2 وطالع).
   - النهار: كل NPC بيفتح حواره من اليوم المكتوب فيه day_talks (شوف TALK_KEY تحت).
     مثلاً لو نقلت 'mission C' ليوم 3 بيصير الـ NPC تبعه ما بيحكي إلا من اليوم 3.
   ------------------------------------------------------------------ */ __turbopack_context__.s([
    "DAY_CONVERSATIONS",
    ()=>DAY_CONVERSATIONS,
    "MISSION_CONFIG",
    ()=>MISSION_CONFIG,
    "RANDOM_COVERSATIONS",
    ()=>RANDOM_COVERSATIONS,
    "TALK_KEY",
    ()=>TALK_KEY,
    "dayOfTalk",
    ()=>dayOfTalk,
    "nightKeys",
    ()=>nightKeys,
    "talkOpen",
    ()=>talkOpen
]);
const DAY_CONVERSATIONS = [
    {
        day: 1,
        night: [
            'intro',
            'night1'
        ],
        day_talks: [
            'morning1',
            'mission A'
        ]
    },
    {
        day: 2,
        night: [
            'night2'
        ],
        day_talks: [
            'morning2',
            'talk_to_kid',
            'mission C'
        ]
    },
    {
        day: 3,
        night: [
            'night3'
        ],
        day_talks: [
            'morning3',
            'mission B',
            'back_to_kid'
        ]
    },
    {
        day: 4,
        night: [
            'night4'
        ],
        day_talks: [
            'morning4',
            "final mission"
        ]
    },
    {
        day: 5,
        night: [
            'escape'
        ]
    }
];
const RANDOM_COVERSATIONS = [
    "finishDeal",
    "escape",
    "leavewithoutcheckfriend",
    "unknown C answers",
    "police",
    "police_action",
    "police_workshop",
    "police_after_leave"
];
const TALK_KEY = {
    morning: 'morning1',
    missionA: 'mission A',
    kid: 'morning2',
    missionC: 'mission C',
    cellmateDay3: 'morning3',
    gang: 'mission B',
    kidThanks: 'back_to_kid',
    morning4: 'morning4',
    missionFinal: 'final mission'
};
const dayOfTalk = (talkId)=>{
    const key = TALK_KEY[talkId];
    const row = DAY_CONVERSATIONS.find((d)=>(d.day_talks ?? []).includes(key));
    return row ? row.day : null;
};
const talkOpen = (talkId, day)=>{
    const d = dayOfTalk(talkId);
    return d === null || day >= d;
};
const nightKeys = (n)=>DAY_CONVERSATIONS.find((d)=>d.day === n)?.night ?? [];
const MISSION_CONFIG = {
    night1: {
        label: 'Night 1',
        text: ''
    },
    missionA: {
        label: 'Mission A',
        text: '',
        give: [
            {
                id: 'tobacco',
                qty: 2
            }
        ],
        next: 'missionC'
    },
    night2: {
        label: 'Night 2',
        text: ''
    },
    missionC: {
        label: 'Mission C',
        text: '',
        cost: [
            {
                id: 'wood',
                qty: 3
            }
        ],
        give: [
            {
                id: 'razor',
                qty: 3
            }
        ],
        next: 'Mission B'
    },
    night3: {
        label: 'Night 3',
        text: ''
    },
    missionB: {
        label: 'Mission B',
        text: '',
        give: [
            {
                oneOf: [
                    'razor',
                    'wood',
                    'tobacco'
                ],
                qty: 1
            }
        ],
        next: 'backToKid'
    },
    backToKid: {
        label: 'Back to Kid',
        text: '',
        next: 'missionFinal'
    },
    night4: {
        label: 'Night 4',
        text: ''
    },
    missionFinal: {
        label: 'Final Mission',
        text: '',
        cost: [
            {
                id: 'wood',
                qty: 3
            },
            {
                id: 'toothpaste',
                qty: 3
            },
            {
                id: 'tobacco',
                qty: 2
            }
        ],
        give: [
            {
                id: 'map',
                qty: 1
            }
        ],
        next: 'breakBars'
    },
    breakBars: {
        label: 'Window Bars',
        text: ''
    },
    breakRock: {
        label: 'Spotlight & Rock',
        text: ''
    },
    escape: {
        label: 'Escape',
        text: ''
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/utils/missionLocations.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/* Each mission has `steps` in order.
   A step with `need` is finished only when that flag (from useVRGameLoop -> refs.dayFlags) is true.
   A step without `need` is finished when the player gets within STEP_RADIUS metres of it.
   The last step stays until the mission itself changes. */ __turbopack_context__.s([
    "MAP_BOUNDS",
    ()=>MAP_BOUNDS,
    "MAP_IMAGE",
    ()=>MAP_IMAGE,
    "MISSION_LOCATIONS",
    ()=>MISSION_LOCATIONS,
    "STEP_RADIUS",
    ()=>STEP_RADIUS,
    "stepAt",
    ()=>stepAt,
    "stepOf",
    ()=>stepOf
]);
const MAP_BOUNDS = {
    minX: -40,
    maxX: 45,
    minZ: -45,
    maxZ: 10
};
const MAP_IMAGE = null;
const STEP_RADIUS = 3;
const WORK = {
    hint: '',
    x: 26.61,
    z: -12.11,
    need: 'worked'
}; // E on the saw
const PLATE = {
    hint: '',
    x: 36.26,
    z: -33.80,
    need: 'plateTaken'
}; // E on the plate
const CELLMATE = {
    hint: '',
    x: -12.72,
    z: -24.25,
    need: 'cellmate'
}; // E on the cellmate
const MISSION_LOCATIONS = {
    night1: {
        label: 'Night 1',
        steps: []
    },
    night2: {
        label: 'Night 2',
        steps: []
    },
    missionA: {
        label: 'Mission A',
        steps: [
            WORK,
            PLATE,
            CELLMATE,
            {
                hint: '',
                x: -28.65,
                z: -24.47
            }
        ]
    },
    missionC: {
        label: 'Mission C',
        steps: [
            WORK,
            PLATE,
            {
                hint: '',
                x: 16.08,
                z: -33.12
            }
        ]
    },
    talk_to_kid: {
        label: 'Talk to Kid',
        steps: [
            {
                hint: '',
                x: 18.67,
                z: -7.7
            }
        ]
    },
    missionB: {
        label: 'Mission B',
        steps: [
            WORK,
            PLATE,
            {
                hint: '',
                x: 8.32,
                z: -13.36
            }
        ]
    },
    back_to_kid: {
        label: 'Back to Kid',
        steps: [
            {
                hint: '',
                x: 18.67,
                z: -7.7
            }
        ]
    },
    missionFinal: {
        label: 'Final Mission',
        steps: [
            WORK,
            PLATE
        ]
    },
    breakBars: {
        label: 'Window Bars',
        steps: [
            {
                hint: '',
                x: null,
                y: null
            }
        ]
    },
    breakRock: {
        label: 'Spotlight & Rock',
        steps: [
            {
                hint: '',
                x: 7.64,
                z: 6.76
            },
            {
                hint: '',
                x: 10.63,
                z: 5.22
            },
            {
                hint: '',
                x: 17.57,
                z: -2.97
            },
            {
                hint: '',
                x: 25.65,
                z: -9.3
            },
            {
                hint: '',
                x: 35.31,
                z: -1.96
            },
            {
                hint: '',
                x: 41.17,
                z: -9.32
            },
            {
                hint: '',
                x: 30.52,
                z: -18.01
            },
            {
                hint: '',
                x: 30.16,
                z: -23.53
            },
            {
                hint: '',
                x: 45.92,
                z: -34.31
            },
            {
                hint: '',
                x: 63.89,
                z: -35.77
            }
        ]
    },
    escape: {
        label: 'Escape',
        steps: [
            {
                hint: '',
                x: 80,
                z: -35.2
            }
        ]
    }
};
const stepOf = {};
const stepAt = (key, x, z, flags)=>{
    const steps = MISSION_LOCATIONS[key]?.steps ?? [];
    const i = Math.min(stepOf[key] ?? 0, Math.max(steps.length - 1, 0));
    const loc = steps[i];
    const valid = Number.isFinite(loc?.x) && Number.isFinite(loc?.z);
    const done = loc?.need ? !!flags?.[loc.need] : Math.hypot(loc?.x - x, loc?.z - z) < STEP_RADIUS;
    valid && done && i < steps.length - 1 && (stepOf[key] = i + 1);
    return valid ? loc : null;
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/utils/saveStore.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Save slots. Desktop (Tauri): one JSON file per slot in <AppData>/com.hani.prisonbreakout/saves/.
// Browser (next dev): falls back to localStorage so the game still works there.
__turbopack_context__.s([
    "SAVE_VERSION",
    ()=>SAVE_VERSION,
    "SLOT_IDS",
    ()=>SLOT_IDS,
    "deleteSlot",
    ()=>deleteSlot,
    "latestSlot",
    ()=>latestSlot,
    "listSlots",
    ()=>listSlots,
    "loadSlot",
    ()=>loadSlot,
    "saveSlot",
    ()=>saveSlot
]);
const SLOT_IDS = [
    'auto',
    '1',
    '2',
    '3'
];
const SAVE_VERSION = 1;
const isTauri = ()=>("TURBOPACK compile-time value", "object") !== 'undefined' && '__TAURI_INTERNALS__' in window;
const lsKey = (id)=>`prisonbreak-save-${id}`;
const valid = (id)=>SLOT_IDS.includes(String(id));
const invoke = async (cmd, args)=>{
    const { invoke } = await __turbopack_context__.A("[project]/node_modules/@tauri-apps/api/core.js [app-client] (ecmascript, async loader)");
    return invoke(cmd, args);
};
// raw JSON string (or null) for one slot
const readRaw = async (id)=>{
    if (isTauri()) return invoke('load_slot', {
        id
    });
    try {
        return localStorage.getItem(lsKey(id));
    } catch  {
        return null;
    }
};
const parse = (raw)=>{
    if (!raw) return null;
    try {
        const f = JSON.parse(raw);
        return f && typeof f === 'object' && f.data ? f : null;
    } catch  {
        return null;
    }
};
const saveSlot = async (id, label, data)=>{
    id = String(id);
    if (!valid(id)) return false;
    const json = JSON.stringify({
        version: SAVE_VERSION,
        savedAt: Date.now(),
        label,
        data
    });
    try {
        if (isTauri()) await invoke('save_slot', {
            id,
            json
        });
        else localStorage.setItem(lsKey(id), json);
        return true;
    } catch  {
        return false;
    }
};
const loadSlot = async (id)=>{
    id = String(id);
    if (!valid(id)) return null;
    try {
        return parse(await readRaw(id))?.data ?? null;
    } catch  {
        return null;
    }
};
const deleteSlot = async (id)=>{
    id = String(id);
    if (!valid(id)) return false;
    try {
        if (isTauri()) await invoke('delete_slot', {
            id
        });
        else localStorage.removeItem(lsKey(id));
        return true;
    } catch  {
        return false;
    }
};
const listSlots = async ()=>Promise.all(SLOT_IDS.map(async (id)=>{
        let f = null;
        try {
            f = parse(await readRaw(id));
        } catch  {}
        return {
            id,
            empty: !f,
            label: f?.label ?? '',
            savedAt: f?.savedAt ?? 0
        };
    }));
const latestSlot = async ()=>{
    const slots = (await listSlots()).filter((s)=>!s.empty);
    if (!slots.length) return null;
    return slots.sort((a, b)=>b.savedAt - a.savedAt)[0].id;
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/utils/settings.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DEFAULT_SETTINGS",
    ()=>DEFAULT_SETTINGS,
    "loadSettings",
    ()=>loadSettings,
    "makeAudio",
    ()=>makeAudio,
    "saveSettings",
    ()=>saveSettings
]);
const DEFAULT_SETTINGS = {
    sens: 1,
    volume: 1,
    chatSkip: 'normal',
    aim: '#ffffff'
};
const KEY = 'prisonbreak-settings';
const loadSettings = ()=>{
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        return {
            ...DEFAULT_SETTINGS,
            ...JSON.parse(localStorage.getItem(KEY) || '{}')
        };
    } catch  {
        return {
            ...DEFAULT_SETTINGS
        };
    }
};
const saveSettings = (s)=>{
    try {
        localStorage.setItem(KEY, JSON.stringify(s));
    } catch  {}
};
const makeAudio = (src)=>{
    const a = new Audio(src);
    a.volume = Math.min(1, Math.max(0, Number(loadSettings().volume)));
    return a;
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/utils/vrPhysics/page.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GravityAndWithJump",
    ()=>GravityAndWithJump,
    "NpcMovement",
    ()=>NpcMovement,
    "POLICE_RANGES",
    ()=>POLICE_RANGES,
    "PRISONER_RANGES",
    ()=>PRISONER_RANGES,
    "hasLineOfSight",
    ()=>hasLineOfSight,
    "isPlayerInNpcFOV",
    ()=>isPlayerInNpcFOV,
    "lightHitsPlayer",
    ()=>lightHitsPlayer,
    "npcPatrol",
    ()=>npcPatrol,
    "segmentIntersectsBox",
    ()=>segmentIntersectsBox,
    "setAnimation",
    ()=>setAnimation,
    "setupSubclips",
    ()=>setupSubclips,
    "sleepnpcs",
    ()=>sleepnpcs,
    "spawnDoor",
    ()=>spawnDoor,
    "spawnLight",
    ()=>spawnLight,
    "spawnNpc",
    ()=>spawnNpc,
    "spawnSleep",
    ()=>spawnSleep,
    "updateLight",
    ()=>updateLight,
    "wallslimiter",
    ()=>wallslimiter
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$utils$2f$SkeletonUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/three/examples/jsm/utils/SkeletonUtils.js [app-client] (ecmascript)");
;
/*------------------------------------------------------------------
  Root-motion neutraliser  (fixes the body spinning / drifting when the
  clip changes idle <-> walk <-> run)

  - animated position / rotation on the NON-bone parents of the skeleton
    (Armature, wrapper nodes) are removed
  - root bone (Hips) position : x / z locked to the first clip's first frame (y is kept)
  - root bone (Hips) rotation : locked to the first clip's first frame
    (set LOCK_ROOT_ROTATION = false to keep the pelvis sway)
------------------------------------------------------------------*/ const LOCK_ROOT_ROTATION = true;
const splitTrackName = (name)=>{
    const i = name.indexOf('.');
    return i < 0 ? [
        name,
        ''
    ] : [
        name.slice(0, i),
        name.slice(i + 1)
    ];
};
const neutralizeRootMotion = (THREE, model, clips)=>{
    const clean = (n)=>THREE.PropertyBinding && THREE.PropertyBinding.sanitizeNodeName ? THREE.PropertyBinding.sanitizeNodeName(n) : n.replace(/\s/g, '_').replace(/[\[\].:\/]/g, '');
    const rootBones = [];
    model.traverse((o)=>{
        if (o.isBone && !(o.parent && o.parent.isBone)) rootBones.push(o);
    });
    if (!rootBones.length) return;
    const rootNames = new Set(rootBones.map((b)=>clean(b.name)));
    const rigidNames = new Set();
    rootBones.forEach((b)=>{
        for(let a = b.parent; a && a !== model; a = a.parent)rigidNames.add(clean(a.name));
    });
    const first = {};
    const removed = [];
    const locked = [];
    clips.forEach((clip)=>{
        clip.tracks.forEach((t)=>{
            const [, p] = splitTrackName(t.name);
            if (p !== 'scale') return;
            const lo = Math.min(...t.values);
            const hi = Math.max(...t.values);
            if (lo < 0.99 || hi > 1.01) console.log('[scale]', clip.name, t.name, lo.toFixed(3), hi.toFixed(3));
            console.log('[tracks]', clip.name, clip.tracks.length);
        });
        clip.tracks = clip.tracks.filter((t)=>{
            const [node, prop] = splitTrackName(t.name);
            const rigid = rigidNames.has(node) && (prop === 'position' || prop === 'quaternion' || prop === 'rotation' || prop === 'scale');
            if (rigid) removed.push(clip.name + ':' + t.name);
            return !rigid;
        });
        clip.tracks.forEach((t)=>{
            const [node, prop] = splitTrackName(t.name);
            if (!rootNames.has(node)) return;
            const v = t.values;
            if (prop === 'position') {
                if (!first[t.name]) first[t.name] = [
                    v[0],
                    v[2]
                ];
                const f = first[t.name];
                for(let i = 0; i < v.length; i += 3){
                    v[i] = f[0];
                    v[i + 2] = f[1];
                }
                locked.push(clip.name + ':' + t.name);
            } else if (prop === 'scale') {
                if (!first[t.name]) first[t.name] = [
                    v[0],
                    v[1],
                    v[2]
                ];
                const f = first[t.name];
                for(let i = 0; i < v.length; i += 3){
                    v[i] = f[0];
                    v[i + 1] = f[1];
                    v[i + 2] = f[2];
                }
                locked.push(clip.name + ':' + t.name);
            } else if (LOCK_ROOT_ROTATION && prop === 'quaternion') {
                if (!first[t.name]) first[t.name] = [
                    v[0],
                    v[1],
                    v[2],
                    v[3]
                ];
                const f = first[t.name];
                for(let i = 0; i < v.length; i += 4){
                    v[i] = f[0];
                    v[i + 1] = f[1];
                    v[i + 2] = f[2];
                    v[i + 3] = f[3];
                }
                locked.push(clip.name + ':' + t.name);
            }
        });
        clip.resetDuration();
    });
    console.info('[rootmotion]', {
        roots: [
            ...rootNames
        ],
        rigid: [
            ...rigidNames
        ],
        removed,
        locked
    });
};
const PRISONER_RANGES = {
    idle: [
        1,
        108
    ],
    walk: [
        110,
        180
    ],
    run: [
        182,
        242
    ],
    turn180: [
        244,
        263
    ]
};
const POLICE_RANGES = {
    idle: [
        1,
        115
    ],
    walk: [
        150,
        183
    ],
    run: [
        183,
        218
    ],
    turn180: [
        218,
        237
    ]
};
const setupSubclips = (ref, ranges = PRISONER_RANGES)=>{
    const THREE = window.AFRAME.THREE;
    const el = ref?.current;
    if (!el) return false;
    const model = el.getObject3D('mesh');
    if (!model) return false;
    if (model.userData.clipsReady) return true;
    const gltfComponent = el.components['gltf-model'];
    const animations = gltfComponent?.model?.animations ?? model.animations;
    if (!animations || animations.length === 0) return false;
    const mainClip = animations[0];
    const FPS = 30;
    const clips = Object.entries(ranges).map(([name, [from, to]])=>THREE.AnimationUtils.subclip(mainClip, name, from, to, FPS));
    neutralizeRootMotion(THREE, model, clips);
    model.animations = clips;
    if (gltfComponent?.model) {
        gltfComponent.model.animations = clips;
    }
    model.userData.clipsReady = true;
    return true;
};
/* setAnimation is called every frame by the game loop: only touch the
   animation-mixer when the clip really changes (no per-frame setAttribute,
   no timers, no console spam). */ const currentClip = new WeakMap();
const setAnimation = (ref, clipName, crossFade = 0.2, ranges)=>{
    const targetEntity = ref?.current;
    if (!targetEntity) return;
    if (!setupSubclips(ref, ranges)) return;
    const model = targetEntity.getObject3D('mesh');
    const state = currentClip.get(targetEntity);
    if (state && state.model === model && state.clip === clipName) return;
    currentClip.set(targetEntity, {
        model,
        clip: clipName
    });
    targetEntity.setAttribute('animation-mixer', {
        clip: clipName,
        crossFadeDuration: crossFade,
        loop: 'repeat'
    });
};
function wallslimiter(object3D, objectBox, physics) {
    return object3D.position.y < objectBox.max.y && physics.nx > objectBox.min.x && physics.nx < objectBox.max.x && physics.nz > objectBox.min.z && physics.nz < objectBox.max.z;
}
function NpcMovement(npcmovestates, object3D, Aside, Bside, startnpc, endnpc, npcSpeed, dt) {
    if (!npcmovestates.firstdone) {
        if (object3D.position.x >= endnpc) {
            object3D.position.x = endnpc;
            object3D.rotation.y = Bside;
            npcmovestates.firstdone = true;
        } else {
            object3D.position.x += npcSpeed * dt;
            object3D.rotation.y = Aside;
        }
    } else {
        if (object3D.position.x <= startnpc) {
            object3D.position.x = startnpc;
            object3D.rotation.y = Aside;
            npcmovestates.firstdone = false;
        } else {
            object3D.position.x -= npcSpeed * dt;
            object3D.rotation.y = Bside;
        }
    }
}
_c = NpcMovement;
function GravityAndWithJump(landObjecthit, Objectref, physics, dt, GRAVITY, MAX_STEP) {
    const pos = Objectref.object3D.position;
    const nextVy = physics.vy - GRAVITY * dt;
    const nextY = pos.y + nextVy * dt;
    if (landObjecthit && physics.vy <= 0 && nextY - landObjecthit.point.y <= MAX_STEP) {
        pos.y = landObjecthit.point.y;
        physics.vy = 0;
        physics.onGround = true;
    } else {
        physics.vy = nextVy;
        pos.y = nextY;
        physics.onGround = false;
    }
}
_c1 = GravityAndWithJump;
;
function isPlayerInNpcFOV(THREE, npcObject, playerPos, fovDegrees = 90, maxDistance = 30) {
    const npcPos = npcObject.position;
    const dx = playerPos.x - npcPos.x;
    const dz = playerPos.z - npcPos.z;
    const distance = Math.hypot(dx, dz);
    if (distance > maxDistance) return false;
    const forward = new THREE.Vector3(Math.sin(npcObject.rotation.y), 0, Math.cos(npcObject.rotation.y)).normalize();
    const toPlayer = new THREE.Vector3(dx, 0, dz);
    if (toPlayer.lengthSq() === 0) return true;
    toPlayer.normalize();
    const dot = forward.dot(toPlayer);
    const halfFov = THREE.MathUtils.degToRad(fovDegrees / 2);
    return dot >= Math.cos(halfFov);
}
function segmentIntersectsBox(THREE, from, to, box) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const ray = new THREE.Ray(from, dir.clone().normalize());
    const hit = new THREE.Vector3();
    if (!ray.intersectBox(box, hit)) return false;
    return hit.distanceTo(from) < dir.length() - 0.15;
}
function hasLineOfSight(THREE, fromPos, toPos, boxes, heights = [
    0.3,
    1.0,
    1.6
]) {
    for (const h of heights){
        const from = new THREE.Vector3(fromPos.x, fromPos.y + h, fromPos.z);
        const to = new THREE.Vector3(toPos.x, toPos.y + h, toPos.z);
        const blocked = boxes.some((box)=>segmentIntersectsBox(THREE, from, to, box));
        if (!blocked) return true;
    }
    return false;
}
const spawnNpc = (THREE, sourceRef, sceneEl, { x, y, z, yaw = 0, scale = 0.9, clip = 'idle', patrol = null }, ranges)=>{
    const src = sourceRef?.current?.getObject3D('mesh');
    if (!src || !sceneEl || ranges !== false && !setupSubclips(sourceRef, ranges) || !src.animations?.length) return null; // ranges === false -> use the model's own clips (no subclips)
    const mesh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$utils$2f$SkeletonUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clone"])(src);
    mesh.animations = src.animations;
    const mixer = new THREE.AnimationMixer(mesh);
    const actions = {};
    src.animations.forEach((c)=>{
        actions[c.name] = mixer.clipAction(c);
    });
    let current = null;
    const play = (name, fade = 0.2)=>{
        const next = actions[name];
        if (!next || next === current) return;
        next.reset().fadeIn(fade).play();
        if (current) current.fadeOut(fade);
        current = next;
    };
    play(actions[clip] ? clip : src.animations[0].name, 0);
    play(clip, 0);
    current.time = Math.random() * current.getClip().duration;
    mixer.update(0);
    mesh.updateMatrixWorld(true);
    mesh.traverse((o)=>{
        if (o.isSkinnedMesh) o.skeleton.update();
    });
    const box = new THREE.Box3().setFromObject(mesh, true);
    const c = box.getCenter(new THREE.Vector3());
    mesh.position.x -= c.x;
    mesh.position.y -= box.min.y;
    mesh.position.z -= c.z;
    const el = document.createElement('a-entity');
    el.setAttribute('position', {
        x,
        y,
        z
    });
    el.setAttribute('rotation', {
        x: 0,
        y: yaw,
        z: 0
    });
    el.setAttribute('scale', {
        x: scale,
        y: scale,
        z: scale
    });
    sceneEl.appendChild(el);
    el.setObject3D('mesh', mesh);
    return {
        el,
        mesh,
        mixer,
        play,
        patrolCfg: patrol,
        spawn: {
            x,
            y,
            z,
            yaw,
            scale,
            clip
        },
        physics: {
            vy: 0,
            onGround: false
        },
        dispose: ()=>{
            mixer.stopAllAction();
            mixer.uncacheRoot(mesh);
            el.remove();
        }
    };
};
/* idle -> turn180 -> walk(walkDistance) -> idle -> turn180 -> walk ... بدون نهاية
   بتنادى كل frame. cfg: { walkDistance (متر), walkSpeed (متر/ثانية), idleTime (ثواني) } */ const TURN_DIR = 1; // خليها -1 إذا شكل الدوران معكوس
const npcPatrol = (npc, dt, { walkDistance = 8, walkSpeed = 1.2, idleTime = 3, nightYaw } = {})=>{
    if (!npc.patrolState && nightYaw !== undefined) npc.el.object3D.rotation.y = nightYaw * Math.PI / 180;
    const s = npc.patrolState = npc.patrolState || {
        phase: 'idle',
        t: 0,
        walked: 0,
        yaw0: 0,
        turnDur: 0
    };
    const o = npc.el.object3D;
    s.t += dt;
    if (s.phase === 'idle') {
        if (s.t < idleTime) return;
        s.phase = 'turn';
        s.t = 0;
        s.yaw0 = o.rotation.y;
        s.turnDur = npc.mesh.animations.find((c)=>c.name === 'turn180').duration;
    } else if (s.phase === 'turn') {
        o.rotation.y = s.yaw0 + TURN_DIR * Math.PI * Math.min(s.t / s.turnDur, 1);
        if (s.t < s.turnDur) return;
        s.phase = 'walk';
        s.t = 0;
        s.walked = 0;
        npc.play('walk');
    } else {
        const step = Math.min(walkSpeed * dt, walkDistance - s.walked);
        o.position.x += Math.sin(o.rotation.y) * step;
        o.position.z += Math.cos(o.rotation.y) * step;
        s.walked += step;
        if (s.walked < walkDistance) return;
        s.phase = 'idle';
        s.t = 0;
        npc.play('idle');
    }
};
const spawnDoor = (THREE, sourceRef, sceneEl, spawn)=>{
    const { x, y, z, yaw = 0, scale = 1, scaleX = scale, scaleY = scale, scaleZ = scale } = spawn;
    const src = sourceRef?.current?.getObject3D('mesh');
    if (!src || !sceneEl) return null;
    const mesh = src.clone(true);
    mesh.visible = true;
    mesh.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(mesh);
    const c = box.getCenter(new THREE.Vector3());
    mesh.position.x -= c.x;
    mesh.position.y -= box.min.y;
    mesh.position.z -= c.z;
    const el = document.createElement('a-entity');
    el.setAttribute('position', {
        x,
        y,
        z
    });
    el.setAttribute('rotation', {
        x: 0,
        y: yaw,
        z: 0
    });
    el.setAttribute('scale', {
        x: scaleX,
        y: scaleY,
        z: scaleZ
    });
    sceneEl.appendChild(el);
    el.setObject3D('mesh', mesh);
    /* A-Frame applies the attributes a moment later, the collision boxes need the
     final transform right now, so it is also written straight on the object3D */ el.object3D.position.set(x, y, z);
    el.object3D.rotation.set(0, THREE.MathUtils.degToRad(yaw), 0);
    el.object3D.scale.set(scaleX, scaleY, scaleZ);
    el.object3D.updateMatrixWorld(true);
    return {
        el,
        mesh,
        spawn,
        dispose: ()=>el.remove()
    };
};
const sleepnpcs = [];
const spawnSleep = (THREE, sourceRef, sceneEl, { x, y, z, yaw = 0, scale = 1, clip = 'sleep' })=>{
    const src = sourceRef?.current?.getObject3D('mesh');
    if (!src || !sceneEl || !src.animations?.length) return null;
    const mesh = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$three$2f$examples$2f$jsm$2f$utils$2f$SkeletonUtils$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clone"])(src);
    mesh.animations = src.animations;
    const mixer = new THREE.AnimationMixer(mesh);
    const action = mixer.clipAction(src.animations.find((c)=>c.name === clip) || src.animations[0]);
    action.play();
    action.time = Math.random() * action.getClip().duration;
    mixer.update(0);
    const el = document.createElement('a-entity');
    el.setAttribute('position', {
        x,
        y,
        z
    });
    el.setAttribute('rotation', {
        x: 0,
        y: yaw,
        z: 0
    });
    el.setAttribute('scale', {
        x: scale,
        y: scale,
        z: scale
    });
    sceneEl.appendChild(el);
    el.setObject3D('mesh', mesh);
    return {
        el,
        mesh,
        mixer,
        dispose: ()=>{
            mixer.stopAllAction();
            mixer.uncacheRoot(mesh);
            el.remove();
        }
    };
};
const spawnLight = (THREE, lightSrcRef, fxSrcRef, sceneEl, cfg)=>{
    const { x, y, z, yaw = 0, fx, fxEnd, xMin = -90, xMax = -30, speed = 15, zPerDeg = 0.5, maxTravel = 10, zDir = -1, axis = 'z', reverse = false, swing = 'x', respawn, cooldown = 2 } = cfg;
    const lightSrc = lightSrcRef?.current?.getObject3D('mesh');
    const fxSrc = fxSrcRef?.current?.getObject3D('mesh');
    if (!lightSrc || !fxSrc || !sceneEl) return null;
    // clone بدون re-center، عشان يدور حول الـ pivot الأصلي للموديل
    const make = (src, p, yawDeg)=>{
        const mesh = src.clone(true);
        mesh.visible = true;
        const el = document.createElement('a-entity');
        el.setAttribute('position', {
            x: p.x,
            y: p.y,
            z: p.z
        });
        el.setAttribute('rotation', {
            x: 0,
            y: yawDeg,
            z: 0
        });
        sceneEl.appendChild(el);
        el.setObject3D('mesh', mesh);
        // A-Frame بيطبق الـ attributes بعد شوي، فنكتبها مباشرة كمان
        el.object3D.position.set(p.x, p.y, p.z);
        el.object3D.rotation.set(0, THREE.MathUtils.degToRad(yawDeg), 0);
        return {
            el,
            mesh
        };
    };
    const light = make(lightSrc, {
        x,
        y,
        z
    }, yaw);
    const beam = make(fxSrc, fx, 0);
    const rMin = THREE.MathUtils.degToRad(xMin);
    const rMax = THREE.MathUtils.degToRad(xMax);
    light.el.object3D.rotation[swing] = reverse ? rMax : rMin;
    return {
        el: light.el,
        fxEl: beam.el,
        fxMesh: beam.mesh,
        fx,
        fxEnd,
        respawn,
        cooldown,
        axis,
        speed: THREE.MathUtils.degToRad(speed),
        xMin: rMin,
        xMax: rMax,
        reverse,
        swing,
        zPerDeg,
        maxTravel,
        zDir,
        dir: 1,
        cool: 0,
        travel: -1,
        box: null,
        dispose: ()=>{
            light.el.remove();
            beam.el.remove();
        }
    };
};
const updateLight = (THREE, l, dt)=>{
    const k = l.swing;
    const r = l.el.object3D.rotation;
    if (r[k] < l.xMin || r[k] > l.xMax) r[k] = l.xMin;
    r[k] += l.dir * l.speed * dt;
    if (r[k] >= l.xMax) {
        r[k] = l.xMax;
        l.dir = -1;
    } else if (r[k] <= l.xMin) {
        r[k] = l.xMin;
        l.dir = 1;
    }
    const deg = THREE.MathUtils.radToDeg(l.reverse ? l.xMax - r[k] : r[k] - l.xMin);
    // fxEnd: the beam slides in a straight line from fx (start of the swing) to fxEnd (end of the swing)
    const travel = l.fxEnd ? deg / Math.max(THREE.MathUtils.radToDeg(l.xMax - l.xMin), 1e-6) : Math.min(deg * l.zPerDeg, l.maxTravel);
    if (l.fxEnd) l.fxEl.object3D.position.set(l.fx.x + (l.fxEnd.x - l.fx.x) * travel, l.fx.y + (l.fxEnd.y - l.fx.y) * travel, l.fx.z + (l.fxEnd.z - l.fx.z) * travel);
    else l.fxEl.object3D.position[l.axis] = l.fx[l.axis] + l.zDir * travel;
    if (travel !== l.travel) {
        l.travel = travel;
        l.box = null;
    } // الـ box بينحسب من جديد
};
const lightHitsPlayer = (THREE, l, playerBox, dt)=>{
    l.cool -= dt;
    if (l.cool > 0 || !l.fxEl.object3D.visible) return false;
    if (!l.box) {
        l.fxEl.object3D.updateMatrixWorld(true);
        l.box = new THREE.Box3().setFromObject(l.fxMesh);
    }
    if (!l.box.intersectsBox(playerBox)) return false;
    l.cool = l.cooldown;
    return true;
};
var _c, _c1;
__turbopack_context__.k.register(_c, "NpcMovement");
__turbopack_context__.k.register(_c1, "GravityAndWithJump");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/utils/vrPhysics/rapier.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/*------------------------------------------------------------------
  Rapier physics layer  (replaces the BVH raycast / capsule code)

  What it replaces
    - CapsuleCollide / MoveCollide / WallCollision  -> character controller (slide + auto-step)
    - the 5-probe ground rays + head ray + NearMeshes + refreshNearby  -> Rapier broad-phase
    - three-mesh-bvh (computeBoundsTree on every mesh)  -> static trimesh colliders

  How it works
    - every static mesh (land, chairs, doors, props) becomes a trimesh collider baked in WORLD space
    - "hide it to open it" still works: a collider is enabled only while its whole parent chain is
      visible (and it is not suppressed), exactly like the old visible check in CapsuleCollide
    - the player is ONE capsule collider driven by a KinematicCharacterController
    - NPCs have no collider: they only need the ground height, so they use a single Rapier ray

  Everything runs on the CPU, no WebGL / rendering work is touched here.
------------------------------------------------------------------*/ /* set to true if some wall / fence looks invisible from one side after the change
   (the old code forced DoubleSide on every material only because three.js raycasts ignore back faces) */ __turbopack_context__.s([
    "FORCE_DOUBLE_SIDE",
    ()=>FORCE_DOUBLE_SIDE,
    "createPhysics",
    ()=>createPhysics,
    "loadRapier",
    ()=>loadRapier
]);
const FORCE_DOUBLE_SIDE = false;
let RAPIER = null;
const loadRapier = async ()=>{
    if (RAPIER) return RAPIER;
    const mod = await __turbopack_context__.A("[project]/node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs [app-client] (ecmascript, async loader)");
    const R = mod.default ?? mod;
    await R.init();
    RAPIER = R;
    return R;
};
const SLOPE_CLIMB = 50 * Math.PI / 180;
const SLOPE_SLIDE = 60 * Math.PI / 180;
const createPhysics = (THREE, R, { radius = 0.25, height = 1.7, stepUp = 0.45, snap = 0.4 } = {})=>{
    const world = new R.World({
        x: 0,
        y: 0,
        z: 0
    });
    const entries = new Set();
    let dirty = false;
    const _v = new THREE.Vector3();
    const _p = {
        x: 0,
        y: 0,
        z: 0
    };
    const _d = {
        x: 0,
        y: 0,
        z: 0
    };
    const chainVisible = (o)=>{
        for(; o; o = o.parent)if (!o.visible) return false;
        return true;
    };
    /* one mesh -> triangle soup in world space (scale / rotation of the node are baked in) */ const trimeshDesc = (mesh, fixEdges)=>{
        const pos = mesh.geometry?.attributes?.position;
        if (!pos || pos.count < 3) return null;
        const verts = new Float32Array(pos.count * 3);
        for(let i = 0; i < pos.count; i++){
            _v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
            verts[i * 3] = _v.x;
            verts[i * 3 + 1] = _v.y;
            verts[i * 3 + 2] = _v.z;
        }
        const index = mesh.geometry.index;
        let indices;
        if (index) {
            indices = Uint32Array.from(index.array);
        } else {
            indices = new Uint32Array(pos.count);
            for(let i = 0; i < pos.count; i++)indices[i] = i;
        }
        const whole = indices.length - indices.length % 3;
        if (whole < 3) return null;
        if (whole !== indices.length) indices = indices.subarray(0, whole);
        const flags = fixEdges ? R.TriMeshFlags?.FIX_INTERNAL_EDGES : undefined;
        return flags !== undefined ? R.ColliderDesc.trimesh(verts, indices, flags) : R.ColliderDesc.trimesh(verts, indices);
    };
    /*  addStatic(root) - every mesh under `root` becomes a static collider.
      returns { suppress(bool), remove() }
        suppress(true)  : switch the collider off while the object stays visible (an animated door that is open)
        remove()        : delete the colliders for good (a picked-up item)                                   */ const addStatic = (root, { fixEdges = false } = {})=>{
        root.updateMatrixWorld(true);
        const entry = {
            root,
            colliders: [],
            enabled: true,
            suppressed: false
        };
        root.traverse((o)=>{
            if (!o.isMesh || o.isSkinnedMesh) return;
            const desc = trimeshDesc(o, fixEdges);
            if (desc) entry.colliders.push(world.createCollider(desc));
        });
        entries.add(entry);
        dirty = true;
        return {
            suppress: (v)=>{
                entry.suppressed = !!v;
            },
            remove: ()=>{
                if (!entries.delete(entry)) return;
                entry.colliders.forEach((c)=>world.removeCollider(c, false));
                entry.colliders.length = 0;
                dirty = true;
            }
        };
    };
    const addBox = (root, box)=>{
        const c = box.getCenter(new THREE.Vector3());
        const s = box.getSize(new THREE.Vector3());
        const entry = {
            root,
            colliders: [
                world.createCollider(R.ColliderDesc.cuboid(s.x / 2, s.y / 2, s.z / 2).setTranslation(c.x, c.y, c.z))
            ],
            enabled: true,
            suppressed: false
        };
        entries.add(entry);
        dirty = true;
        return {
            suppress: (v)=>{
                entry.suppressed = !!v;
            },
            remove: ()=>{
                if (!entries.delete(entry)) return;
                entry.colliders.forEach((col)=>world.removeCollider(col, false));
                entry.colliders.length = 0;
                dirty = true;
            }
        };
    };
    /* ---------- player: one capsule + a kinematic character controller ---------- */ const half = Math.max(height / 2 - radius, 0.01);
    const centerY = height / 2;
    const collider = world.createCollider(R.ColliderDesc.capsule(half, radius));
    const cc = world.createCharacterController(0.01);
    cc.setUp({
        x: 0,
        y: 1,
        z: 0
    });
    cc.setSlideEnabled(true);
    cc.enableAutostep(stepUp, 0.1, false);
    cc.setMaxSlopeClimbAngle(SLOPE_CLIMB);
    cc.setMinSlopeSlideAngle(SLOPE_SLIDE);
    const place = (pos)=>{
        _p.x = pos.x;
        _p.y = pos.y + centerY;
        _p.z = pos.z;
        collider.setTranslation(_p);
    };
    /*  fall  - gravity + jump + ground snap  (replaces the ground rays + GravityAndWithJump for the player)
      pos : the FEET position (object3D.position), changed in place
      phys: { vy, onGround }                                                                              */ const fall = (pos, phys, dt, gravity)=>{
        phys.vy -= gravity * dt;
        const dy = phys.vy * dt;
        if (phys.onGround && dy <= 0) cc.enableSnapToGround(snap);
        else cc.disableSnapToGround();
        place(pos);
        _d.x = 0;
        _d.y = dy;
        _d.z = 0;
        cc.computeColliderMovement(collider, _d);
        const m = cc.computedMovement();
        pos.x += m.x;
        pos.y += m.y;
        pos.z += m.z;
        const grounded = cc.computedGrounded() && dy <= 0;
        if (grounded) phys.vy = 0;
        else if (dy > 0 && m.y < dy - 1e-4) phys.vy = 0; // head hit a ceiling
        phys.onGround = grounded;
    };
    /*  move  - walls + stairs  (replaces MoveCollide)
      mx / mz : wanted displacement this frame (already multiplied by speed * dt)
      returns : true if something blocked the move                                                        */ const move = (pos, mx, mz)=>{
        cc.disableSnapToGround();
        place(pos);
        _d.x = mx;
        _d.y = 0;
        _d.z = mz;
        cc.computeColliderMovement(collider, _d);
        const m = cc.computedMovement();
        pos.x += m.x;
        pos.y += m.y; // auto-step can lift the player onto a ledge
        pos.z += m.z;
        return Math.abs(m.x - mx) + Math.abs(m.z - mz) > 1e-4;
    };
    /* ---------- ground height for anything without a collider (NPCs, the escape cutscene) ---------- */ const ray = new R.Ray({
        x: 0,
        y: 0,
        z: 0
    }, {
        x: 0,
        y: -1,
        z: 0
    });
    /* highest surface under (x, z) that starts below `y` within `far` metres, or null */ const groundY = (x, y, z, far)=>{
        ray.origin.x = x;
        ray.origin.y = y;
        ray.origin.z = z;
        const hit = world.castRay(ray, far, false, undefined, undefined, collider);
        if (!hit) return null;
        return y - (hit.timeOfImpact ?? hit.toi);
    };
    /*  update - call ONCE per frame before any query:
      turns colliders on / off when their object was shown / hidden, then refreshes the broad-phase
      only if something changed (the world has no moving bodies, so step() is almost free)           */ const update = ()=>{
        entries.forEach((e)=>{
            const want = !e.suppressed && chainVisible(e.root);
            if (want === e.enabled) return;
            e.enabled = want;
            e.colliders.forEach((c)=>c.setEnabled(want));
            dirty = true;
        });
        if (dirty) {
            dirty = false;
            world.step();
        }
    };
    const dispose = ()=>{
        entries.clear();
        world.free();
    };
    return {
        world,
        addStatic,
        addBox,
        update,
        fall,
        move,
        groundY,
        dispose
    };
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=app_08ud7so._.js.map