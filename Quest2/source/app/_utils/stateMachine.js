// app/_utils/stateMachine.js
import { can, send } from 'table-fsm';

// Mission refs start as null (also in old saves), but table-fsm needs a real state name.
export const missionCan  = (rules, state, event) => can(rules, state ?? 'idle', event);
export const missionSend = (rules, state, event) => send(rules, state ?? 'idle', event);

export const MISSION_A_RULES = {
  idle: { WIN: 'won', LOSE: 'lost' },
  lost: { WIN: 'won', LOSE: 'lost' },       // retry the fight
  won:  { POLICE_PENALTY: 'lost' },
};

export const MISSION_B_RULES = {
  idle:   { WIN: 'won', LOSE: 'lost', FAIL: 'failed' },
  lost:   { WIN: 'won', LOSE: 'lost', FAIL: 'failed' },
  won:    { POLICE_PENALTY: 'lost' },
  failed: {},                               // final: no way back
};

export const MISSION_C_RULES = {
  idle: { WIN: 'won', LOSE: 'lost' },
  lost: { WIN: 'won', LOSE: 'lost' },
  won:  { POLICE_PENALTY: 'idle' },
};

export const MISSION_FINAL_RULES = {
  idle: { WIN: 'won', LOSE: 'lost' },
  lost: { WIN: 'won', LOSE: 'lost' },
  won:  {},
};

export const DEAL_RULES = {
  idle:     { ACCEPT: 'accepted', REFUSE: 'refused' },
  refused:  { ACCEPT: 'accepted', REFUSE: 'refused' },
  accepted: {},
};
