/* Each mission has `steps` in order.
   A step with `need` is finished only when that flag (from useVRGameLoop -> refs.dayFlags) is true.
   A step without `need` is finished when the player gets within STEP_RADIUS metres of it.
   The last step stays until the mission itself changes. */
export const MAP_BOUNDS = { minX: -40, maxX: 45, minZ: -45, maxZ: 10 };
export const MAP_IMAGE = null;
export const STEP_RADIUS = 3;

const WORK  = { hint: '', x: 26.61, z: -12.11, need: 'worked' };      // E on the saw
const PLATE = { hint: '', x: 36.26, z: -33.80, need: 'plateTaken' };  // E on the plate
const CELLMATE = { hint: '', x: -12.72, z: -24.25, need: 'cellmate' }; // E on the cellmate

export const MISSION_LOCATIONS = {
  night1:       { label: 'Night 1',          steps: [] },
  night2:       { label: 'Night 2',          steps: [] },
  missionA:     { label: 'Mission A',        steps: [WORK, PLATE, CELLMATE, { hint: '', x: -28.65, z: -24.47 }] },
  talk_to_kid:  { label: 'Talk to Kid',      steps: [WORK, PLATE,{ hint: '', x: 18.67, z: -7.7 }] },
  missionC:     { label: 'Mission C',        steps: [ { hint: '', x: 16.08, z: -33.12 }] },
  missionB:     { label: 'Mission B',        steps: [WORK, PLATE, { hint: '', x: 8.32, z: -13.36 }] },
  back_to_kid:  { label: 'Back to Kid',      steps: [{ hint: '', x: 18.67, z: -7.7 }] },
  morning4: { label: 'Talk to Dealer', steps: [WORK, PLATE, {  hint : '' , x: -12.72, z: -24.25 }] },
  missionFinal: { label: 'Final Mission',    steps: [WORK, PLATE , {hint : '' ,  x: 36.26 ,  z: -33.80}]  },
  breakBars:    { label: 'Window Bars',      steps: [{hint : '' , x : null , y : null}] },
  breakRock:    { label: 'Spotlight & Rock', steps: [{hint : '' ,x : 7.64 , z : 6.76},{hint : '' , x : 10.63 , z : 5.22} ,{hint : '' ,x : 17.57 , z :  -2.97}, {hint : '' , x : 25.65 , z : -9.3} , {hint : '' , x : 35.31 , z : -1.96} , {hint : '' ,x : 41.17 , z : -9.32},  {hint : '' ,x : 30.52 , z : -18.01},{hint : '',x : 30.16 , z : -23.53} , {hint : '',x : 45.92 , z : -34.31}, {hint : '',x : 63.89 , z : -35.77}] },
  escape: { label: 'Escape', steps: [{ hint: '', x: 80, z: -35.2 }] },
};

/* current step of each mission (shared by the 3D marker and the minimap) */
export const stepOf = {};

export const stepAt = (key, x, z, flags) => {
  const steps = MISSION_LOCATIONS[key]?.steps ?? [];
  if (steps[0]===WORK){
    const next=steps.findIndex(loc=>!loc.need || !flags?.[loc.need]);
    stepOf[key]=next<0?steps.length-1:next;
    return steps[stepOf[key]]??null;
  }
  const i = Math.min(stepOf[key] ?? 0, Math.max(steps.length - 1, 0));
  const loc = steps[i];
  const valid = Number.isFinite(loc?.x) && Number.isFinite(loc?.z);
  const done = loc?.need ? !!flags?.[loc.need] : Math.hypot(loc?.x - x, loc?.z - z) < STEP_RADIUS;
  valid && done && i < steps.length - 1 && (stepOf[key] = i + 1);
  return valid ? loc : null;
};
