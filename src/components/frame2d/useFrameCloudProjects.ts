import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FrameModel } from '../../lib/structural/frame2d_engine';
import {
  buildFrame2DCloudPayload,
  hydrateFrame2DCloudPayload,
} from '../../lib/structural/frame2d_cloud_payload';
import type { SavedProjectListItemDto } from '../../platform/account_api';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import type { CanvasTool } from './types';

export interface ActiveCloudProjectMeta {
  id: string;
  title: string;
  version: number;
  updatedAt: string;
  sizeBytes: number;
}

export interface FrameCloudConflictInfo {
  projectId: string;
  messageFa: string;
  messageEn: string;
}

interface UseFrameCloudProjectsParams {
  model: FrameModel;
  uiLang: 'fa' | 'en';
  resetToModel: (target: FrameModel, nextPresetId: string, initialTool?: CanvasTool) => void;
  showToast: (text: string, tone?: 'ok' | 'err' | 'info') => void;
  initialCloudProjectId?: string | null;
}

function readProjectIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('project')?.trim();
    return id && /^[0-9a-f-]{36}$/i.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function useFrameCloudProjects({
  model,
  uiLang,
  resetToModel,
  showToast,
  initialCloudProjectId,
}: UseFrameCloudProjectsParams) {
  const account = useOptionalAccountSession();
  const isFa = uiLang === 'fa';

  const [activeCloudProject, setActiveCloudProject] = useState<ActiveCloudProjectMeta | null>(null);
  const [titleInput, setTitleInput] = useState<string>(() =>
    (uiLang === 'fa' ? model.titleFa : model.titleEn) || 'Frame 2D'
  );
  const [busyAction, setBusyAction] = useState<'save' | 'copy' | 'open' | 'delete' | null>(null);
  const [busyProjectId, setBusyProjectId] = useState<string | null>(null);
  const [loadingInitial, setLoadingInitial] = useState<boolean>(false);
  const [conflictInfo, setConflictInfo] = useState<FrameCloudConflictInfo | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const loadedInitialIdRef = useRef<string | null>(null);

  const isSignedIn = account?.status === 'signed_in';
  const authEnabled = account?.authEnabled ?? false;

  const frame2dProjects: SavedProjectListItemDto[] = useMemo(() => {
    if (!account) return [];
    return account.savedProjects.filter((p) => p.projectKind === 'frame2d');
  }, [account]);

  // Keep default title aligned when switching presets if not linked to a cloud project
  useEffect(() => {
    if (activeCloudProject) return;
    const nextTitle = (uiLang === 'fa' ? model.titleFa : model.titleEn) || model.id;
    setTitleInput(nextTitle);
  }, [activeCloudProject, model.id, model.titleEn, model.titleFa, uiLang]);

  // Clear cloud link if user signs out
  useEffect(() => {
    if (!isSignedIn) {
      setActiveCloudProject(null);
      setConflictInfo(null);
      setErrorMsg(null);
    }
  }, [isSignedIn]);

  const openCloudProject = useCallback(
    async (projectId: string, opts?: { silentToast?: boolean }) => {
      if (!account || account.status !== 'signed_in') return false;
      setBusyAction('open');
      setBusyProjectId(projectId);
      setErrorMsg(null);
      setConflictInfo(null);
      try {
        const res = await account.loadSavedProject(projectId);
        if (!res.ok) {
          const msg = isFa
            ? 'بازگشایی پروژه از حساب ممکن نشد. اتصال یا دسترسی خود را بررسی کنید.'
            : `Could not open project (${res.message}).`;
          setErrorMsg(msg);
          showToast(msg, 'err');
          return false;
        }

        const hydrated = hydrateFrame2DCloudPayload(res.project.payload);
        if (!hydrated.ok) {
          const msg = isFa ? hydrated.errorFa : hydrated.errorEn;
          setErrorMsg(msg);
          showToast(msg, 'err');
          return false;
        }

        resetToModel(hydrated.model, hydrated.model.id, 'select');
        setActiveCloudProject({
          id: res.project.id,
          title: res.project.title,
          version: res.project.version,
          updatedAt: res.project.updatedAt,
          sizeBytes: res.project.sizeBytes,
        });
        setTitleInput(res.project.title);
        if (!opts?.silentToast) {
          showToast(
            isFa
              ? `مدل «${res.project.title}» از میز مطالعه بازگشایی شد (${hydrated.model.nodes.length} گره، ${hydrated.model.members.length} عضو).`
              : `Opened "${res.project.title}" from Study Desk (${hydrated.model.nodes.length} nodes, ${hydrated.model.members.length} members).`,
            'ok'
          );
        }
        return true;
      } finally {
        setBusyAction(null);
        setBusyProjectId(null);
      }
    },
    [account, isFa, resetToModel, showToast]
  );

  // Auto-open cloud project when navigated from /dashboard or ?project=<uuid>
  useEffect(() => {
    const targetId = initialCloudProjectId?.trim() || readProjectIdFromUrl();
    if (!targetId || !isSignedIn || loadedInitialIdRef.current === targetId) return;
    loadedInitialIdRef.current = targetId;
    setLoadingInitial(true);
    void openCloudProject(targetId).finally(() => setLoadingInitial(false));
  }, [initialCloudProjectId, isSignedIn, openCloudProject]);

  const saveModel = useCallback(
    async (mode: 'upsert' | 'copy') => {
      if (!account || account.status !== 'signed_in') {
        const msg = isFa
          ? 'برای ذخیرهٔ ابری پروژه ابتدا وارد حساب میز مطالعه شوید.'
          : 'Sign in to your Study Desk account to save projects in the cloud.';
        setErrorMsg(msg);
        return false;
      }

      const trimmedTitle = titleInput.trim() || (isFa ? model.titleFa : model.titleEn) || 'Frame 2D';
      const built = buildFrame2DCloudPayload({
        ...model,
        titleFa: isFa ? trimmedTitle : model.titleFa || trimmedTitle,
        titleEn: !isFa ? trimmedTitle : model.titleEn || trimmedTitle,
      });

      if (built.exceedsLimit) {
        const msg = isFa
          ? 'حجم مدل بیش از سقف مجاز ۲۵۶ کیلوبایت است.'
          : 'Model exceeds the 256 KB cloud save size limit.';
        setErrorMsg(msg);
        showToast(msg, 'err');
        return false;
      }

      setBusyAction(mode === 'copy' ? 'copy' : 'save');
      setErrorMsg(null);
      setConflictInfo(null);

      try {
        if (mode === 'upsert' && activeCloudProject) {
          const res = await account.updateSavedProject(activeCloudProject.id, {
            title: trimmedTitle,
            expectedVersion: activeCloudProject.version,
            payload: built.payload as unknown as Record<string, unknown>,
          });

          if (!res.ok) {
            if (res.status === 409) {
              setConflictInfo({
                projectId: activeCloudProject.id,
                messageFa:
                  'نسخهٔ جدیدتری از این مدل روی دستگاه دیگری ذخیره شده است. برای جلوگیری از ازدست‌رفتن تغییرات، آخرین نسخه را بارگذاری کنید یا مدل فعلی را به‌عنوان کپی جدید ذخیره نمایید.',
                messageEn:
                  'A newer version was saved on another device. Reload the latest version or save your current canvas as a new copy so no work is lost.',
              });
              showToast(
                isFa
                  ? 'تداخل نسخه شناسایی شد؛ هیچ تغییری روی نسخهٔ جدیدتر بازنویسی نشد.'
                  : 'Version conflict detected; newer cloud copy was preserved.',
                'info'
              );
              return false;
            }
            const msg =
              res.status === 413
                ? isFa
                  ? 'حجم مدل بیش از سقف مجاز ۲۵۶ کیلوبایت است.'
                  : 'Model exceeds the 256 KB server size limit.'
                : isFa
                  ? `ذخیره در سرور انجام نشد (${res.message}). پیش‌نویس محلی شما دست‌نخورده است.`
                  : `Cloud save failed (${res.message}). Your local draft remains intact.`;
            setErrorMsg(msg);
            showToast(msg, 'err');
            return false;
          }

          setActiveCloudProject({
            id: res.project.id,
            title: res.project.title,
            version: res.project.version,
            updatedAt: res.project.updatedAt,
            sizeBytes: res.project.sizeBytes,
          });
          setTitleInput(res.project.title);
          showToast(
            isFa
              ? `مدل «${res.project.title}» ذخیره شد (نسخه ${res.project.version.toLocaleString('fa-IR')}).`
              : `Saved "${res.project.title}" (v${res.project.version}).`,
            'ok'
          );
          return true;
        }

        const created = await account.createSavedProject({
          projectKind: 'frame2d',
          title: trimmedTitle,
          payload: built.payload as unknown as Record<string, unknown>,
        });
        if (!created.ok) {
          const msg =
            created.status === 413
              ? isFa
                ? 'حجم مدل بیش از سقف مجاز ۲۵۶ کیلوبایت است.'
                : 'Model exceeds the 256 KB server size limit.'
              : isFa
                ? `ذخیره در میز مطالعه انجام نشد (${created.message}).`
                : `Could not save project (${created.message}).`;
          setErrorMsg(msg);
          showToast(msg, 'err');
          return false;
        }

        setActiveCloudProject({
          id: created.project.id,
          title: created.project.title,
          version: created.project.version,
          updatedAt: created.project.updatedAt,
          sizeBytes: created.project.sizeBytes,
        });
        setTitleInput(created.project.title);
        showToast(
          isFa
            ? `مدل «${created.project.title}» در میز مطالعه ذخیره شد.`
            : `Saved "${created.project.title}" to your Study Desk.`,
          'ok'
        );
        return true;
      } finally {
        setBusyAction(null);
      }
    },
    [account, activeCloudProject, isFa, model, showToast, titleInput]
  );

  const removeCloudProject = useCallback(
    async (projectId: string) => {
      if (!account || account.status !== 'signed_in') return false;
      setBusyAction('delete');
      setBusyProjectId(projectId);
      setErrorMsg(null);
      try {
        const res = await account.deleteSavedProject(projectId);
        if (!res.ok) {
          const msg = isFa ? 'حذف پروژه انجام نشد.' : `Failed to delete project (${res.message}).`;
          setErrorMsg(msg);
          showToast(msg, 'err');
          return false;
        }
        if (activeCloudProject?.id === projectId) {
          setActiveCloudProject(null);
          setConflictInfo(null);
        }
        showToast(isFa ? 'پروژه از میز مطالعه حذف شد.' : 'Project removed from Study Desk.', 'info');
        return true;
      } finally {
        setBusyAction(null);
        setBusyProjectId(null);
      }
    },
    [account, activeCloudProject?.id, isFa, showToast]
  );

  const refreshCloudList = useCallback(async () => {
    if (!account || account.status !== 'signed_in') return;
    await account.refreshSavedProjects('frame2d');
  }, [account]);

  return {
    isSignedIn,
    authEnabled,
    loadingInitial,
    projectsLoading: account?.savedProjectsLoading ?? false,
    frame2dProjects,
    activeCloudProject,
    titleInput,
    setTitleInput,
    busyAction,
    busyProjectId,
    conflictInfo,
    errorMsg,
    clearError: () => setErrorMsg(null),
    saveToCloud: () => saveModel('upsert'),
    saveAsNewCopy: () => saveModel('copy'),
    openCloudProject,
    removeCloudProject,
    refreshCloudList,
    detachCloudProject: () => {
      setActiveCloudProject(null);
      setConflictInfo(null);
    },
  };
}

export type FrameCloudProjectsController = ReturnType<typeof useFrameCloudProjects>;
