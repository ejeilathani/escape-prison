'use client'
import { useCallback, useEffect, useRef, useState } from "react";
import Menu from '@/app/_Menu/page.jsx';
import Aim from "../_Components/aim/page.jsx";
import TouchControls, { useTouchInput } from '@/app/_Components/touchControls/page';
import MainComponents from "@/app/_Components/page.jsx";
import { useVRGameLoop } from "@/app/_hooks/useVRGameLoop/page.js";
import Timer from "@/app/_hooks/timer/page.jsx";
import Thermometer from "@/app/_Components/thermometer/page.jsx";
import NpcChat from "../_Components/chatnpc/page.jsx";
import Dealer from "../_Components/dealer/page.jsx";
import { getDealer, initialStock, itemKey, countOf } from "@/app/_utils/dealer/page";
import Intro from "../_Components/intro/page.jsx";
import NpcChoice from "../_Components/chatchoice/page.jsx";
import Fight from "../_Components/fight/page.jsx";
import MapView from "../_Components/mapview/page.jsx";
import SawGame from "../_Components/sawgame/page.jsx";
import StashBox from "../_Components/stashbox/page.jsx";
import WinScreen from "../_Components/winscreen/page.jsx";
import DIALOGUES from "@/public/data/dialogues.json";
import POLICE_JSON from "@/public/data/policestatments.json";
import Energy from "../_Components/energy/page.jsx";
import { Multiuserefnull } from "multi-useref";
import EditMode from "../_Components/editmode/page.jsx";
import MissionHUD from "../_Components/missionhud/page.jsx";
import { makeAudio, graphicsMode } from "@/app/_utils/settings";
import MissionMap from "../_Components/missionmap/page.jsx";
import { MISSION_CONFIG, talkOpen, nightKeys } from "@/app/_utils/dayConversations";
import { missionCan, missionSend, MISSION_A_RULES, MISSION_B_RULES, MISSION_C_RULES, MISSION_FINAL_RULES, DEAL_RULES } from "@/app/_utils/stateMachine";
import MissionMarker from "../_Components/missionmarker/page.jsx";
import { stepOf } from "@/app/_utils/missionLocations.js";

const { night1: NIGHT1, morning1: MORNING1, night2: NIGHT2 } = DIALOGUES;
const INTRO = [DIALOGUES.intro.join(' ')]; // the whole intro as one block
const stripNote = (t) => t.replace(/\s*\(random item\)/gi, '');
const KID = (DIALOGUES.morning2 ?? []).map(stripNote);
const GANG = DIALOGUES['mission B'] ?? [];
const MISSION_C_ANSWERS = (DIALOGUES['unknown C answers'] ?? []).map((t) => t.trim());
const MISSION_C = DIALOGUES['mission C'] ?? [];
/* position of each reply inside DIALOGUES['unknown C answers'] + its clip in speechaudio/unknownC/ */
const C_ANSWER = {
  nice:  { at: 0, clip: 'unknownC/missionC_completedoption_1' },     // option 2 done: "nice to deal with you sir"
  empty: { at: 1, clip: 'unknownC/acceptdeal_emptyinventory' },    // accepted with no wood: "your inventory is empty"
  lower: { at: 2, clip: 'unknownC/missionC_completeoption_2' },   // option 1 done: "i will take that but with lower price"
  later: { at: 3, clip: 'unknownC/missionC_uncompleteoption_3' },  // option 3: "see you next time save some for me"
};
const MISSION_A = DIALOGUES['mission A'] ?? [];
const FINAL = DIALOGUES['final mission'] ?? [];
const MORNING4 = DIALOGUES.morning4 ?? [];
const NIGHT3 = DIALOGUES.night3 ?? [];
const MORNING3 = DIALOGUES.morning3 ?? [];
const NIGHT4 = DIALOGUES.night4 ?? [];
const ESCAPE = DIALOGUES.escape ?? [];
const MAP_KEY = itemKey('map');
const POLICE = POLICE_JSON.police ?? [];
const POLICE_ACTION = POLICE_JSON.police_action ?? [];
const POLICE_WORKSHOP = POLICE_JSON.police_workshop ?? [];
const POLICE_AFTER_LEAVE = POLICE_JSON.police_after_leave ?? [];
const SENTENCES = [
  ...INTRO,
  ...NIGHT1,
  ...MORNING1,
  ...NIGHT2,
  ...POLICE,
  ...POLICE_ACTION,
  ...POLICE_WORKSHOP,
  ...POLICE_AFTER_LEAVE,
  ...KID,
  ...GANG,
  ...MISSION_C,
  ...MISSION_A,
  ...FINAL,
  ...MORNING4,
  ...NIGHT3,
  ...MORNING3,
  ...NIGHT4,
  ...ESCAPE,
];

const MORNING1_AT = INTRO.length + NIGHT1.length;
const NIGHT2_AT = MORNING1_AT + MORNING1.length;
const POLICE_AT = NIGHT2_AT + NIGHT2.length;
const POLICE_ACTION_AT = POLICE_AT + POLICE.length;
const POLICE_WORKSHOP_AT = POLICE_ACTION_AT + POLICE_ACTION.length;
const POLICE_AFTER_LEAVE_AT = POLICE_WORKSHOP_AT + POLICE_WORKSHOP.length;
const KID_AT = POLICE_AFTER_LEAVE_AT + POLICE_AFTER_LEAVE.length;
const GANG_AT = KID_AT + KID.length;
const MISSION_C_AT = GANG_AT + GANG.length;
const MISSION_A_AT = MISSION_C_AT + MISSION_C.length;
const MISSION_A_END = MISSION_A_AT + MISSION_A.length;

/* ---------- final mission (the Cook sells the map) ---------- */
const FINAL_AT = MISSION_A_END;
const FINAL_END = FINAL_AT + FINAL.length;
const MORNING4_AT = FINAL_END;
const MORNING4_END = MORNING4_AT + MORNING4.length;

/* ---------- nights 3 / 4, morning 3 and the escape night (blocks appended after morning4) ---------- */
const NIGHT3_AT = MORNING4_END;
const MORNING3_AT = NIGHT3_AT + NIGHT3.length;
const NIGHT4_AT = MORNING3_AT + MORNING3.length;
const ESCAPE_AT = NIGHT4_AT + NIGHT4.length;
const ESCAPE_END = ESCAPE_AT + ESCAPE.length;
/* night dialogue key (DAY_CONVERSATIONS[n].night) -> where its block starts */
const NIGHT_AT = { night2: NIGHT2_AT, night3: NIGHT3_AT, night4: NIGHT4_AT, escape: ESCAPE_AT };
const FINAL_CHOICE_AT = FINAL_END - 2;
const FINAL_COST = MISSION_CONFIG.missionFinal.cost; // set in utils/dayConversations.js
const stripSpeaker = (t) => t.replace(/^[^:]+:\s*/, '').trim();
const FINAL_FORCE = stripSpeaker(FINAL[FINAL.length - 2] ?? '');
const FINAL_LEAVE = stripSpeaker(FINAL[FINAL.length - 1] ?? '');
const FINAL_PAY = 'Accept the deal.';

/* ---------- Gustave voice clips ---------- */
const VOICE_ROOT = '/assets/speechaudio/';
const VOICE_DIR = VOICE_ROOT + 'Gustave/';
const CELLMATE_DIR = 'cellmate/'; // clips named <block>_<day>_<n>, e.g. cellmate/night_1_1.mp3 (day 1, 1st cellmate line)
const DEALER_DIR = 'Dealer/'; // clips named <block>_<day>_<n>, e.g. Dealer/morning_1_1.mp3
const isGustave = (t) => /^\s*Gustave\s*:/i.test(t);
const VOICE = {};
const voiceBlock = (start, lines, clips, count = lines.length) => {
  let n = 0;
  for (let i = 0; i < count; i++) if (isGustave(lines[i]) && clips[n]) VOICE[start + i] = clips[n++];
};
const isCellmate = (t) => /^\s*cell\s*mate\s*:/i.test(t);
const cellmateBlock = (start, lines, clips) => {
  let n = 0;
  lines.forEach((l, i) => { if (isCellmate(l) && clips[n]) VOICE[start + i] = CELLMATE_DIR + clips[n++]; });
};
const isDealerLine = (t) => /^\s*dealer\s*:/i.test(t);
const dealerBlock = (start, lines, clips) => {
  let n = 0;
  lines.forEach((l, i) => { if (isDealerLine(l) && clips[n]) VOICE[start + i] = DEALER_DIR + clips[n++]; });
};
/* any other NPC: clips live in speechaudio/<dir>/, matched to that speaker's lines in order */
const npcBlock = (dir, isLine) => (start, lines, clips, count = lines.length) => {
  let n = 0;
  for (let i = 0; i < count; i++) if (isLine(lines[i]) && clips[n]) VOICE[start + i] = dir + clips[n++];
};
const unknownABlock = npcBlock('unknownA/', (t) => /^\s*unknown\s*A\s*:/i.test(t));
const gangBlock = npcBlock('unknownB/', (t) => /^\s*corner\s*gang\s*leader\s*:/i.test(t));
const kidBlock = npcBlock('kid/', (t) => /^\s*unknown\s*:/i.test(t));
const unknownCBlock = npcBlock('unknownC/', (t) => /^\s*unknown\s*C\s*:/i.test(t));
const cookBlock = npcBlock('cook/', (t) => /^\s*cook\s*:/i.test(t));
INTRO.forEach((_, i) => { VOICE[i] = 'intro'; }); // one clip over the whole intro
voiceBlock(INTRO.length, NIGHT1, ['firsttalkcellmate_1', 'firsttalkcellmate_2', 'firsttalkcellmate_3']);
voiceBlock(MORNING1_AT, MORNING1, ['firstmorning_1'], MORNING1.length - 2);
voiceBlock(NIGHT2_AT, NIGHT2, ['night2_1', 'night2_2', 'night2_3']);
voiceBlock(KID_AT, KID, ['morning2_1'], KID.length - 2);
voiceBlock(MISSION_A_AT, MISSION_A, ['mission_A_1', 'mission_A_2', 'mission_A_3']);
voiceBlock(GANG_AT, GANG, ['mission_B_1', 'mission_B_2', 'mission_B_3'], GANG.length - 2);
voiceBlock(FINAL_AT, FINAL, ['final_mission_1', 'final_mission_2', 'final_mission_3'], FINAL.length - 2);
cellmateBlock(INTRO.length, NIGHT1, ['night_1_1', 'night_1_2', 'night_1_3']);
cellmateBlock(MORNING1_AT, MORNING1, ['morning_1_1', 'morning_1_2']);
cellmateBlock(NIGHT2_AT, NIGHT2, ['night_2_1', 'night_2_2', 'night_2_3']);
dealerBlock(MORNING1_AT, MORNING1, ['morning_1_1', 'morning_1_2', 'morning_1_3']);
dealerBlock(MORNING4_AT, MORNING4, ['morning_4_1', 'morning_4_2', 'morning_4_3']);
voiceBlock(NIGHT3_AT, NIGHT3, ['night3_1', 'night3_2', 'night3_3']);
voiceBlock(ESCAPE_AT, ESCAPE, ['escape']);
cellmateBlock(NIGHT3_AT, NIGHT3, ['night_3_1', 'night_3_2']);
cellmateBlock(MORNING3_AT, MORNING3, ['morning_3_1', 'morning_3_2']);
cellmateBlock(ESCAPE_AT, ESCAPE, ['escape']);
kidBlock(KID_AT, KID, ['missionB_kid_1', 'missionB_kid_2']);
unknownABlock(MISSION_A_AT, MISSION_A, ['missionA_1', 'missionA_2', 'missionA_3']);
gangBlock(GANG_AT, GANG, ['missionB_1', 'missionB_2']);
unknownCBlock(MISSION_C_AT, MISSION_C, ['missionC_question_1']); // first line of the whole mission C dialogue
cookBlock(FINAL_AT, FINAL, ['map_mission_1', 'map_mission_2']);
const policeBlock = npcBlock('police/', (t) => /^\s*policeman\s*:/i.test(t));
policeBlock(POLICE_AT, POLICE, ['unauthenticated_toEnter_room']);          // police: دخول غرفة بلا إذن
policeBlock(POLICE_ACTION_AT, POLICE_ACTION, ['whenalert100%']);           // police_action: وصول الـ alert إلى 100
policeBlock(POLICE_WORKSHOP_AT, POLICE_WORKSHOP, ['workshop_work']);       // police_workshop: اعمل 30 ثانية أولاً
policeBlock(POLICE_AFTER_LEAVE_AT, POLICE_AFTER_LEAVE, ['ucantenterworkshopagain']); // police_after_leave: لا يمكنك الدخول مرة أخرى
const OPTIONS = MORNING1.slice(-2).map((t) => t.trim());
const KID_OPTIONS = KID.slice(-2).map((t) => t.trim());
const GANG_OPTIONS = GANG.slice(-2).map((t) => t.trim());
const MISSION_C_OPTIONS = MISSION_C.slice(1).map((t) => t.trim());

const CHOICE_AT = NIGHT2_AT - 2;
const KID_CHOICE_AT = GANG_AT - 2;
const GANG_CHOICE_AT = MISSION_C_AT - 2;
const MISSION_C_CHOICE_AT = MISSION_C_AT;

const FIGHT_AT = SENTENCES.length;
const FIGHT_B_AT = FIGHT_AT + 1;
const FIGHT_C_AT = FIGHT_B_AT + 1;
const REPLY_AT = FIGHT_C_AT + 1;
const KID_REPLY_AT = REPLY_AT + OPTIONS.length;
const MISSION_C_REPLY_AT = KID_REPLY_AT + KID_OPTIONS.length;
const KID_WAIT_AT = MISSION_C_REPLY_AT + MISSION_C_ANSWERS.length;
const KID_THANKS_AT = KID_WAIT_AT + 1;
const MISSION_C_DONE_AT = KID_THANKS_AT + 1;
const FINAL_LEAVE_AT = MISSION_C_DONE_AT + 1;

const LINES = [
  ...SENTENCES, '', '', '',
  ...OPTIONS.map((o) => 'Gustave: ' + o),
  ...KID_OPTIONS.map((o) => 'Gustave: ' + o),
  ...MISSION_C_ANSWERS,
  'unknown : P-please, Gustave... he is still hanging around the corner.',
  'unknown : Thank you, Gustave... I owe you one.',
  'unknown : Thanks for the wood, Gustave.',
  FINAL[FINAL.length - 1] ?? '',
];

const HOLD = [CHOICE_AT, KID_CHOICE_AT, GANG_CHOICE_AT, MISSION_C_CHOICE_AT, FINAL_CHOICE_AT, FIGHT_AT, FIGHT_B_AT, FIGHT_C_AT];
const STOPS = [
  MORNING1_AT,
  NIGHT2_AT,
  POLICE_AT,
  POLICE_ACTION_AT,
  KID_AT,
  GANG_AT,
  MISSION_C_AT,
  MISSION_A_AT,
  MISSION_A_END,
  FINAL_END,
  MORNING4_END,
  MORNING3_AT,
  NIGHT4_AT,
  ESCAPE_AT,
  ESCAPE_END,
   POLICE_ACTION_AT + POLICE_ACTION.length,
  POLICE_AFTER_LEAVE_AT,
];
const ends = (n) => STOPS.includes(n) || n > REPLY_AT;
const FIGHT_ENERGY = 70;
const MISSION_C_ENERGY = 70;

const ENV = {
  day: {
    sky: '#8ec9f5',
    fog: 'type: exponential; color: #bfe0f5; density: 0.0025',
    ambient: { color: '#ffffff', intensity: 1.4 },
    sun: { color: '#fff1c9', intensity: 2.0 },
    fill: { color: '#bcd7ff', intensity: 0.7 },
    cell: { color: '#ff9d47', intensity: 1.6 },
  },
  night: {
    sky: '#131826',
    fog: 'type: exponential; color: #111622; density: 0.007',
    ambient: { color: '#7a8fa6', intensity: 0.85 },
    sun: { color: '#ffecd2', intensity: 1.1 },
    fill: { color: '#38527a', intensity: 0.65 },
    cell: { color: '#ff9d47', intensity: 2.4 },
  },
};

/* -------------------------------------------------------------------------
   MISSIONS - built from MISSION_CONFIG (app/_utils/dayConversations.js).
   Label / text / cost / give / next of every mission are edited there, in one place.
   Keys are switched by setMission(key): from this page (deals / fights) and from
   useVRGameLoop (morning1 at day start, breakRock after the escape, escape after
   the rock is broken). If the spotlight (lightEffect) touches the player the
   current mission is rolled back to its start (checkpoint in useVRGameLoop).
   -------------------------------------------------------------------------*/
const MISSIONS = Object.fromEntries(
  Object.entries(MISSION_CONFIG).map(([id, c]) => [id, { id, label: c.label, text: c.text ?? '' }])
);

export default function VRScence() {
const [, touchInput] = useTouchInput();
const touch = true;
const [touchInventory, setTouchInventory] = useState(false);
const refs = Multiuserefnull({ NPC1pressE: false, energyref: 100 });
refs.onBarBroken = (bar) => {
  lastActionsRef.current.push(bar);
};

  const lastActionsRef = useRef([]);
  refs.lastDayActions=lastActionsRef;
  const [mapStatus, setMapStatus] = useState('loading');
  const [lowMemory, setLowMemory] = useState(null);
  const [intro, setIntro] = useState(false);
  const [pause, setPause] = useState(false);
  const [won, setWon] = useState(false);
  const pauseRef = useRef(false);
  const [interialtimer, setinterialtimer] = useState(60);
  const [phase, setPhase] = useState('night');
  

  const [lightLost, setLightLost] = useState(false);
 

  useEffect(() => {
    pauseRef.current = pause || intro || lightLost || won;
    if (pauseRef.current && document.pointerLockElement) document.exitPointerLock?.();
    refs.timerRef.current = interialtimer;
  }, [pause, interialtimer, intro, lightLost, won]);

  useEffect(() => { setLowMemory(graphicsMode() === 'low'); }, []);

  const [items, setItems] = useState([]);
  const itemsref = useRef([]);
  itemsref.current = items;

  const [chatStep, setChatStep] = useState(-1);
  useEffect(()=>{
    if(mapStatus==='ready'&&!new URLSearchParams(location.search).has('continue')) setChatStep(0);
  },[mapStatus]);
  const [npcList, setNpcList] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [sawOpen, setSawOpen] = useState(false);
  const [stash, setStash] = useState([]);
  const [stashOpen, setStashOpen] = useState(false);
  const [interactPrompt, setInteractPrompt] = useState('');
  refs.NPC1pressE.current = mapStatus!=='ready' || chatStep >= 0 || npcList || mapOpen || sawOpen || stashOpen || won;

  
  const stopVoice = () => {
    refs.voiceRef.current?.pause();
    refs.voiceRef.current = null;
    refs.voiceName.current = null;
  };
  /* `list` = one clip name or an array played one after another; a name with a folder ('kid/..') is under speechaudio/, otherwise Gustave/ */
  const playVoice = (list) => {
    const [name, ...rest] = [].concat(list);
    stopVoice();
    const a = makeAudio(encodeURI((name.includes('/') ? VOICE_ROOT : VOICE_DIR) + name + '.mp3'));
    a.onended = () => {
      if (refs.voiceRef.current !== a) return;
      refs.voiceName.current = null;
      if (rest.length) playVoice(rest);
    };
    refs.voiceRef.current = a;
    refs.voiceName.current = name;
    a.play().catch(() => {});
  };
  useEffect(() => {
    const v = refs.pendingVoice.current ?? VOICE[chatStep];
   refs.pendingVoice.current = null;
    if (v) { if ([].concat(v)[0] !== refs.voiceName.current) playVoice(v); }
    else if (chatStep < 0 || !HOLD.includes(chatStep)) stopVoice();
  }, [chatStep]);
  useEffect(() => stopVoice, []);

  const [dealerStock, setDealerStock] = useState(() => initialStock(getDealer(1)));

  const advanceChat = useCallback(() => {
    if (pauseRef.current) return;
    setChatStep((s) => {
      if (s < 0 || HOLD.includes(s)) return s;
      if (s === MISSION_A_AT + MISSION_A.length - 1) return FIGHT_AT;
      return ends(s + 1) ? -1 : s + 1;
    });
  }, []);

  useEffect(() => {
    // Pointer lock redirects desktop clicks to the scene.
    if (touch || chatStep < 0 || HOLD.includes(chatStep)) return;
    window.addEventListener('click', advanceChat);
    return () => window.removeEventListener('click', advanceChat);
  }, [touch, chatStep, advanceChat]);

  /* ---------- inventory: hold G + press the slot number to use an item ---------- */
  const activateItem = (key) => {
    if (refs.NPC1pressE.current) return;
    if (key === MAP_KEY) {
      setTouchInventory(false);
      setMapOpen(true);
      if (document.pointerLockElement) document.exitPointerLock();
    }
  };

  const closeMap = () => setMapOpen(false);

  /* ---------- saw minigame: green = 3 smooth wood, red = 3 scrap wood ---------- */
  const closeSaw = () => {
    setSawOpen(false);
  };

  const finishSaw = (result) => {
    const key = itemKey(result === 'green' ? 'wood' : 'scrap');
    setItems((p) => [...p, key, key, key]);
    refs.completeWork?.();
    closeSaw();
  };

  /* ---------- stash under the bed ---------- */
  const closeStash = () => {
    setStashOpen(false);
  };

  useEffect(() => {
    refs.openSawGame = () => {
      setSawOpen(true);
      if (document.pointerLockElement) document.exitPointerLock();
    };
    refs.openStash = () => setStashOpen(true);
    refs.winGame = () => {
      setWon(true);
      if (document.pointerLockElement) document.exitPointerLock();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (!m || e.repeat || refs.NPC1pressE.current) return;
      if (refs.inventoryref.current?.style.display !== 'grid') return;
      if (m[1] === '1' && itemsref.current.includes(MAP_KEY)) activateItem(MAP_KEY);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const [energy, setEnergy] = useState(100);
  const fighting = chatStep === FIGHT_AT || chatStep === FIGHT_B_AT || chatStep === FIGHT_C_AT;

/* ---- M: small mission map ---- */
const [miniMap, setMiniMap] = useState(false);
const miniMapBlocked = pause || intro || npcList || mapOpen || sawOpen || stashOpen || won || fighting || chatStep >= 0;
const miniMapBlockedRef = useRef(false);
miniMapBlockedRef.current = miniMapBlocked;

useEffect(() => {
  const onKey = (e) => {
    if (e.code !== 'KeyM' || e.repeat || miniMapBlockedRef.current) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    setMiniMap((v) => !v);
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}, []);

const getMapState = () => {
  const p = refs.walkref.current?.object3D;
  return {
    key: refs.activeMissionKeyRef.current,
    x: p?.position.x,
    z: p?.position.z,
    yaw: p?.rotation.y ?? 0,
    flags: { ...refs.dayFlags?.(), cellmate: refs.dealRef.current==='accepted' },
  };
};

  /* ---- mission HUD state ---- */
  const [currentMission, setCurrentMission] = useState(null);


  const setMission = (key) => {
    if(typeof refs.lockDayMarker==='function')key=refs.lockDayMarker(key);
    if (key === 'missionFinal' && !morning4Done.current) key = 'morning4';
    if (refs.activeMissionKeyRef.current === key) return;
    refs.activeMissionKeyRef.current = key;
    delete stepOf[key];
    const m = key==='dayComplete' ? {id:key,label:'Day complete',text:''} :
      key==='night3'||key==='night4'?{id:key,label:'Night '+key.slice(-1),text:''}:key ? (MISSIONS[key] ?? null) : null;
    refs.currentMissionRef.current = m;
    setCurrentMission(m);
  };

  const dismissLightLost = () => {
    if (refs.lightLostTimerRef.current) {
      clearTimeout(refs.lightLostTimerRef.current);
      refs.lightLostTimerRef.current = null;
    }
    setLightLost(false);
  };

  /* called by useVRGameLoop when lightEffect touches the player */
  const onLightHitPlayer = () => {
    setLightLost(true);
    if (refs.lightLostTimerRef.current) clearTimeout(refs.lightLostTimerRef.current);
    refs.lightLostTimerRef.current = setTimeout(() => {
      refs.lightLostTimerRef.current = null;
      setLightLost(false);
    }, 1800);
  };

  useEffect(() => () => {
    if (refs.lightLostTimerRef.current) clearTimeout(refs.lightLostTimerRef.current);
  }, []);

  refs.setEnergy = setEnergy;
  useEffect(() => {
    if (!fighting) return;
    const e = Math.max(0, refs.energyref.current - FIGHT_ENERGY);
    refs.energyref.current = e;
    setEnergy(e);
  }, [fighting]);

  const morningDone = useRef(false);
  const morning4Done = useRef(false);
  refs.morning4DoneRef = morning4Done;
  const night2Done = useRef(false);
  const dayRef = useRef(0); // current day number, written by useVRGameLoop (startDay / load)
  const seenTalks = useRef(new Set()); // dialogue keys already played once (saved with the game)
  refs.dayRef = dayRef;
  refs.seenTalksRef = seenTalks;
  refs.morningDoneRef = morningDone;
  refs.night2DoneRef = night2Done;
  refs.dealerStock = { get: () => dealerStock, set: setDealerStock };
  refs.stash = { get: () => stash, set: setStash };

  useEffect(() => {
    if (!intro && !refs.currentMissionRef.current) {
           setMission(phase === 'day' ? 'missionA' : 'night1');
    }
  }, [intro, phase]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('continue') === '1') {
      setIntro(false);
      morningDone.current = true;
      night2Done.current = true;
    }
  }, []);

  /* night N: play the dialogue DAY_CONVERSATIONS[N].night lists (night2, night3, night4, escape) once */
  const nightSeen = (k) => (k === 'night2' ? night2Done.current : seenTalks.current.has(k));
  useEffect(() => {
    if (phase !== 'night' || !morningDone.current) return;
    const n = dayRef.current + 1;
    const key = nightKeys(n).find((k) => NIGHT_AT[k] !== undefined && !nightSeen(k));
    if (!key) return;
    if (key === 'night2') night2Done.current = true;
    else seenTalks.current.add(key);
    setChatStep(NIGHT_AT[key]);
        if (MISSIONS['night' + n]) {
      refs.beforeNight.current = refs.activeMissionKeyRef.current;
      setMission('night' + n);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === 'day' && refs.activeMissionKeyRef.current?.startsWith('night')) setMission(refs.beforeNight.current);
  }, [phase]);

const missionBLocked = () => refs.missionRef.current !== 'won';

  const talk = (v) => {
    if (v === 'morning4') {
      if (morning4Done.current || !MORNING4.length) return;
      morning4Done.current = true;
      setMission('missionFinal');
      setChatStep(MORNING4_AT);
      return;
    }
    if (v === 'morning') {
      if (!morningDone.current || refs.dealRef.current==='refused') {
        morningDone.current = true;
        setChatStep(MORNING1_AT);
      } else if (MORNING3.length && talkOpen('cellmateDay3', dayRef.current) && !seenTalks.current.has('morning3')) {
        seenTalks.current.add('morning3');
        setChatStep(MORNING3_AT);
      }
      return;
    }
    if (v === 'missionA') {
      const m = refs.missionRef.current;
      if (refs.dealRef.current === 'accepted' && m !== 'won') {
        setChatStep(m === 'lost' ? FIGHT_AT : MISSION_A_AT);
      }
      return;
    }
    if (v === 'kid') {
      if (missionBLocked()) return;
      const d = refs.kidDealRef.current;
      const m = refs.missionBRef.current;
      if (m === 'failed') return;
            if (m === 'won') {
                if (!refs.kidPaidRef.current) {
          refs.kidPaidRef.current = true;
          settleMission('missionB');
          setMission(hudAfter('back_to_kid'));
        }
        setChatStep(KID_THANKS_AT);
      }
      else if (d === 'accepted') setChatStep(KID_WAIT_AT);
      else setChatStep(KID_AT);
      return;
    }
    if (v === 'gang') {
      if (missionBLocked()) return;
      const m = refs.missionBRef.current;
      if (refs.kidDealRef.current !== 'accepted' || !missionCan(MISSION_B_RULES, m, 'WIN')) return;
      setChatStep(m === 'lost' ? FIGHT_B_AT : GANG_AT);
      return;
    }
    if (v === 'police') {
      if (POLICE.length) setChatStep(POLICE_AT);
      return;
    }
    if (v === 'police_action') {
      if (POLICE_ACTION.length) setChatStep(POLICE_ACTION_AT);
      return;
    }

     if (v === 'police_workshop') {
      if (POLICE_WORKSHOP.length) setChatStep(POLICE_WORKSHOP_AT);
      return;
    }

    if (v === 'police_after_leave') {
  if (POLICE_AFTER_LEAVE.length) setChatStep(POLICE_AFTER_LEAVE_AT);
  return;
}

       if (v === 'missionC') {
      if (refs.missionRef.current !== 'won') return;
      if (refs.missionCRef.current === 'won') {
        setChatStep(MISSION_C_DONE_AT);
      } else {
        setChatStep(MISSION_C_CHOICE_AT);
      }
      return;
    }

    if (v === 'missionFinal') {
      if (itemsref.current.includes(MAP_KEY)) return;
      setChatStep(refs.missionFinalRef.current === 'lost' ? FIGHT_C_AT : FINAL_AT);
      return;
    }
    setChatStep(v);
  };

  // Called by the game loop when alertLevel hits 100
  const onPoliceAction = ({ progress_firstbar, progress_secondbar, resetBar1, resetBar2 }




) => {
    setChatStep(POLICE_ACTION.length ? POLICE_ACTION_AT : POLICE_AT);

    const lastAction = lastActionsRef.current.pop();

    const undoBar = { bar2: resetBar2, bar1: resetBar1 };
    const missions = {
      missionC: [refs.missionCRef, MISSION_C_RULES],
      missionB: [refs.missionBRef, MISSION_B_RULES],
      missionA: [refs.missionRef,  MISSION_A_RULES],
    };
    const penalize = ([ref, rules]) => {
      ref.current = missionSend(rules, ref.current, 'POLICE_PENALTY');
    };

    // Penalty: undo the last broken bar or last mission completed in game
    if (undoBar[lastAction]) return undoBar[lastAction]();
    if (missions[lastAction]) return penalize(missions[lastAction]);

    // Fallback: same priority as before (MIN_VALUE means "> 0")
    const bar = [
      [progress_secondbar, 100,              resetBar2],
      [progress_firstbar,  100,              resetBar1],
      [progress_secondbar, Number.MIN_VALUE, resetBar2],
      [progress_firstbar,  Number.MIN_VALUE, resetBar1],
    ].find(([p, min]) => p.current >= min);
    if (bar) return bar[2]();

    const m = Object.values(missions).find(([ref, rules]) => missionCan(rules, ref.current, 'POLICE_PENALTY'));
    if (m) penalize(m);
  };

  /* ---------- rewards / costs / next HUD step: all read from MISSION_CONFIG ---------- */
  const rewardKeys = (key) => (MISSION_CONFIG[key]?.give ?? []).flatMap(({ id, oneOf, qty = 1 }) => {
    const pick = oneOf ? oneOf[Math.floor(Math.random() * oneOf.length)] : id;
    return Array.from({ length: qty }, () => itemKey(pick));
  });
  const canPay = (key) => (MISSION_CONFIG[key]?.cost ?? []).every(({ id, qty = 1 }) => countOf(itemsref.current, itemKey(id)) >= qty);
  /* take the mission's cost (if pay) from the inventory, then give its reward */
  const settleMission = (key, pay = true) => {
    const cost = pay ? (MISSION_CONFIG[key]?.cost ?? []) : [];
    const give = rewardKeys(key);
    setItems((p) => {
      const next = [...p];
      cost.forEach(({ id, qty = 1 }) => {
        for (let n = 0; n < qty; n++) {
          const k = next.indexOf(itemKey(id));
          if (k >= 0) next.splice(k, 1);
        }
      });
      return [...next, ...give];
    });
  };
  const missionDone = (key) => {
    if (key === 'missionA') return refs.missionRef.current === 'won';
    if (key === 'missionB') return refs.missionBRef.current === 'won' || refs.missionBRef.current === 'failed';
    if (key === 'missionC') return refs.missionCRef.current === 'won';
    if (key === 'missionFinal') return itemsref.current.includes(MAP_KEY);
    return false;
  };
  /* HUD key to show after `key` finished: its `next`, skipping missions that are already done */
  const hudAfter = (key) => {
    let k = MISSION_CONFIG[key]?.next ?? null;
    for (let i = 0; k && missionDone(k) && i < 10; i++) k = MISSION_CONFIG[k]?.next ?? null;
    return k;
  };

  const endFight = (won) => {
    refs.missionRef.current = missionSend(MISSION_A_RULES, refs.missionRef.current, won ? 'WIN' : 'LOSE');
    if (won) {
      lastActionsRef.current.push('missionA');
      settleMission('missionA');
      setMission(hudAfter('missionA'));
    }
    setChatStep(-1);
  };

  const endFightB = (won) => {
    refs.missionBRef.current = missionSend(MISSION_B_RULES, refs.missionBRef.current, won ? 'WIN' : 'LOSE');
    if (won) {
      lastActionsRef.current.push('missionB');
      setMission(hudAfter('missionB'));
    }
    setChatStep(-1);
  };

  const endFightC = (won) => {
    refs.missionFinalRef.current = missionSend(
  MISSION_FINAL_RULES, refs.missionFinalRef.current, won ? 'WIN' : 'LOSE'
);
    if (won) {
      settleMission('missionFinal', false); // took it by force: reward only, no cost
      setMission(hudAfter('missionFinal'));
    }
    setChatStep(-1);
  };

  const pick = (i) => {
    refs.pendingVoice.current = i === 0 ? 'acceptmission' : 'rejectmission';
    refs.dealRef.current = missionSend(
  DEAL_RULES, refs.dealRef.current, i === 0 ? 'ACCEPT' : 'REFUSE'
);
    delete stepOf.missionA;
    setMission('missionA');
    setChatStep(REPLY_AT + i);
  };

  const pickKid = (i) => {
    refs.pendingVoice.current = i === 0 ? 'acceptmission' : 'rejectmission';
    refs.kidDealRef.current = missionSend(
  DEAL_RULES, refs.kidDealRef.current, i === 0 ? 'ACCEPT' : 'REFUSE'
);
        setMission(hudAfter('talk_to_kid'));
    setChatStep(KID_REPLY_AT + i);
  };

  const pickGang = (i) => {
    if (i === 0) {
      setChatStep(FIGHT_B_AT);
      return;
    }
    refs.missionBRef.current = missionSend(MISSION_B_RULES, refs.missionBRef.current, 'FAIL');
    setMission(hudAfter('missionB'));
    setChatStep(-1);
  };

const pickMissionC = (i) => {
  /* Gustave's picked line first, then unknown C's answer */
  const reply = (a) => {
    refs.pendingVoice.current = ['mission_C_option_' + (i + 1), a.clip];
    setChatStep(MISSION_C_REPLY_AT + a.at);
  };

  if (i < 2) {
    if (!canPay('missionC')) {
      reply(C_ANSWER.empty);
      return;
    }
    settleMission('missionC');
    const e = Math.max(0, refs.energyref.current - MISSION_C_ENERGY);
    refs.energyref.current = e;
    setEnergy(e);
   refs.missionCRef.current = missionSend(
  MISSION_C_RULES, refs.missionCRef.current, 'WIN'
);
    lastActionsRef.current.push('missionC');
    setMission(hudAfter('missionC'));
    reply(i === 0 ? C_ANSWER.lower : C_ANSWER.nice);
  } else {
    refs.missionCRef.current = missionSend(
  MISSION_C_RULES, refs.missionCRef.current, 'LOSE'
);
    reply(C_ANSWER.later);
  }
};

  /* final mission: has all the items -> [pay, force], otherwise -> [force, leave] */
  const hasFinalCost = () => FINAL_COST.every(({ id, qty }) => countOf(items, itemKey(id)) >= qty);

  const finalChoices = () => hasFinalCost()
    ? [{ id: 'pay', text: FINAL_PAY }, { id: 'force', text: FINAL_FORCE }]
    : [{ id: 'force', text: FINAL_FORCE }, { id: 'leave', text: FINAL_LEAVE }];

  const pickFinal = (i) => {
    const choice = finalChoices()[i]?.id;
    refs.pendingVoice.current = choice === 'force' ? 'final_mission_4' : choice === 'leave' ? 'final_mission_5' : null;
    if (choice === 'force') {
      setChatStep(FIGHT_C_AT);
      return;
    }
    if (choice === 'pay') {
      settleMission('missionFinal');
      refs.missionFinalRef.current = missionSend(
  MISSION_FINAL_RULES, refs.missionFinalRef.current, 'WIN'
);
      setMission(hudAfter('missionFinal'));
      setChatStep(-1);
      return;
    }
    if (choice === 'leave') setChatStep(FINAL_LEAVE_AT);
  };

  refs.questState = () => {
    const selection = chatStep === CHOICE_AT ? [OPTIONS,pick] :
      chatStep === KID_CHOICE_AT ? [KID_OPTIONS,pickKid] :
      chatStep === GANG_CHOICE_AT ? [GANG_OPTIONS,pickGang] :
      chatStep === MISSION_C_CHOICE_AT ? [MISSION_C_OPTIONS,pickMissionC] :
      chatStep === FINAL_CHOICE_AT ? [finalChoices().map(c=>c.text),pickFinal] : null;
    const dialogue = chatStep>=0 && !fighting && !pause && !lightLost;
    const line=selection ? SENTENCES[chatStep-(chatStep===MISSION_C_CHOICE_AT?0:1)] : LINES[chatStep];
    const work=/Saw Bar|Break Rock/.test(interactPrompt);
    const percent=refs.progressfillref.current?.style.height;
    return {
      items, height:1.52, modal:miniMapBlocked||touchInventory||lightLost||miniMap,
      fight:fighting, saw:sawOpen, work, miniMap, bagOpen:touchInventory,
      title:currentMission?.label || 'PRISON BREAK',
      info:phase.toUpperCase()+'    •    '+interialtimer+' s    •    Energy '+Math.round(energy),
      prompt:interactPrompt+(work&&percent?'   '+percent:''),
      introControls:chatStep===0, line:dialogue ? line||'Continue' : null, choices:dialogue ? selection?.[0] : null,
      pick:selection?.[1], continue:dialogue&&!selection?advanceChat:undefined,
      bag:()=>setTouchInventory(true),
      back:()=>{
        if(pause)setPause(false);
        else if(miniMap)setMiniMap(false);
        else if(touchInventory)setTouchInventory(false);
        else if(mapOpen)closeMap();
        else if(stashOpen)closeStash();
        else if(sawOpen)closeSaw();
        else if(npcList)refs.saveRef.current?.closeList();
        else if(lightLost)dismissLightLost();
        else if(!fighting)setPause(true);
      }
    };
  };
  useVRGameLoop(
    refs,
    itemsref,
    setItems,
    pauseRef,
    refs.timerRef,
    setPause,
    setinterialtimer,
    talk,
    setPhase,
    setNpcList,
    setInteractPrompt,
    onPoliceAction,
    onLightHitPlayer,
    setMission,
    touchInput
  );

    useEffect(() => {
    const scene = document.querySelector('a-scene');
    if (!scene) return;
    const e = ENV[phase];

    const setLight = (id, cfg) => {
      const el = document.getElementById(id);
      if (!el) return;
      Object.entries(cfg).forEach(([k, v]) => el.setAttribute('light', k, v));
    };

    const apply = () => {
      document.getElementById('env-sky')?.setAttribute('color', e.sky);
      scene.setAttribute('fog', e.fog);
      setLight('env-ambient', e.ambient);
      setLight('env-sun', e.sun);
      setLight('env-fill', e.fill);
      setLight('env-cell', e.cell);
    };

    if (scene.hasLoaded) apply();
    else scene.addEventListener('loaded', apply, { once: true });
    return () => scene.removeEventListener('loaded', apply);
  }, [phase]);

 useEffect(() => {
    const scene = document.querySelector('a-scene');
    if (!scene) return;
    if (intro) {
      const stop = () => scene.pause?.();
      if (scene.renderStarted) stop();
      else scene.addEventListener('renderstart', stop, { once: true });
      return () => scene.removeEventListener('renderstart', stop);
    }
    scene.play?.();
  }, [intro]);

  return (
    <div className={touch ? 'touch-game' : undefined} style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
      <MainComponents
       refs={refs}
       pauseRef={pauseRef}
       onMapStatus={setMapStatus}
      />
      <MissionMarker getState={getMapState} />
      {/* Cinematic Vignette */}
            <div
        className="game-vignette"
        style={{ opacity: phase === 'day' ? 0.3 : 1, transition: 'opacity 2.5s ease-in-out' }}
      />

      {/* Dynamic Night Atmosphere Filter */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 5,
          background: 'linear-gradient(180deg, rgba(10, 18, 42, 0.72) 0%, rgba(5, 8, 20, 0.85) 100%)',
          opacity: phase === 'night' ? 0.82 : 0,
          transition: 'opacity 2.5s ease-in-out',
        }}
      />

      {/* Reticle / Aim */}
      <Aim />

      {/* In-game contextual interaction prompt */}
      {interactPrompt && chatStep < 0 && !pause && !intro && !npcList && !mapOpen && !sawOpen && !stashOpen && !won && (
        <div className="interact-prompt">{touch ? interactPrompt.replace(/\[(?:E|Z)\]\s*/g, '') : interactPrompt.replaceAll("[E]","Right trigger").replaceAll("[Z]","Y")}</div>
      )}

      {/* NPC Dialogue & Choices */}
      {chatStep >= 0 && (
        chatStep === CHOICE_AT ? (
          <NpcChoice key="dealer" prompt={SENTENCES[CHOICE_AT - 1]} options={OPTIONS} onPick={pick} />
        ) : chatStep === KID_CHOICE_AT ? (
          <NpcChoice key="kid" prompt={SENTENCES[KID_CHOICE_AT - 1]} options={KID_OPTIONS} onPick={pickKid} />
        ) : chatStep === GANG_CHOICE_AT ? (
          <NpcChoice key="gang" prompt={SENTENCES[GANG_CHOICE_AT - 1]} options={GANG_OPTIONS} onPick={pickGang} />
        ) : chatStep === MISSION_C_CHOICE_AT ? (
          <NpcChoice key="missionC" prompt={SENTENCES[MISSION_C_CHOICE_AT]} options={MISSION_C_OPTIONS} onPick={pickMissionC} />
        ) : chatStep === FINAL_CHOICE_AT ? (
          <NpcChoice key="final" prompt={SENTENCES[FINAL_CHOICE_AT - 1]} options={finalChoices().map((c) => c.text)} onPick={pickFinal} />
        ) : chatStep === FIGHT_AT ? (
          <Fight touch={touch} key="fightA" enemy="UNKNOWN A" onEnd={endFight} />
        ) : chatStep === FIGHT_B_AT ? (
          <Fight touch={touch} key="fightB" enemy="CORNER GANG" onEnd={endFightB} />
        ) : chatStep === FIGHT_C_AT ? (
          <Fight touch={touch} key="fightC" enemy="COOK" onEnd={endFightC} />
        ) : (
          <NpcChat key={chatStep} sentence={LINES[chatStep]} onAdvance={advanceChat} />
        )
      )}

      {/* Thermometers for Action & Alert */}
      <Thermometer fillref={refs.progressfillref} color="#2ecc71" label="Progress" left={24} />
      <Thermometer fillref={refs.alertfillref} color="#e74c3c" label="Alert" left={66} />

      {/* Timer & Energy */}
      <Timer interialtimer={interialtimer} phase={phase} />
      {!intro && <Energy energy={energy} canSkip={phase === 'day' && energy <= 0} />}

      {/* Inventory Container */}
      <div id="inventory-container" ref={refs.inventoryref}
        style={touch ? { display: touchInventory ? 'grid' : 'none' } : undefined}>
        {touch && <button type="button" className="touch-button touch-inventory-close"
          onClick={() => setTouchInventory(false)}>Close inventory</button>}
        {items.map((url, index) => (
          touch && url === MAP_KEY ? (
            <button type="button" key={index} className="inv-slot touch-button" onClick={() => activateItem(url)}>
              <img id={`box-${index}`} src={url} alt="" />
              <span className="inv-slot-use">OPEN MAP</span>
            </button>
          ) : (
            <div key={index} className="inv-slot">
              <img id={`box-${index}`} src={url} alt="" />
              {!touch && index < 9 && <span className="inv-slot-key">{index + 1}</span>}
              {!touch && url === MAP_KEY && <span className="inv-slot-use">Left trigger</span>}
            </div>
          )
        ))}
      </div>

      {touch && mapStatus === 'ready' && !miniMapBlocked && !lightLost && !touchInventory && (
        <TouchControls input={touchInput} onPause={() => setPause(true)}
          buttons={[
            { label: 'Use', code: 'KeyE' },
            { label: 'Jump', code: 'Space' },
            { label: 'Run', code: 'ShiftLeft', toggle: true },
            { label: 'Rest', code: 'KeyZ' },
            { label: 'Inventory', action: () => setTouchInventory(true) },
            { label: 'Mission map', action: () => setMiniMap((open) => !open), pressed: miniMap },
          ]} />
      )}

      {/* Map viewer (opened with "use" on the map item) */}
      {mapOpen && <MapView onClose={closeMap} />}

      {sawOpen && <SawGame onFinish={finishSaw} onClose={closeSaw} />}

      {stashOpen && (
        <StashBox items={items} setItems={setItems} stash={stash} setStash={setStash} onClose={closeStash} />
      )}

      {won && <WinScreen />}

      {miniMap && !miniMapBlocked && <MissionMap getState={getMapState} />}

      {/* Trade List with Dealer */}
      {npcList && (
        <Dealer
          dealerId={1}
          items={items}
          setItems={setItems}
          stock={dealerStock}
          setStock={setDealerStock}
          onClose={() => refs.saveRef.current?.closeList()}
        />
      )}

      {/* Pause Menu */}
      <Menu
        pausevalue={pause}
        onContinue={() => setPause(false)}
        onSave={(slot) => refs.saveRef.current?.save(slot)}
        onLoad={(slot) => refs.saveRef.current?.load(slot)}
      />

      {/* Intro sequence */}
      {intro && mapStatus === 'ready' && lowMemory !== null && (
        <Intro
          onDone={() => {
            setIntro(false);
            if (touch) setChatStep(0);
            else setTimeout(() => setChatStep(0), 400);
          }}
        />
      )}

      {/* Smooth Loading Screen */}
      {mapStatus !== 'ready' && (
        <div className="loading-screen" style={{zIndex:2147483645}}>
          <div className="loading-title">PRISON BREAK</div>
          <div className="loading-bar">
            <div className="loading-bar-fill" />
          </div>
          {mapStatus === 'error' ? (
            <>
              <div className="loading-hint">Some assets could not load.</div>
              <button onClick={()=>location.reload()}>Retry</button>
              <button onClick={() => { window.location.href = '/'; }}>Main menu</button>
            </>
          ) : <div className="loading-hint">{mapStatus}</div>}
        </div>
      )}

{process.env.NODE_ENV !== 'production' && lowMemory === false && <EditMode />}
      <MissionHUD
        mission={currentMission}
        hidden={pause || intro || npcList || mapOpen || sawOpen || stashOpen || won || fighting}
        lightLost={lightLost}
        onDismissLost={dismissLightLost}
      />
    </div>
);
}
