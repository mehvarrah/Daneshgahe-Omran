import React, { useEffect, useState } from 'react';

export function isDynamicImportError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk|Outdated Optimize Dep|error loading dynamically imported module/i.test(
    msg
  );
}

export function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    try {
      return await factory();
    } catch (firstErr) {
      await new Promise((r) => setTimeout(r, 300));
      try {
        return await factory();
      } catch (secondErr) {
        if (typeof window !== 'undefined' && isDynamicImportError(secondErr ?? firstErr)) {
          const reloadKey = 'omran_chunk_reload_ts';
          let lastReload = 0;
          try {
            lastReload = Number(window.sessionStorage.getItem(reloadKey) || '0');
          } catch {
            lastReload = 0;
          }
          const now = Date.now();
          if (!lastReload || now - lastReload > 15000) {
            try {
              window.sessionStorage.setItem(reloadKey, String(now));
            } catch {
              // ignore restricted sessionStorage
            }
            window.location.reload();
            return new Promise<never>(() => {});
          }
        }
        throw secondErr;
      }
    }
  });
}

export const importNativeModulePlayer = () =>
  import('../components/NativeModulePlayer').then((m) => ({ default: m.NativeModulePlayer }));
export const importNativeAssignmentsView = () =>
  import('../components/NativeAssignmentsView').then((m) => ({ default: m.NativeAssignmentsView }));
export const importAppendicesReference = () =>
  import('../components/AppendicesReference').then((m) => ({ default: m.AppendicesReference }));
export const importMechanicsIntroView = () =>
  import('../components/MechanicsIntroView').then((m) => ({ default: m.MechanicsIntroView }));
export const importCivilIntroView = () =>
  import('../components/CivilIntroView').then((m) => ({ default: m.CivilIntroView }));
export const importEngineeringCalculatorsView = () =>
  import('../components/EngineeringCalculatorsView').then((m) => ({
    default: m.EngineeringCalculatorsView,
  }));
export const importAdvancedTopicsView = () =>
  import('../components/AdvancedTopicsView').then((m) => ({ default: m.AdvancedTopicsView }));
export const importStructuralAnimationStudio = () =>
  import('../components/StructuralAnimationStudio').then((m) => ({
    default: m.StructuralAnimationStudio,
  }));
export const importSteelConnections3DLab = () => import('../components/SteelConnections3DLab');
export const importTopicAnimationPlayer = () =>
  import('../components/TopicAnimationPlayer').then((m) => ({ default: m.TopicAnimationPlayer }));
export const importFacultiesPortalView = () =>
  import('../components/FacultiesPortalView').then((m) => ({ default: m.FacultiesPortalView }));

export const importChapterSandbox = () =>
  import('../components/ChapterSandbox').then((m) => ({ default: m.ChapterSandbox }));
export const importChapterStudyGuide = () =>
  import('../components/ChapterStudyGuide').then((m) => ({ default: m.ChapterStudyGuide }));
export const importEngineeringDiagram = () =>
  import('../components/EngineeringDiagram').then((m) => ({ default: m.EngineeringDiagram }));
export const importGlobalSearchModal = () =>
  import('../components/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }));

export const NativeModulePlayer = lazyWithRetry(importNativeModulePlayer);
export const NativeAssignmentsView = lazyWithRetry(importNativeAssignmentsView);
export const AppendicesReference = lazyWithRetry(importAppendicesReference);
export const MechanicsIntroView = lazyWithRetry(importMechanicsIntroView);
export const CivilIntroView = lazyWithRetry(importCivilIntroView);
export const EngineeringCalculatorsView = lazyWithRetry(importEngineeringCalculatorsView);
export const AdvancedTopicsView = lazyWithRetry(importAdvancedTopicsView);
export const StructuralAnimationStudio = lazyWithRetry(importStructuralAnimationStudio);
export const SteelConnections3DLab = lazyWithRetry(importSteelConnections3DLab);
export const TopicAnimationPlayer = lazyWithRetry(importTopicAnimationPlayer);
export const FacultiesPortalView = lazyWithRetry(importFacultiesPortalView);
export const ChapterSandbox = lazyWithRetry(importChapterSandbox);
export const ChapterStudyGuide = lazyWithRetry(importChapterStudyGuide);
export const EngineeringDiagram = lazyWithRetry(importEngineeringDiagram);
export const GlobalSearchModal = lazyWithRetry(importGlobalSearchModal);

/** Defers heavy non-critical subtrees (e.g. WebGL 3D preview inside chapter view) until after first paint so LCP & main thread stay responsive. */
export const DeferredMount: React.FC<{
  delayMs?: number;
  fallback: React.ReactNode;
  children: React.ReactNode;
}> = ({ delayMs = 180, fallback, children }) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let timerId: number | undefined;
    const rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(() => setReady(true), delayMs);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [delayMs]);
  return ready ? <>{children}</> : <>{fallback}</>;
};
