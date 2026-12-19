import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { advance, duration, freshRun, nextStroke, stations, strokeDuration, validRun, type Run, type Station } from '../../lib/soil_lab/experiments';
import { cupProgress } from '../../lib/soil_lab/advanced';
import { Laboratory } from './scene';

type Progress = Record<Station, Run>;
const key = 'omran.soil-lab.v1';
function initial(): Progress {
  let records: Partial<Progress> = {};
  try { records = JSON.parse(localStorage.getItem(key) || '{}') ?? {}; } catch { /* Private browsing. */ }
  return Object.fromEntries(stations.map(id => [id, validRun(id, records[id]!) ? records[id] : freshRun(id)])) as Progress;
}

export type Page = 'run' | 'tools' | 'book';
export function useLab() {
  const mount = useRef<HTMLDivElement>(null);
  const markers = useRef<HTMLDivElement>(null);
  const scene = useRef<Laboratory | null>(null);
  const [runs, setRuns] = useState(initial);
  const [section, setSection] = useState(0);
  const [id, setId] = useState<Station | null>(null);
  const [tool, setTool] = useState<number | null>(null);
  const [page, setPage] = useState<Page>('run');
  const [motion, setMotion] = useState<'idle' | 'moving' | 'paused'>('idle');
  const [p, setP] = useState(0);
  const elapsed = useRef(0);
  const singleBlow = useRef(false);
  const [attempt, retry] = useState(0);
  const [ready, setReady] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [saved, setSaved] = useState(true);
  const busy = motion !== 'idle';
  const [pins, setPins] = useState(true);
  const run = id ? runs[id] : null;

  function stop() {
    singleBlow.current = false;
    elapsed.current = 0;
    setP(0);
    setMotion('idle');
  }
  function visit(next: Station | null) {
    if (busy && id) scene.current?.setRun(id, runs[id], 0);
    stop();
    setId(next);
    setPage('run');
    setTool(null);
    setPins(true);
  }
  function show(next: Page, index: number | null = null) {
    if (busy) return;
    setPage(next);
    setTool(index);
    if (next === 'tools') setPins(true);
  }
  function update(value: Run) {
    if (id) setRuns(prev => ({ ...prev, [id]: value }));
  }
  function finish() {
    if (id && run) update(advance(id, run));
    stop();
  }
  function hold(at: number) {
    elapsed.current = at;
    setP(at);
    if (id && run) scene.current?.setRun(id, run, at);
    setMotion('paused');
  }
  function strikeEnd(start: number) {
    if (id !== 'atterberg' || !run) return nextStroke(start);
    const { blows, n } = cupProgress(run.step, start);
    return Math.min(1, (blows + 1) / n);
  }
  function strike() {
    const end = strikeEnd(elapsed.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (end === 1) finish();
      else hold(end);
    } else {
      singleBlow.current = true;
      setMotion('moving');
    }
  }
  function scrub(value: number) {
    if (motion === 'moving') return;
    if (value >= 1) finish();
    else hold(value);
  }
  function toggle() {
    singleBlow.current = false;
    if (motion === 'moving') setMotion('paused');
    else if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else setMotion('moving');
  }

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(runs));
      setSaved(true);
    } catch { setSaved(false); }
  }, [runs]);

  useEffect(() => {
    let lab: Laboratory | undefined;
    setReady('loading');
    const frame = requestAnimationFrame(() => {
      try {
        lab = new Laboratory(mount.current!, markers.current!);
        scene.current = lab;
        lab.onLoss = () => setReady('failed');
        setReady('ready');
      } catch {
        mount.current?.replaceChildren();
        setReady('failed');
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      lab?.dispose();
      scene.current = null;
    };
  }, [attempt]);

  useLayoutEffect(() => {
    if (ready === 'ready') {
      stations.forEach(s => scene.current?.setRun(s, runs[s], s === id ? elapsed.current : 0));
    }
  }, [runs, ready, id]);
  useLayoutEffect(() => {
    if (ready === 'ready') scene.current?.setSection(section);
  }, [ready, section]);
  useLayoutEffect(() => {
    if (ready === 'ready') scene.current?.focus({ station: id, tool });
  }, [id, tool, ready, section]);
  useLayoutEffect(() => {
    if (scene.current) scene.current.onPick = index => {
      if (!id) visit(stations[index]);
      else show('tools', index);
    };
  });

  useEffect(() => {
    if (!id || !run || motion !== 'moving') return;
    let frame: number;
    let last = performance.now(), paint = 0;
    const start = elapsed.current;
    const end = singleBlow.current ? strikeEnd(start) : 1;
    const total = !singleBlow.current ? duration(id, run.step) * 1000
      : id === 'atterberg' ? 500 * cupProgress(run.step, start).n
      : strokeDuration(start) / (end - start);
    const tick = (now: number) => {
      elapsed.current = Math.min(end, elapsed.current + Math.max(0, now - last) / total);
      last = now;
      if (elapsed.current >= end) {
        if (end === 1) finish();
        else hold(end);
        return;
      }
      scene.current?.setRun(id, run, elapsed.current);
      if (now - paint > 65) {
        paint = now;
        setP(elapsed.current);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [id, run, motion]);

  return {
    id, run, runs, tool, page, mount, markers, scene, ready, saved, pins, p, motion, busy,
    section, setSection, visit, show, update, finish, toggle, strike, scrub, setPins, retry: () => retry(n => n + 1),
  };
}
