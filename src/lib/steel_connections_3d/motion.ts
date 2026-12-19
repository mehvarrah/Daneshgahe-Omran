import { smoothstep } from './catalog';
import type { PartCategory } from './types';

const STEP_TIME = 1.4;
const READING_TIME = 0.8;

function approach(value: number, target: number, delta: number): number {
  return value < target ? Math.min(value + delta, target) : Math.max(value - delta, target);
}

/** Fractional steps are the single source of truth for both forward and reverse assembly. */
export class AssemblyMotion {
  step: number;
  position: number;
  playing = false;
  private paused = false;
  private hold = 0;
  private stepRate = 1 / STEP_TIME;
  explosion = 0;
  looping = false;
  private destination: number | null = null;
  private direction = 1;

  constructor(readonly lastStep: number) {
    this.step = this.position = lastStep - 1;
  }

  get moving() {
    return this.playing || (!this.paused && this.position !== this.step)
      || this.looping || this.destination !== null;
  }

  private cancel() {
    this.playing = this.paused = this.looping = false;
    this.hold = 0;
    this.destination = null;
  }

  /** Force and deformation views are only meaningful on a seated joint. */
  assemble() {
    this.cancel();
    this.explosion = 0;
    this.step = this.position = this.lastStep - 1;
  }

  select(step: number, immediate = false) {
    this.cancel();
    this.explosion = 0;
    this.step = step;
    if (immediate) this.position = step;
    this.stepRate = Math.max(1, Math.abs(step - this.position)) / STEP_TIME;
  }

  togglePlay() {
    if (this.playing) {
      this.playing = false;
      this.paused = true;
      return;
    }
    if (!this.paused) {
      if (this.step >= this.lastStep - 1 || this.explosion > 0) this.select(0, true);
      this.cancel();
      this.hold = this.position === this.step ? READING_TIME : 0;
    }
    this.paused = false;
    this.playing = true;
  }

  explodeTo(value: number, animate: boolean) {
    this.cancel();
    this.step = this.position = this.lastStep - 1;
    if (animate && this.explosion !== value) {
      this.direction = value > this.explosion ? 1 : -1;
      this.destination = value;
    } else {
      this.explosion = value;
      this.direction = value === 1 ? -1 : 1;
    }
  }

  toggleLoop() {
    const start = !this.looping;
    this.cancel();
    this.looping = start;
    this.step = this.position = this.lastStep - 1;
    if (this.explosion === 1) this.direction = -1;
    if (this.explosion === 0) this.direction = 1;
  }

  advance(seconds: number) {
    if (this.paused || !this.moving) return;
    const wait = Math.min(this.hold, seconds);
    this.hold -= wait;
    seconds -= wait;
    if (seconds <= 0) return;
    if (this.looping || this.destination !== null) {
      const end = this.destination ?? (this.direction > 0 ? 1 : 0);
      this.explosion = approach(this.explosion, end, seconds / (this.looping ? 4.2 : 1.8));
      if (this.explosion === end) {
        this.destination = null;
        this.direction = end === 1 ? -1 : 1;
        if (this.looping) this.hold = 0.5;
      }
      return;
    }
    if (this.playing && this.position === this.step) {
      this.step++;
      this.stepRate = 1 / STEP_TIME;
    }
    const distance = Math.abs(this.position - this.step);
    this.position = approach(this.position, this.step, seconds * this.stepRate);
    if (this.playing && this.position === this.step) {
      this.hold = Math.max(0, READING_TIME - (seconds - distance / this.stepRate));
      if (this.step === this.lastStep) this.playing = false;
    }
  }
}

interface StagePart {
  category: PartCategory;
  appearStep: number;
  assembleStep: number;
}

/** Insert hardware after the member has landed; withdraw it first when scrubbing backwards. */
export function installationProgress(part: StagePart, position: number, sharesStep: boolean) {
  if (part.assembleStep === 0) return 1;
  const late = part.appearStep === part.assembleStep && (part.category === 'bolt' || part.category === 'weld');
  const elapsed = position - part.assembleStep + 1;
  return sharesStep ? (late ? smoothstep(0.52, 1, elapsed) : smoothstep(0, 0.52, elapsed))
    : smoothstep(0, 1, elapsed);
}
