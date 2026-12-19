import React from 'react';
import {TEXT} from '../config';
import {Hook, HOOK_DURATION} from './Hook';
import {Setup, SETUP_DURATION} from './Setup';
import {Task1Reply, TASK1_DURATION} from './Task1Reply';
import {Task2Appointments, TASK2_DURATION} from './Task2Appointments';
import {Task3Payments, TASK3_DURATION} from './Task3Payments';
import {Task4Reviews, TASK4_DURATION} from './Task4Reviews';
import {Task5Report, TASK5_DURATION} from './Task5Report';
import {Payoff, PAYOFF_DURATION} from './Payoff';
import {Cta, CTA_DURATION} from './Cta';

export type SceneDef = {id: string; C: React.FC; dur: number; vo: string; start: number};

/** Scene order. To retime to your voice-over, change each scene's *_DURATION constant in its file. */
const ORDER: Omit<SceneDef, 'start'>[] = [
  {id: 'hook', C: Hook, dur: HOOK_DURATION, vo: TEXT.hook.vo},
  {id: 'setup', C: Setup, dur: SETUP_DURATION, vo: TEXT.setup.vo},
  {id: 'task1', C: Task1Reply, dur: TASK1_DURATION, vo: TEXT.tasks[0].vo},
  {id: 'task2', C: Task2Appointments, dur: TASK2_DURATION, vo: TEXT.tasks[1].vo},
  {id: 'task3', C: Task3Payments, dur: TASK3_DURATION, vo: TEXT.tasks[2].vo},
  {id: 'task4', C: Task4Reviews, dur: TASK4_DURATION, vo: TEXT.tasks[3].vo},
  {id: 'task5', C: Task5Report, dur: TASK5_DURATION, vo: TEXT.tasks[4].vo},
  {id: 'payoff', C: Payoff, dur: PAYOFF_DURATION, vo: TEXT.payoff.vo},
  {id: 'cta', C: Cta, dur: CTA_DURATION, vo: TEXT.cta.vo},
];

let acc = 0;
export const SCENES: SceneDef[] = ORDER.map((s) => {
  const d = {...s, start: acc};
  acc += s.dur;
  return d;
});
export const TOTAL = acc;
