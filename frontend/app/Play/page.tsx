//@ts-nocheck
'use client'
import { useEffect, useRef, useState } from "react";
import Menu from '@/app/Menu/page.tsx';
import Aim from "../Components/aim/page.tsx";
import MainComponents from "@/app/Components/page.tsx";
import { useVRGameLoop } from "@/app/hooks/useVRGameLoop/page.ts";
import Timer from "@/app/hooks/timer/page.tsx";
import Thermometer from "@/app/Components/thermometer/page.tsx";
import NpcChat from "../Components/chatnpc/page.tsx";
import Dealer from "../Components/dealer/page.tsx";
import { getDealer, initialStock, itemKey } from "@/app/utils/dealer/page";
import Intro from "../Components/intro/page.tsx";
import NpcChoice from "../Components/chatchoice/page.tsx";
import Fight from "../Components/fight/page.tsx";
import DIALOGUES from "@/public/data/dialogues.json";
import POLICE_JSON from "@/public/data/policestatments.json";
import Energy from "../Components/energy/page.tsx";

const { intro: INTRO, night1: NIGHT1, morning1: MORNING1, night2: NIGHT2 } = DIALOGUES;
const MISSION_A = DIALOGUES['mission A'] ?? [];
const POLICE = POLICE_JSON.police ?? [];
const SENTENCES = [...INTRO, ...NIGHT1, ...MORNING1, ...NIGHT2, ...POLICE, ...MISSION_A];
const MORNING1_AT = INTRO.length + NIGHT1.length;
const NIGHT2_AT = MORNING1_AT + MORNING1.length;
const POLICE_AT = NIGHT2_AT + NIGHT2.length;
const MISSION_A_AT = POLICE_AT + POLICE.length;
const OPTIONS = MORNING1.slice(-2).map((t) => t.trim());
const CHOICE_AT = NIGHT2_AT - 2;
const FIGHT_AT = SENTENCES.length;
const REPLY_AT = FIGHT_AT + 1;
const LINES = [...SENTENCES, '', ...OPTIONS.map((o) => 'Gustave: ' + o)];
const STOPS = [MORNING1_AT, NIGHT2_AT, POLICE_AT, MISSION_A_AT, REPLY_AT + 1, REPLY_AT + 2];
const FIGHT_ENERGY = 70;

const ENV = {
  day: {
    sky: '#8ec9f5',
    fog: 'type: exponential; color: #bfe0f5; density: 0.0025',
    ambient: { color: '#ffffff', intensity: 1.4 },
    sun: { color: '#fff1c9', intensity: 2.0 },
    fill: { color: '#bcd7ff', intensity: 0.7 },
    cell: { color: '#ff9d47', intensity: 0.4 },
  },
  night: {
    sky: '#131826',
    fog: 'type: exponential; color: #111622; density: 0.007',
    ambient: { color: '#7a8fa6', intensity: 0.85 },
    sun: { color: '#ffecd2', intensity: 1.1 },
    fill: { color: '#38527a', intensity: 0.65 },
    cell: { color: '#ff9d47', intensity: 1.2 },
  },
};

export default function VRScence() {
  const refs = {
    walkref: useRef(null),
    camref: useRef(null),
    inventoryref: useRef(null),
    keyref: useRef(null),
    landref: useRef(null),
    saveRef: useRef(null),
    chooseref: useRef(null),
    solidbarref: useRef(null),
    solidbarref1: useRef(null),
    solidbarref2: useRef(null),
    rasptool: useRef(null),
    brokensolidref: useRef(null),
    brokensolidref1: useRef(null),
    progressfillref: useRef(null),
    alertfillref: useRef(null),
    roperef: useRef(null),
    coverref: useRef(null),
    chairref1: useRef(null),
    chairref2: useRef(null),
    chairref3: useRef(null),
    npcref: useRef(null),
    NPC1pressE: useRef(false),
    npcpoliceref: useRef(null),
    npcsetref: useRef(null),
    celldoorref: useRef(null),
    sleepref: useRef(null),
    buildingdoorref: useRef(null),
    idlesetref: useRef(null),
    dealRef: useRef(null),
    missionRef: useRef(null),
    energyref: useRef(100)
  };

  const [loading, setLoading] = useState(true);
  const [intro, setIntro] = useState(true);
  const [pause, setPause] = useState(false);
  const pauseRef = useRef(false);
  const [interialtimer, setinterialtimer] = useState(30);
  const [phase, setPhase] = useState<'day' | 'night'>('night');
  const timerRef = useRef(null);

  useEffect(() => {
    pauseRef.current = pause || intro;
    timerRef.current = interialtimer;
  }, [pause, interialtimer, intro]);

  // Loading screen fade out once scene initializes
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1400);
    return () => clearTimeout(timer);
  }, []);

  const [items, setItems] = useState<string[]>([]);
  const itemsref = useRef([]);
  itemsref.current = items;

  const [chatStep, setChatStep] = useState(-1);
  const [npcList, setNpcList] = useState(false);
  const [interactPrompt, setInteractPrompt] = useState('');
  refs.NPC1pressE.current = chatStep >= 0 || npcList;

  const [dealerStock, setDealerStock] = useState<string[]>(() => initialStock(getDealer(1)));

  useEffect(() => {
    const next = () => {
      if (pauseRef.current) return;
      setChatStep((s) => (s < 0 ? -1 : s === CHOICE_AT || s === FIGHT_AT ? s : STOPS.includes(s + 1) ? -1 : s + 1));
    };
    window.addEventListener('click', next);
    return () => window.removeEventListener('click', next);
  }, []);

  const [energy, setEnergy] = useState(100);
  const fighting = chatStep === FIGHT_AT;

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
  const night2Done = useRef(false);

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
    }
  }, [phase]);

  const talk = (v) => {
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
    if (v === 'police') {
      if (POLICE.length) setChatStep(POLICE_AT);
      return;
    }
    setChatStep(v);
  };

  const endFight = (won) => {
    refs.missionRef.current = won ? 'won' : 'lost';
    if (won) setItems((p) => [...p, itemKey('tobacco')]);
    setChatStep(-1);
  };

  const pick = (i) => {
    refs.dealRef.current = i === 0 ? 'accepted' : 'refused';
    setChatStep(REPLY_AT + i);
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
    setInteractPrompt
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

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'fixed', top: 0, left: 0, overflow: 'hidden' }}>
      <MainComponents
        walkref={refs.walkref}
        camref={refs.camref}
        inventoryref={refs.inventoryref}
        landref={refs.landref}
        chooseref={refs.chooseref}
        solidbarref={refs.solidbarref}
        solidbarref1={refs.solidbarref1}
        solidbarref2={refs.solidbarref2}
        rasptool={refs.rasptool}
        brokensolidref={refs.brokensolidref}
        brokensolidref1={refs.brokensolidref1}
        roperef={refs.roperef}
        coverref={refs.coverref}
        chairref1={refs.chairref1}
        chairref2={refs.chairref2}
        chairref3={refs.chairref3}
        npcref={refs.npcref}
        npcpoliceref={refs.npcpoliceref}
        npcsetref={refs.npcsetref}
        celldoorref={refs.celldoorref}
        sleepref={refs.sleepref}
        buildingdoorref={refs.buildingdoorref}
        idlesetref={refs.idlesetref}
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
          mixBlendMode: 'multiply',
          opacity: phase === 'night' ? 0.82 : 0,
          transition: 'opacity 2.5s ease-in-out',
        }}
      />

      {/* Reticle / Aim */}
      <Aim />

      {/* In-game contextual interaction prompt */}
      {interactPrompt && chatStep < 0 && !pause && !intro && !npcList && (
        <div className="interact-prompt">{interactPrompt}</div>
      )}

      {/* NPC Dialogue & Choices */}
      {chatStep >= 0 && (
        chatStep === CHOICE_AT ? (
          <NpcChoice prompt={SENTENCES[CHOICE_AT - 1]} options={OPTIONS} onPick={pick} />
        ) : chatStep === FIGHT_AT ? (
          <Fight enemy="UNKNOWN A" onEnd={endFight} />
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
          <img key={index} id={`box-${index}`} src={url} alt="" />
        ))}
      </div>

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
        onSave={() => refs.saveRef.current?.save()}
        onLoad={() => refs.saveRef.current?.load()}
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
    </div>
  );
}
