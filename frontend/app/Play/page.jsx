'use client'
import { useEffect, useRef, useState } from "react";
import Menu from '@/app/Menu/page.jsx';
import Aim from "../Components/aim/page.jsx";
import MainComponents from "@/app/Components/page.jsx";
import { useVRGameLoop } from "@/app/hooks/useVRGameLoop/page.js";
import Timer from "@/app/hooks/timer/page.jsx";
import Thermometer from "@/app/Components/thermometer/page.jsx";
import NpcChat from "../Components/chatnpc/page.jsx";
import Dealer from "../Components/dealer/page.jsx";
import { getDealer, initialStock, itemKey, countOf } from "@/app/utils/dealer/page";
import Intro from "../Components/intro/page.jsx";
import NpcChoice from "../Components/chatchoice/page.jsx";
import Fight from "../Components/fight/page.jsx";
import MapView from "../Components/mapview/page.jsx";
import DIALOGUES from "@/public/data/dialogues.json";
import POLICE_JSON from "@/public/data/policestatments.json";
import Energy from "../Components/energy/page.jsx";
import { Multiuserefnull } from "multi-useref";
import EditMode from "../Components/editmode/page.jsx";
import MissionHUD from "../Components/missionhud/page.jsx";
import { makeAudio } from "@/app/utils/settings";
import { DAY_CONVERSATIONS } from "@/app/utils/dayConversations";

const { night1: NIGHT1, morning1: MORNING1, night2: NIGHT2 } = DIALOGUES;
const INTRO = [DIALOGUES.intro.join(' ')]; // the whole intro as one block
const stripNote = (t) => t.replace(/\s*\(random item\)/gi, '');
const KID = (DIALOGUES.morning2 ?? []).map(stripNote);
const GANG = DIALOGUES['mission B'] ?? [];
const MISSION_C_ANSWERS = (DIALOGUES['unknown C answers'] ?? []).map((t) => t.trim());
const MISSION_C = DIALOGUES['mission C'] ?? [];
const MISSION_A = DIALOGUES['mission A'] ?? [];
const FINAL = DIALOGUES['final mission'] ?? [];
const MORNING4 = DIALOGUES.morning4 ?? [];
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
const FINAL_CHOICE_AT = FINAL_END - 2;
const FINAL_COST = [{ id: 'wood', qty: 3 }, { id: 'toothpaste', qty: 3 }, { id: 'tobacco', qty: 2 }] ;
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
const KID_WAIT_AT = MISSION_C_REPLY_AT + MISSION_C_OPTIONS.length;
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
   POLICE_ACTION_AT + POLICE_ACTION.length,
  POLICE_AFTER_LEAVE_AT,
];
const ends = (n) => STOPS.includes(n) || n > REPLY_AT;
const KID_REWARDS = ['razor', 'wood', 'tobacco'] ;
const FIGHT_ENERGY = 70;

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
   MISSIONS - fill in `text` for each mission to show what the player must do.
   Each `text` is intentionally left empty so you can fill it in later
   (the HUD card shows only the label until a text is written).
   Keys are switched by setMission(key): from this page (deals / fights) and from
   useVRGameLoop (morning1 at day start, breakRock after the escape, escape after
   the rock is broken). If the spotlight (lightEffect) touches the player the
   current mission is rolled back to its start (checkpoint in useVRGameLoop).
   -------------------------------------------------------------------------*/
const MISSIONS = {
  night1: {
    id: 'night1',
    label: 'Night 1',
    text: '',
  },
  morning1: {
    id: 'morning1',
    label: 'Morning 1',
    text: '',
  },
  missionA: {
    id: 'missionA',
    label: 'Mission A',
    text: '',
  },
  night2: {
    id: 'night2',
    label: 'Night 2',
    text: '',
  },
  missionB: {
    id: 'missionB',
    label: 'Mission B',
    text: '',
  },
  missionC: {
    id: 'missionC',
    label: 'Mission C',
    text: '',
  },
  missionFinal: {
    id: 'missionFinal',
    label: 'Final Mission',
    text: '',
  },
  breakBars: {
    id: 'breakBars',
    label: 'Window Bars',
    text: '',
  },
  breakRock: {
    id: 'breakRock',
    label: 'Spotlight & Rock',
    text: '',
  },
  escape: {
    id: 'escape',
    label: 'Escape',
    text: '',
  },
};

export default function VRScence() {
const refs = Multiuserefnull({ NPC1pressE: false, energyref: 100 });
refs.onBarBroken = (bar) => {
  lastActionsRef.current.push(bar);
};

  const lastActionsRef = useRef([]);
  const [loading, setLoading] = useState(true);
  const [intro, setIntro] = useState(true);
  const [pause, setPause] = useState(false);
  const pauseRef = useRef(false);
  const [interialtimer, setinterialtimer] = useState(60);
  const [phase, setPhase] = useState('night');
  const timerRef = useRef(null);

  const [lightLost, setLightLost] = useState(false);
  const lightLostTimerRef = useRef(null);

  useEffect(() => {
    pauseRef.current = pause || intro || lightLost;
    timerRef.current = interialtimer;
  }, [pause, interialtimer, intro, lightLost]);

  // Loading screen fade out once scene initializes
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1400);
    return () => clearTimeout(timer);
  }, []);

  const [items, setItems] = useState([]);
  const itemsref = useRef([]);
  itemsref.current = items;

  const [chatStep, setChatStep] = useState(-1);
  const [npcList, setNpcList] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [interactPrompt, setInteractPrompt] = useState('');
  refs.NPC1pressE.current = chatStep >= 0 || npcList || mapOpen;

  /* Gustave voice: a clip per voiced line; picked options set pendingVoice before changing the step */
  const voiceRef = useRef(null);
  const voiceName = useRef(null);
  const pendingVoice = useRef(null);
  const stopVoice = () => {
    voiceRef.current?.pause();
    voiceRef.current = null;
    voiceName.current = null;
  };
  const playVoice = (name) => {
    stopVoice();
    const a = makeAudio(encodeURI((name.startsWith(CELLMATE_DIR) || name.startsWith(DEALER_DIR) ? VOICE_ROOT : VOICE_DIR) + name + '.mp3'));
    a.onended = () => { if (voiceRef.current === a) voiceName.current = null; };
    voiceRef.current = a;
    voiceName.current = name;
    a.play().catch(() => {});
  };
  useEffect(() => {
    const v = pendingVoice.current ?? VOICE[chatStep];
    pendingVoice.current = null;
    if (v) { if (v !== voiceName.current) playVoice(v); }
    else if (chatStep < 0 || !HOLD.includes(chatStep)) stopVoice();
  }, [chatStep]);
  useEffect(() => stopVoice, []);

  const [dealerStock, setDealerStock] = useState(() => initialStock(getDealer(1)));

  useEffect(() => {
    const next = () => {
      if (pauseRef.current) return;
      setChatStep((s) => {
        if (s < 0) return -1;
        if (HOLD.includes(s)) return s;
        if (s === MISSION_A_AT + MISSION_A.length - 1) return FIGHT_AT;
        if (ends(s + 1)) return -1;
        return s + 1;
      });
    };
    window.addEventListener('click', next);
    return () => window.removeEventListener('click', next);
  }, []);

  /* ---------- inventory: hold G + press the slot number to use an item ---------- */
  const activateItem = (key) => {
    if (refs.NPC1pressE.current) return;
    if (key === MAP_KEY) {
      setMapOpen(true);
      if (document.pointerLockElement) document.exitPointerLock();
    }
  };

  const closeMap = () => {
    setMapOpen(false);
    const canvas = document.querySelector('a-scene canvas');
    if (canvas && document.pointerLockElement !== canvas) {
      const r = canvas.requestPointerLock();
      if (r && r.catch) r.catch(() => {});
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
      if (!m || e.repeat || refs.NPC1pressE.current) return;
      if (refs.inventoryref.current?.style.display !== 'grid') return;
      const key = itemsref.current[Number(m[1]) - 1];
      if (key) activateItem(key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const [energy, setEnergy] = useState(100);
  const fighting = chatStep === FIGHT_AT || chatStep === FIGHT_B_AT || chatStep === FIGHT_C_AT;

  /* ---- mission HUD state ---- */
  const [currentMission, setCurrentMission] = useState(null);
  const currentMissionRef = useRef(null);

  const setMission = (key) => {
    if (key === 'missionFinal' && !morning4Done.current) key = 'morning4';
    if (refs.activeMissionKeyRef.current === key) return;
    refs.activeMissionKeyRef.current = key;
    const m = key ? (MISSIONS[key] ?? null) : null;
    currentMissionRef.current = m;
    setCurrentMission(m);
  };

  const dismissLightLost = () => {
    if (lightLostTimerRef.current) {
      clearTimeout(lightLostTimerRef.current);
      lightLostTimerRef.current = null;
    }
    setLightLost(false);
  };

  /* called by useVRGameLoop when lightEffect touches the player */
  const onLightHitPlayer = () => {
    setLightLost(true);
    if (lightLostTimerRef.current) clearTimeout(lightLostTimerRef.current);
    lightLostTimerRef.current = setTimeout(() => {
      lightLostTimerRef.current = null;
      setLightLost(false);
    }, 1800);
  };

  useEffect(() => () => {
    if (lightLostTimerRef.current) clearTimeout(lightLostTimerRef.current);
  }, []);

  refs.currentMissionRef = currentMissionRef;
  refs.setEnergy = setEnergy;
  useEffect(() => {
    if (phase === 'day') {
      refs.energyref.current = 100;
      setEnergy(100);
    }
  }, [phase]);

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
  refs.morningDoneRef = morningDone;
  refs.night2DoneRef = night2Done;
  refs.dealerStock = { get: () => dealerStock, set: setDealerStock };

  useEffect(() => {
    if (!intro && !currentMissionRef.current) {
      setMission(phase === 'day' ? 'morning1' : 'night1');
    }
  }, [intro, phase]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('continue') === '1') {
      setIntro(false);
      morningDone.current = true;
      night2Done.current = true;
    }
  }, []);

  useEffect(() => {
    if (phase === 'night' && morningDone.current && !night2Done.current) {
      night2Done.current = true;
      setChatStep(NIGHT2_AT);
      setMission('night2');
    }
  }, [phase]);

const missionBLocked = () => refs.missionRef.current !== 'won';

  const talk = (v) => {
    if (v === 'morning4') {
      if (morning4Done.current || !MORNING4.length) return;
      morning4Done.current = true;
      if (refs.activeMissionKeyRef.current === 'morning4') setMission('missionFinal');
      setChatStep(MORNING4_AT);
      return;
    }
    if (v === 'morning') {
      if (!morningDone.current) {
        morningDone.current = true;
        setChatStep(MORNING1_AT);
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
      if (m === 'won') setChatStep(KID_THANKS_AT);
      else if (d === 'accepted') setChatStep(KID_WAIT_AT);
      else setChatStep(KID_AT);
      return;
    }
    if (v === 'gang') {
      if (missionBLocked()) return;
      const m = refs.missionBRef.current;
      if (refs.kidDealRef.current !== 'accepted' || m === 'won' || m === 'failed') return;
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
    // Show police_action dialogue
    if (POLICE_ACTION.length) setChatStep(POLICE_ACTION_AT);
    else setChatStep(POLICE_AT);

    // Penalty: undo the last broken bar or last mission completed in game
    const lastAction = lastActionsRef.current.pop();

    if (lastAction === 'bar2') {
      resetBar2();
    } else if (lastAction === 'bar1') {
      resetBar1();
    } else if (lastAction === 'missionC') {
      refs.missionCRef.current = null;
    } else if (lastAction === 'missionB') {
      refs.missionBRef.current = 'lost';
    } else if (lastAction === 'missionA') {
      refs.missionRef.current = 'lost';
    } else {
      // Fallback: undo any completed bar or mission
      if (progress_secondbar.current >= 100) {
        resetBar2();
      } else if (progress_firstbar.current >= 100) {
        resetBar1();
      } else if (progress_secondbar.current > 0) {
        resetBar2();
      } else if (progress_firstbar.current > 0) {
        resetBar1();
      } else if (refs.missionCRef.current === 'won') {
        refs.missionCRef.current = null;
      } else if (refs.missionBRef.current === 'won') {
        refs.missionBRef.current = 'lost';
      } else if (refs.missionRef.current === 'won') {
        refs.missionRef.current = 'lost';
      }
    }
  };

  const endFight = (won) => {
    refs.missionRef.current = won ? 'won' : 'lost';
    if (won) {
      lastActionsRef.current.push('missionA');
      setItems((p) => [...p, itemKey('tobacco')]);
      setMission(phase === 'day' ? 'missionB' : 'night2');
    }
    setChatStep(-1);
  };

  const endFightB = (won) => {
    refs.missionBRef.current = won ? 'won' : 'lost';
    if (won) {
      lastActionsRef.current.push('missionB');
      setItems((p) => [...p, itemKey(KID_REWARDS[Math.floor(Math.random() * KID_REWARDS.length)])]);
      setMission(
        refs.missionCRef.current !== 'won'
          ? 'missionC'
          : (!itemsref.current.includes(MAP_KEY) ? 'missionFinal' : 'breakBars')
      );
    }
    setChatStep(-1);
  };

  const endFightC = (won) => {
    refs.missionFinalRef.current = won ? 'won' : 'lost';
    if (won) {
      setItems((p) => [...p, MAP_KEY]);
      setMission('breakBars');
    }
    setChatStep(-1);
  };

  const pick = (i) => {
    pendingVoice.current = i === 0 ? 'acceptmission' : 'rejectmission';
    refs.dealRef.current = i === 0 ? 'accepted' : 'refused';
    if (i === 0) setMission('missionA');
    setChatStep(REPLY_AT + i);
  };

  const pickKid = (i) => {
    pendingVoice.current = i === 0 ? 'acceptmission' : 'rejectmission';
    refs.kidDealRef.current = i === 0 ? 'accepted' : 'refused';
    if (i === 0) setMission('missionB');
    setChatStep(KID_REPLY_AT + i);
  };

  const pickGang = (i) => {
    if (i === 0) {
      setChatStep(FIGHT_B_AT);
      return;
    }
    refs.missionBRef.current = 'failed';
    setMission(
      refs.missionCRef.current !== 'won'
        ? 'missionC'
        : (!itemsref.current.includes(MAP_KEY) ? 'missionFinal' : 'breakBars')
    );
    setChatStep(-1);
  };

const pickMissionC = (i) => {
  pendingVoice.current = 'mission_C_option_' + (i + 1);
  const wood = itemKey('wood');
  let answer = 2;

  if (i < 2) {
    if (!items.includes(wood)) {
      setChatStep(MISSION_C_REPLY_AT);
      return;
    }
    setItems((p) => {
      const k = p.indexOf(wood);
      return k < 0 ? p : [...p.slice(0, k), ...p.slice(k + 1), itemKey('razor')];
    });
    answer = 1;
    refs.missionCRef.current = 'won';
    lastActionsRef.current.push('missionC');
    setMission(!itemsref.current.includes(MAP_KEY) ? 'missionFinal' : 'breakBars');
  } else {
    refs.missionCRef.current = 'lost';
  }

  setChatStep(MISSION_C_REPLY_AT + answer);
};

  /* final mission: has all the items -> [pay, force], otherwise -> [force, leave] */
  const hasFinalCost = () => FINAL_COST.every(({ id, qty }) => countOf(items, itemKey(id)) >= qty);

  const finalChoices = () => hasFinalCost()
    ? [{ id: 'pay', text: FINAL_PAY }, { id: 'force', text: FINAL_FORCE }]
    : [{ id: 'force', text: FINAL_FORCE }, { id: 'leave', text: FINAL_LEAVE }];

  const pickFinal = (i) => {
    const choice = finalChoices()[i]?.id;
    pendingVoice.current = choice === 'force' ? 'final_mission_4' : choice === 'leave' ? 'final_mission_5' : null;
    if (choice === 'force') {
      setChatStep(FIGHT_C_AT);
      return;
    }
    if (choice === 'pay') {
      setItems((p) => {
        const next = [...p];
        FINAL_COST.forEach(({ id, qty }) => {
          for (let n = 0; n < qty; n++) {
            const k = next.indexOf(itemKey(id));
            if (k >= 0) next.splice(k, 1);
          }
        });
        return [...next, MAP_KEY];
      });
      refs.missionFinalRef.current = 'won';
      setMission('breakBars');
      setChatStep(-1);
      return;
    }
    if (choice === 'leave') setChatStep(FINAL_LEAVE_AT);
  };

  useVRGameLoop(
    refs,
    itemsref,
    setItems,
    pauseRef,
    timerRef,
    setPause,
    setinterialtimer,
    talk,
    setPhase,
    setNpcList,
    setInteractPrompt,
    onPoliceAction,
    onLightHitPlayer,
    setMission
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
    <div style={{ width: '100vw', height: '100vh', position: 'fixed', top: 0, left: 0, overflow: 'hidden' }}>
      <MainComponents
       refs = {refs}
      />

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
      {interactPrompt && chatStep < 0 && !pause && !intro && !npcList && !mapOpen && (
        <div className="interact-prompt">{interactPrompt}</div>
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
          <Fight key="fightA" enemy="UNKNOWN A" onEnd={endFight} />
        ) : chatStep === FIGHT_B_AT ? (
          <Fight key="fightB" enemy="CORNER GANG" onEnd={endFightB} />
        ) : chatStep === FIGHT_C_AT ? (
          <Fight key="fightC" enemy="COOK" onEnd={endFightC} />
        ) : (
          <NpcChat sentence={LINES[chatStep]} />
        )
      )}

      {/* Thermometers for Action & Alert */}
      <Thermometer fillref={refs.progressfillref} color="#2ecc71" label="Progress" left={24} />
      <Thermometer fillref={refs.alertfillref} color="#e74c3c" label="Alert" left={66} />

      {/* Timer & Energy */}
      <Timer interialtimer={interialtimer} phase={phase} />
      {!intro && <Energy energy={energy} canSkip={phase === 'day' && energy <= 0} />}

      {/* Inventory Container */}
      <div id="inventory-container" ref={refs.inventoryref}>
        {items.map((url, index) => (
          <div key={index} className="inv-slot">
            <img id={`box-${index}`} src={url} alt="" />
            {index < 9 && <span className="inv-slot-key">{index + 1}</span>}
            {url === MAP_KEY && <span className="inv-slot-use">[{index + 1}] USE</span>}
          </div>
        ))}
      </div>

      {/* Map viewer (opened with "use" on the map item) */}
      {mapOpen && <MapView onClose={closeMap} />}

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
      {intro && (
        <Intro
          onDone={() => {
            setIntro(false);
            setTimeout(() => setChatStep(0), 400);
          }}
        />
      )}

      {/* Smooth Loading Screen */}
      {loading && (
        <div className="loading-screen" style={{ opacity: loading ? 1 : 0, pointerEvents: loading ? 'all' : 'none' }}>
          <div className="loading-title">PRISON BREAK</div>
          <div className="loading-bar">
            <div className="loading-bar-fill" />
          </div>
          <div className="loading-hint">PREPARING ESCAPE...</div>
        </div>
      )}

{<EditMode />}
      <MissionHUD
        mission={currentMission}
        hidden={pause || intro || npcList || mapOpen || fighting}
        lightLost={lightLost}
        onDismissLost={dismissLightLost}
      />
    </div>
);
}