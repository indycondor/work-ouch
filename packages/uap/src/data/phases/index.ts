// The 13 phases of the 2017 edition, in program order (BRD §3).
import type { Phase } from '../../domain/types';
import { prep } from './prep';
import { off1 } from './off1';
import { off2 } from './off2';
import { off3 } from './off3';
import { off4 } from './off4';
import { off5 } from './off5';
import { off6 } from './off6';
import { pre1 } from './pre1';
import { pre2 } from './pre2';
import { pre3 } from './pre3';
import { in1 } from './in1';
import { in2 } from './in2';
import { in3 } from './in3';

export const PHASES: Phase[] = [prep, off1, off2, off3, off4, off5, off6, pre1, pre2, pre3, in1, in2, in3];
