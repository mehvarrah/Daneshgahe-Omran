import React, { useEffect, useState } from 'react';
import {
  isDynamicImportError,
  lazyWithRetry,
  retryDynamicImport,
  triggerStaleChunkReload,
} from '../platform/loading/lazy_import';

export {
  isDynamicImportError,
  lazyWithRetry,
  retryDynamicImport,
  triggerStaleChunkReload,
};

export const importNativeModulePlayer = () =>
  import('../components/views/NativeModulePlayer').then((m) => ({ default: m.NativeModulePlayer }));
export const importNativeAssignmentsView = () =>
  import('../components/views/NativeAssignmentsView').then((m) => ({ default: m.NativeAssignmentsView }));
export const importAppendicesReference = () =>
  import('../components/views/AppendicesReference').then((m) => ({ default: m.AppendicesReference }));
export const importMechanicsIntroView = () =>
  import('../components/mechanics/MechanicsIntroView').then((m) => ({ default: m.MechanicsIntroView }));
export const importCivilIntroView = () =>
  import('../components/civil-intro/CivilIntroView').then((m) => ({ default: m.CivilIntroView }));
export const importEngineeringCalculatorsView = () =>
  import('../components/calculators/EngineeringCalculatorsView').then((m) => ({
    default: m.EngineeringCalculatorsView,
  }));
export const importAdvancedTopicsView = () =>
  import('../components/views/AdvancedTopicsView').then((m) => ({ default: m.AdvancedTopicsView }));
export const importStructuralAnimationStudio = () =>
  import('../components/structural/StructuralAnimationStudio').then((m) => ({
    default: m.StructuralAnimationStudio,
  }));
export const importSteelConnections3DLab = () => import('../components/steel/SteelConnections3DLab');
export const importTopicAnimationPlayer = () =>
  import('../components/animations/TopicAnimationPlayer').then((m) => ({ default: m.TopicAnimationPlayer }));
export const importFacultiesPortalView = () =>
  import('../components/faculty/FacultiesPortalView').then((m) => ({ default: m.FacultiesPortalView }));

export const importChapterSandbox = () =>
  import('../components/views/ChapterSandbox').then((m) => ({ default: m.ChapterSandbox }));
export const importChapterStudyGuide = () =>
  import('../components/views/ChapterStudyGuide').then((m) => ({ default: m.ChapterStudyGuide }));
export const importEngineeringDiagram = () =>
  import('../components/diagrams/EngineeringDiagram').then((m) => ({ default: m.EngineeringDiagram }));
export const importGlobalSearchModal = () =>
  import('../components/ui/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal }));
export const importStudyDeskDashboardView = () =>
  import('../components/dashboard/StudyDeskDashboardView').then((m) => ({
    default: m.StudyDeskDashboardView,
  }));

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
export const StudyDeskDashboardView = lazyWithRetry(importStudyDeskDashboardView);
export const AuthModal = lazyWithRetry(() =>
  import('../components/dashboard/AuthModal').then((m) => ({ default: m.AuthModal }))
);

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

export const importJourneyView = () =>
  import('../components/journey/JourneyView').then(m => ({ default: m.JourneyView }));
export const JourneyView = lazyWithRetry(importJourneyView);

export const importPodcastsHubView = () =>
  import('../components/podcasts/PodcastsHubView').then((m) => ({
    default: m.PodcastsHubView,
  }));
export const PodcastsHubView = lazyWithRetry(importPodcastsHubView);

export const importAutoPresentationPlayer = () =>
  import('../components/presentation/AutoPresentationPlayer').then((m) => ({
    default: m.AutoPresentationPlayer,
  }));
export const AutoPresentationPlayer = lazyWithRetry(importAutoPresentationPlayer);

