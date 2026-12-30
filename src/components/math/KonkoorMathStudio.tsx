import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Compass,
  Play,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  KONKOOR_MATH_PILLARS,
  KONKOOR_VISUAL_SCENES,
  type KonkoorMathCategoryId,
  type KonkoorVisualSceneId,
} from '../../lib/math/konkoor_visual_engine';
import { KonkoorMathVisualStage } from './KonkoorMathVisualStage';
import './konkoor-math-studio.css';

interface KonkoorMathStudioProps {
  langMode: LangMode;
  initialSceneId?: KonkoorVisualSceneId;
  searchQuery?: string;
  onOpenLesson?: (lessonId: string) => void;
}

export const KonkoorMathStudio: React.FC<KonkoorMathStudioProps> = ({
  langMode,
  initialSceneId,
  searchQuery = '',
  onOpenLesson,
}) => {
  const isFa = langMode !== 'en';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => (isFa ? fa : en);

  const [category, setCategory] = useState<'all' | KonkoorMathCategoryId>('all');
  const [activeSceneId, setActiveSceneId] = useState<KonkoorVisualSceneId>(
    initialSceneId ?? 'vec_dot_projection'
  );

  useEffect(() => {
    if (initialSceneId) {
      setActiveSceneId(initialSceneId);
      setCategory('all');
    }
  }, [initialSceneId]);

  const filteredScenes = useMemo(() => {
    const byCat =
      category === 'all'
        ? KONKOOR_VISUAL_SCENES
        : KONKOOR_VISUAL_SCENES.filter((s) => s.category === category);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return byCat;
    const matched = byCat.filter((s) =>
      `${s.titleFa} ${s.titleEn} ${s.badgeFa} ${s.badgeEn} ${s.memoryHookFa} ${s.examTipFa} ${s.lessonCode}`
        .toLowerCase()
        .includes(q)
    );
    return matched.length > 0 ? matched : byCat;
  }, [category, searchQuery]);

  const activeIndex = useMemo(() => {
    const idx = filteredScenes.findIndex((s) => s.id === activeSceneId);
    return idx >= 0 ? idx : 0;
  }, [filteredScenes, activeSceneId]);

  const activeScene = filteredScenes[activeIndex] ?? KONKOOR_VISUAL_SCENES[0];

  const handleSelectCategory = (nextCat: 'all' | KonkoorMathCategoryId) => {
    setCategory(nextCat);
    const list =
      nextCat === 'all'
        ? KONKOOR_VISUAL_SCENES
        : KONKOOR_VISUAL_SCENES.filter((s) => s.category === nextCat);
    if (list.length > 0 && !list.some((s) => s.id === activeSceneId)) {
      setActiveSceneId(list[0].id);
    }
  };

  const handleStep = (delta: -1 | 1) => {
    if (filteredScenes.length === 0) return;
    const nextIdx = (activeIndex + delta + filteredScenes.length) % filteredScenes.length;
    setActiveSceneId(filteredScenes[nextIdx].id);
  };

  const pillarMap = useMemo(
    () => new Map(KONKOOR_MATH_PILLARS.map((p) => [p.id, p])),
    []
  );

  return (
    <div
      className="kmv-studio"
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="konkoor-math-studio"
    >
      {/* Editorial Intro Header */}
      <header className="kmv-studio-header">
        <div className="kmv-studio-header-copy">
          <div className="kmv-studio-kicker">
            <Clapperboard className="w-4 h-4 text-[#007AFF]" aria-hidden="true" />
            <span>
              {t(
                'استودیو شهود بصری و انیمیشن‌های تعاملی ریاضیات کنکور ارشد (کد ۱۲۶۴)',
                'Master’s Entrance Exam Interactive Visual Math Cinema'
              )}
            </span>
          </div>
          <h2 className="kmv-studio-title">
            {t(
              'ریاضیات کنکور ارشد را یک‌بار ببین، برای همیشه در ذهن ثبت کن',
              'See Civil Master’s Math Once — Remember Every Formula Forever'
            )}
          </h2>
          <p className="kmv-studio-sub">
            {t(
              '۱۶ انیمیشن زنده و اسلایدر تعاملی برای هر ۴ ستون اصلی ریاضیات کنکور ارشد عمران (بردارها و هندسهٔ فضایی، ریاضی ۱، ریاضی ۲، معادلات دیفرانسیل و ریاضی مهندسی) همراه با نکات سرعتی و پیوند مستقیم به درسنامه.',
              '16 live, parameter-driven visual proofs covering all 4 Civil Master’s exam pillars (3D Vectors, Calculus I, Calculus II, ODE & Engineering Math) with exam shortcuts and direct lesson links.'
            )}
          </p>
        </div>
      </header>

      {/* 4-Pillar Syllabus Filter Tabs */}
      <div
        className="kmv-pillar-bar"
        role="tablist"
        aria-label={t('دسته‌بندی مباحث ریاضی کنکور ارشد', 'Konkoor Math Pillars')}
      >
        <button
          type="button"
          role="tab"
          aria-selected={category === 'all'}
          className={`kmv-pillar-btn${category === 'all' ? ' is-active' : ''}`}
          onClick={() => handleSelectCategory('all')}
        >
          <span>{t('همهٔ ۱۶ انیمیشن', 'All 16 Visuals')}</span>
        </button>

        {KONKOOR_MATH_PILLARS.map((pillar) => {
          const count = KONKOOR_VISUAL_SCENES.filter((s) => s.category === pillar.id).length;
          const active = category === pillar.id;
          return (
            <button
              key={pillar.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`kmv-pillar-btn${active ? ' is-active' : ''}`}
              onClick={() => handleSelectCategory(pillar.id)}
              data-testid={`kmv-pillar-${pillar.id}`}
            >
              <span>{isFa ? pillar.titleFa : pillar.titleEn}</span>
              <span className="kmv-pillar-count tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Educational Layout: Interactive Cinema Stage + Scene Playlist Deck */}
      <div className="kmv-workspace-grid">
        <div className="kmv-stage-column">
          <KonkoorMathVisualStage
            sceneId={activeScene.id}
            langMode={langMode}
            onOpenLesson={onOpenLesson}
          />

          {/* Stepper Bar */}
          <div className="kmv-stepper">
            <button
              type="button"
              className="kmv-step-btn"
              onClick={() => handleStep(-1)}
              data-testid="kmv-prev-scene"
            >
              {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              <span>{t('انیمیشن قبلی', 'Previous')}</span>
            </button>

            <span className="kmv-step-counter tabular-nums">
              {t(
                `صحنه ${activeIndex + 1} از ${filteredScenes.length}`,
                `Scene ${activeIndex + 1} of ${filteredScenes.length}`
              )}
            </span>

            <button
              type="button"
              className="kmv-step-btn"
              onClick={() => handleStep(1)}
              data-testid="kmv-next-scene"
            >
              <span>{t('انیمیشن بعدی', 'Next')}</span>
              {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Scene Playlist Rail */}
        <aside
          className="kmv-playlist"
          aria-label={t('فهرست انیمیشن‌های ریاضی کنکور', 'Konkoor Math Animation Playlist')}
        >
          <div className="kmv-playlist-head">
            <Compass className="w-4 h-4 text-[#007AFF]" aria-hidden="true" />
            <span>{t('فهرست صحنه‌های تعاملی', 'Interactive Visual Index')}</span>
            <span className="kmv-playlist-count tabular-nums">
              {filteredScenes.length}
            </span>
          </div>

          <div className="kmv-playlist-list">
            {filteredScenes.map((item) => {
              const isSelected = item.id === activeScene.id;
              const pillar = pillarMap.get(item.category);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSceneId(item.id)}
                  className={`kmv-playlist-item${isSelected ? ' is-selected' : ''}`}
                  aria-current={isSelected ? 'true' : undefined}
                  data-testid={`kmv-scene-btn-${item.id}`}
                >
                  <span
                    className="kmv-item-num tabular-nums"
                    style={{
                      borderColor: isSelected ? pillar?.accentHex : undefined,
                      color: isSelected ? pillar?.accentHex : undefined,
                    }}
                  >
                    {String(item.order).padStart(2, '0')}
                  </span>

                  <span className="kmv-item-body">
                    <span className="kmv-item-title">
                      {isFa ? item.titleFa : item.titleEn}
                    </span>
                    <span className="kmv-item-meta">
                      <span className="kmv-item-code" dir="ltr">{item.lessonCode}</span>
                      <span>{isFa ? item.examWeightFa : item.examWeightEn}</span>
                    </span>
                  </span>

                  <Play
                    className={`w-3.5 h-3.5 shrink-0 kmv-item-play${isSelected ? ' is-selected' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
