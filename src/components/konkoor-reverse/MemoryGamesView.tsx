import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  Brain,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  Heart,
  HelpCircle,
  Languages,
  Layers,
  Play,
  PlayCircle,
  Puzzle,
  RotateCcw,
  ShieldAlert,
  Sigma,
  Sparkles,
  SpellCheck,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  FormulaMemoryState,
  FormulaRating,
  MemoryArcadeProgress,
  MemoryDeckFilter,
  MemoryDomain,
  MemoryGameKind,
} from '../../contracts/konkoor_reverse';
import { KONKOOR_CIVIL_FACTS } from '../../data/konkoor_reverse/civil_facts_vault';
import { KONKOOR_ENGLISH_VAULT } from '../../data/konkoor_reverse/english_vault';
import { KONKOOR_FORMULAS } from '../../data/konkoor_reverse/formulas';
import { KONKOOR_MATH_VAULT } from '../../data/konkoor_reverse/math_vault';
import { KONKOOR_MENTAL_CALC_VAULT } from '../../data/konkoor_reverse/mental_calc_vault';
import { REPEATED_QUESTIONS } from '../../data/konkoor_reverse/repeated_questions';
import {
  KONKOOR_SHORTCUTS,
  QUICK_APPROXIMATIONS,
  QUICK_UNIT_CONVERSIONS,
} from '../../data/konkoor_reverse/shortcuts';
import {
  buildBlitzQuestions,
  buildClozeQuestions,
  buildConceptMemoryCards,
  buildEnglishMemoryCards,
  buildFormulaMemoryCards,
  buildMatchMadnessWave,
  buildMathMemoryCards,
  buildMentalCalcMemoryCards,
  buildShortcutMemoryCards,
  buildSpellChallenge,
  buildTrueOrTrapQuestions,
  checkSpellAnswer,
  computeVaultSummaries,
  filterMemoryCards,
  finalizeGameRun,
  getCardMasteryLevel,
  MEMORY_GAME_CATALOG,
  recordMemoryAnswer,
  selectPrioritizedDeck,
  toggleCardMasteredManual,
  type BlitzQuestion,
  type ClozeQuestion,
  type MatchWave,
  type MemoryGameCard,
  type SpellChallenge,
  type SpellToken,
  type TrueOrTrapQuestion,
} from '../../lib/konkoor_reverse/memory_games_engine';
import { toPersianDigits } from '../../lib/konkoor_reverse/scoring';
import { CouchAutoFeedStage } from './CouchAutoFeedStage';
import { playGameSfx, speakEnglishTerm } from './game_audio';
import { MemoryVaultBrowser } from './MemoryVaultBrowser';
import { MathExpr, RichText } from './RichText';
import './memory_games.css';

interface MemoryGamesViewProps {
  arcade: MemoryArcadeProgress;
  formulaProgress?: Record<string, FormulaMemoryState>;
  initialDomain?: MemoryDomain;
  onUpdateArcade: (updater: (prev: MemoryArcadeProgress) => MemoryArcadeProgress) => void;
  onReviewFormula?: (formulaId: string, rating: FormulaRating) => void;
}

interface RunSummary {
  game: MemoryGameKind;
  score: number;
  correct: number;
  total: number;
  maxCombo: number;
  earnedXp: number;
  missedCards: MemoryGameCard[];
}

const GAME_ICONS: Record<MemoryGameKind, typeof Zap> = {
  true_or_trap: ShieldAlert,
  match_madness: Puzzle,
  lightning_blitz: Zap,
  cloze_builder: Sparkles,
  swipe_flash: Layers,
  spell_forge: SpellCheck,
};

interface DomainMeta {
  id: MemoryDomain;
  tabTitleFa: string;
  tabShortDescFa: string;
  eyebrowFa: string;
  heroTitlePrefixFa: string;
  heroDescFa: string;
  vaultBtnFa: string;
  masteredLabelFa: string;
  icon: typeof Languages;
}

const DOMAIN_META_LIST: readonly DomainMeta[] = [
  {
    id: 'english',
    tabTitleFa: 'زبان و گرامر',
    tabShortDescFa: 'واژه، فریزال‌ورب، گرامر',
    eyebrowFa: 'باشگاه حفظ زبان تخصصی و گرامر کنکور ارشد (کد ۱۲۶۴)',
    heroTitlePrefixFa: 'نکتهٔ زبان و گرامر',
    heroDescFa:
      'واژگان سخت GRE، واژگان فنی عمران، فریزال‌ورب، اصطلاحات و قواعد کلوز دفترچه‌های ۱۳۹۴ تا ۱۴۰۵ با تلفظ صوتی و تلهٔ طراح.',
    vaultBtnFa: 'گنجینهٔ زبان',
    masteredLabelFa: 'نکات زبان تثبیت‌شده',
    icon: Languages,
  },
  {
    id: 'math',
    tabTitleFa: 'ریاضیات بی‌قلم',
    tabShortDescFa: 'لاپلاس، ODE، ماتریس، فوریه',
    eyebrowFa: 'باشگاه بازی ریاضیات کنکور ارشد بدون کاغذ و قلم (کد ۱۲۶۴)',
    heroTitlePrefixFa: 'نکتهٔ ریاضی بی‌قلم',
    heroDescFa:
      'تبدیل لاپلاس، تشخیص سریع معادلات دیفرانسیل، مقادیر ویژه، بردارهای سه‌بعدی، فوریه، سری‌ها و مختلط — فقط با یک شست روی گوشی!',
    vaultBtnFa: 'گنجینهٔ ریاضی',
    masteredLabelFa: 'نکات ریاضی تثبیت‌شده',
    icon: Calculator,
  },
  {
    id: 'mental',
    tabTitleFa: 'محاسبهٔ ذهنی',
    tabShortDescFa: 'عددگذاری، مقیاس، تقریب',
    eyebrowFa: 'باشگاه تمرین محاسبات عددی و مقیاسی کنکور — کاملاً در ذهن و بدون کاغذ!',
    heroTitlePrefixFa: 'تمرین محاسبهٔ ذهنی',
    heroDescFa:
      'تبدیل تست‌های عددی و نسبتی ریاضی، سازه، کمانش، خاک، سیالات و تقریب‌های بدون ماشین‌حساب به جواب ۳ثانیه‌ای در ذهن.',
    vaultBtnFa: 'گنجینهٔ ذهنی',
    masteredLabelFa: 'محاسبات ذهنی تثبیت‌شده',
    icon: Brain,
  },
  {
    id: 'formulas',
    tabTitleFa: 'فرمول‌های مهندسی',
    tabShortDescFa: 'ریاضی تا طراحی (لایتنر)',
    eyebrowFa: 'باشگاه حفظ فرمول‌های کلیدی کنکور ارشد عمران (کد ۱۲۶۴)',
    heroTitlePrefixFa: 'فرمول کلیدی کنکور',
    heroDescFa:
      'فرمول‌های ریاضیات، مقاومت، تحلیل، مکانیک خاک، سیالات و طراحی به تفکیک درس — کاملاً مجزا و همگام با جعبهٔ لایتنر.',
    vaultBtnFa: 'گنجینهٔ فرمول‌ها',
    masteredLabelFa: 'فرمول‌های تثبیت‌شده',
    icon: Sigma,
  },
  {
    id: 'shortcuts',
    tabTitleFa: 'میان‌بُر و واحدها',
    tabShortDescFa: 'ترفند سریع، تقریب، واحد',
    eyebrowFa: 'باشگاه میان‌بُرها، تقریب‌های ذهنی و تبدیل واحد بدون ماشین‌حساب',
    heroTitlePrefixFa: 'میان‌بُر و تبدیل واحد',
    heroDescFa:
      'راه‌حل‌های ۲ثانیه‌ای، تقریب‌های ذهنی (π²=۱۰، √۲=۱٫۴۱)، تبدیل واحدهای پرتکرار و تله‌های معروف سنجش بدون نیاز به قلم.',
    vaultBtnFa: 'گنجینهٔ میان‌بُرها',
    masteredLabelFa: 'میان‌بُرهای تثبیت‌شده',
    icon: Zap,
  },
  {
    id: 'concepts',
    tabTitleFa: 'آیین‌نامه و تکراری‌ها',
    tabShortDescFa: 'خاک، بتن، سازه، تکراری',
    eyebrowFa: 'باشگاه حفظیات آیین‌نامه‌ای، آزمایش‌های خاک و سؤالات عیناً تکراری',
    heroTitlePrefixFa: 'قانون، مفهوم و تکراری',
    heroDescFa:
      'تمام ضرایب آیین‌نامه بتن/فولاد/راه، آزمایش‌های خاک و پی، مفاهیم سازه و سیالات + ۳۴ سؤال عیناً تکراری کنکور — کاملاً بی‌قلم!',
    vaultBtnFa: 'گنجینهٔ مفاهیم',
    masteredLabelFa: 'مفاهیم تثبیت‌شده',
    icon: BookMarked,
  },
] as const;

function renderTileContent(text: string, isLatex: boolean, ltr: boolean) {
  if (isLatex) {
    return <MathExpr expr={text} />;
  }
  return (
    <span dir={ltr ? 'ltr' : 'rtl'}>
      <RichText text={text} />
    </span>
  );
}

export function MemoryGamesView({
  arcade,
  formulaProgress,
  initialDomain,
  onUpdateArcade,
  onReviewFormula,
}: MemoryGamesViewProps) {
  const [domain, setDomain] = useState<MemoryDomain>(initialDomain ?? 'english');
  const [surfaceMode, setSurfaceMode] = useState<'games' | 'vault'>('games');
  const [deckFilter, setDeckFilter] = useState<MemoryDeckFilter>('all');
  const [muted, setMuted] = useState(false);
  const [activeGame, setActiveGame] = useState<MemoryGameKind | null>(null);
  const [couchMode, setCouchMode] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [summary, setSummary] = useState<RunSummary | null>(null);

  useEffect(() => {
    if (initialDomain) {
      setDomain(initialDomain);
      setDeckFilter('all');
      setSurfaceMode('games');
      setActiveGame(null);
      setCouchMode(false);
      setSummary(null);
    }
  }, [initialDomain]);

  const cardsByDomain = useMemo<Record<MemoryDomain, MemoryGameCard[]>>(
    () => ({
      english: buildEnglishMemoryCards(KONKOOR_ENGLISH_VAULT),
      math: buildMathMemoryCards(KONKOOR_MATH_VAULT),
      mental: buildMentalCalcMemoryCards(KONKOOR_MENTAL_CALC_VAULT),
      formulas: buildFormulaMemoryCards(KONKOOR_FORMULAS),
      shortcuts: buildShortcutMemoryCards(
        KONKOOR_SHORTCUTS,
        QUICK_APPROXIMATIONS,
        QUICK_UNIT_CONVERSIONS
      ),
      concepts: buildConceptMemoryCards(KONKOOR_CIVIL_FACTS, REPEATED_QUESTIONS),
    }),
    []
  );

  const domainCards = cardsByDomain[domain];
  const activeDomainMeta =
    DOMAIN_META_LIST.find((d) => d.id === domain) ?? DOMAIN_META_LIST[0];

  const summaries = useMemo(
    () => computeVaultSummaries(domainCards, arcade.itemMastery, formulaProgress, domain),
    [domainCards, arcade.itemMastery, formulaProgress, domain]
  );

  const activeDeck = useMemo(() => {
    const filtered = filterMemoryCards(domainCards, deckFilter, arcade.itemMastery, formulaProgress);
    return filtered.length >= 4 ? filtered : domainCards;
  }, [domainCards, deckFilter, arcade.itemMastery, formulaProgress]);

  const masteredByDomain = useMemo<Record<MemoryDomain, number>>(() => {
    const countMastered = (cards: readonly MemoryGameCard[]) =>
      cards.filter((c) => getCardMasteryLevel(c, arcade.itemMastery, formulaProgress) >= 3).length;
    return {
      english: countMastered(cardsByDomain.english),
      math: countMastered(cardsByDomain.math),
      mental: countMastered(cardsByDomain.mental),
      formulas: countMastered(cardsByDomain.formulas),
      shortcuts: countMastered(cardsByDomain.shortcuts),
      concepts: countMastered(cardsByDomain.concepts),
    };
  }, [cardsByDomain, arcade.itemMastery, formulaProgress]);

  const domainMastered = masteredByDomain[domain];

  const switchDomain = useCallback((nextDomain: MemoryDomain) => {
    setDomain(nextDomain);
    setDeckFilter('all');
    setActiveGame(null);
    setCouchMode(false);
    setSummary(null);
  }, []);

  const recordAnswer = useCallback(
    (card: MemoryGameCard, isCorrect: boolean, comboAfter: number): number => {
      let delta = isCorrect ? 10 : 2;
      onUpdateArcade((prev) => {
        const res = recordMemoryAnswer(prev, card.id, isCorrect, comboAfter);
        delta = res.xpDelta;
        return res.next;
      });
      if (card.sourceFormulaId && onReviewFormula) {
        onReviewFormula(card.sourceFormulaId, isCorrect ? 'good' : 'again');
      }
      return delta;
    },
    [onUpdateArcade, onReviewFormula]
  );

  const handleCompleteRun = useCallback(
    (result: RunSummary) => {
      playGameSfx('victory', muted);
      onUpdateArcade((prev) =>
        finalizeGameRun(prev, result.game, result.score, result.maxCombo, 25)
      );
      setSummary({ ...result, earnedXp: result.earnedXp + 25 });
    },
    [muted, onUpdateArcade]
  );

  const startGame = useCallback((kind: MemoryGameKind) => {
    setSummary(null);
    setActiveGame(kind);
    setRunKey((k) => k + 1);
  }, []);

  const exitToLobby = useCallback(() => {
    setActiveGame(null);
    setSummary(null);
  }, []);

  const handleToggleMastered = useCallback(
    (cardId: string) => {
      onUpdateArcade((prev) => toggleCardMasteredManual(prev, cardId));
    },
    [onUpdateArcade]
  );

  const activeDeckSummary = summaries.find((s) => s.filter === deckFilter) ?? summaries[0];
  const ActiveDomainIcon = activeDomainMeta.icon;

  return (
    <section className="mg-root" data-domain={domain} data-testid="memory-games-view">
      {/* Top 6-Track Switcher: 100% Separate Tracks (Zero Pen & Paper!) */}
      {!activeGame && !couchMode && (
        <div
          className="mg-domain-bar"
          role="tablist"
          aria-label="انتخاب بخش مستقل بازی حافظه"
        >
          {DOMAIN_META_LIST.map((item) => {
            const Icon = item.icon;
            const total = cardsByDomain[item.id].length;
            const mastered = masteredByDomain[item.id];
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                className="mg-domain-tab"
                data-tone={item.id}
                aria-selected={domain === item.id}
                onClick={() => switchDomain(item.id)}
                data-testid={`memory-domain-${item.id}`}
              >
                <span className="mg-domain-tab-icon">
                  <Icon size={18} />
                </span>
                <span className="mg-domain-tab-copy">
                  <strong>{item.tabTitleFa}</strong>
                  <span>
                    {toPersianDigits(total)} کارت
                    {mastered > 0 ? ` · ${toPersianDigits(mastered)} حفظ` : ` · ${item.tabShortDescFa}`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Top Studio Header (shown in lobby & vault; hidden during active focus gameplay or couch auto-play) */}
      {!activeGame && !couchMode && (
        <header className="mg-hero" data-tone={domain}>
          <div className="mg-hero-top">
            <div className="mg-hero-title-group">
              <span className="mg-eyebrow">
                <ActiveDomainIcon size={16} />
                {activeDomainMeta.eyebrowFa}
              </span>
              <h2 className="mg-hero-title">
                {toPersianDigits(domainCards.length)} {activeDomainMeta.heroTitlePrefixFa} در ۶ بازی بی‌قلم
              </h2>
              <p className="mg-hero-desc">{activeDomainMeta.heroDescFa}</p>
            </div>

            <div className="mg-hero-controls">
              <button
                type="button"
                className="mg-couch-launch-btn"
                onClick={() => {
                  setActiveGame(null);
                  setSummary(null);
                  setCouchMode(true);
                }}
                data-testid="memory-couch-mode-btn"
              >
                <PlayCircle size={17} />
                حالت لم‌دادن (اتوپلی)
              </button>

              <div className="mg-mode-switch" role="group" aria-label="حالت نمایش">
                <button
                  type="button"
                  className="mg-mode-btn"
                  aria-pressed={surfaceMode === 'games'}
                  onClick={() => setSurfaceMode('games')}
                  data-testid="memory-mode-games"
                >
                  <Gamepad2 size={16} />
                  ۶ بازی حافظه
                </button>
                <button
                  type="button"
                  className="mg-mode-btn"
                  aria-pressed={surfaceMode === 'vault'}
                  onClick={() => setSurfaceMode('vault')}
                  data-testid="memory-mode-vault"
                >
                  <BookOpen size={16} />
                  {activeDomainMeta.vaultBtnFa}
                </button>
              </div>

              <button
                type="button"
                className="mg-icon-btn"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'روشن کردن صدای بازی' : 'بی‌صدا کردن بازی'}
                data-testid="memory-mute-toggle"
              >
                {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              </button>
            </div>
          </div>

          <div className="mg-stats-row">
            <div className="mg-stat-box">
              <div className="mg-stat-icon" data-tone="sky">
                <Trophy size={19} />
              </div>
              <div>
                <div className="mg-stat-val">{toPersianDigits(arcade.xp)} XP</div>
                <div className="mg-stat-label">امتیاز تجربهٔ حافظه</div>
              </div>
            </div>

            <div className="mg-stat-box">
              <div className="mg-stat-icon" data-tone="emerald">
                <CheckCircle2 size={19} />
              </div>
              <div>
                <div className="mg-stat-val">
                  {toPersianDigits(domainMastered)} از {toPersianDigits(domainCards.length)}
                </div>
                <div className="mg-stat-label">{activeDomainMeta.masteredLabelFa}</div>
              </div>
            </div>

            <div className="mg-stat-box">
              <div className="mg-stat-icon" data-tone="amber">
                <Flame size={19} />
              </div>
              <div>
                <div className="mg-stat-val">×{toPersianDigits(arcade.bestCombo)}</div>
                <div className="mg-stat-label">بهترین کمبوی پیاپی</div>
              </div>
            </div>

            <div className="mg-stat-box">
              <div className="mg-stat-icon" data-tone="violet">
                <Award size={19} />
              </div>
              <div>
                <div className="mg-stat-val">{toPersianDigits(arcade.gamesCompleted)}</div>
                <div className="mg-stat-label">دور بازی تکمیل‌شده</div>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Lobby: Deck Selector + 6 Playable One-Thumb Game Cards */}
      {!activeGame && !couchMode && surfaceMode === 'games' && (
        <>
          <div className="mg-deck-section">
            <div className="mg-section-heading">
              <h3>۱. دستهٔ تمرینی را انتخاب کن</h3>
              <span>
                دستهٔ فعال: <strong>{activeDeckSummary.labelFa}</strong> (
                {toPersianDigits(activeDeck.length)} کارت آمادهٔ بازی)
              </span>
            </div>

            <div className="mg-deck-strip" role="group" aria-label="انتخاب دسته کارت بازی">
              {summaries.map((item) => {
                const pct = item.total > 0 ? Math.round((item.mastered / item.total) * 100) : 0;
                return (
                  <button
                    key={item.filter}
                    type="button"
                    className="mg-deck-btn"
                    aria-pressed={deckFilter === item.filter}
                    onClick={() => setDeckFilter(item.filter)}
                    data-testid={`memory-deck-${item.filter}`}
                  >
                    <div className="mg-deck-row">
                      <span className="mg-deck-name">{item.shortLabelFa}</span>
                      <span className="mg-deck-count">{toPersianDigits(item.total)}</span>
                    </div>
                    <div className="mg-deck-bar" aria-hidden="true">
                      <div className="mg-deck-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mg-deck-section">
            <div className="mg-section-heading">
              <h3>۲. یکی از ۶ بازی بی‌قلم را با یک شست شروع کن</h3>
              <span>بدون کاغذ و قلم — مخصوص یادگیری سریع با گوشی</span>
            </div>

            <div className="mg-games-grid">
              {MEMORY_GAME_CATALOG.map((game) => {
                const Icon = GAME_ICONS[game.id];
                const best = arcade.bestScores[game.id] ?? 0;
                return (
                  <article
                    key={game.id}
                    className="mg-game-card"
                    style={{ '--card-accent': game.accentHex } as React.CSSProperties}
                    data-testid={`memory-game-card-${game.id}`}
                  >
                    <div className="mg-game-accent-bar" />
                    <div className="mg-game-body">
                      <div className="mg-game-head">
                        <div className="mg-game-icon-box">
                          <Icon size={23} />
                        </div>
                        <div className="mg-game-titles">
                          <h4>{game.titleFa}</h4>
                          <span className="mg-game-en" dir="ltr">
                            {game.subtitleEn}
                          </span>
                        </div>
                      </div>

                      <p className="mg-game-tagline">{game.taglineFa}</p>

                      <div className="mg-game-meta-line">
                        <span>{game.idealForFa}</span>
                        <span>
                          {best > 0
                            ? `رکورد: ${toPersianDigits(best)}`
                            : `~${toPersianDigits(game.estimatedSec)} ثانیه`}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="mg-play-btn"
                        onClick={() => startGame(game.id)}
                        data-testid={`memory-play-${game.id}`}
                      >
                        <Play size={17} />
                        شروع بازی
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Extracted Reference Vault Browser */}
      {!activeGame && !couchMode && surfaceMode === 'vault' && (
        <MemoryVaultBrowser
          domain={domain}
          cards={domainCards}
          summaries={summaries}
          deckFilter={deckFilter}
          onChangeDeckFilter={setDeckFilter}
          itemMastery={arcade.itemMastery}
          formulaProgress={formulaProgress}
          muted={muted}
          onToggleMastered={handleToggleMastered}
          onPlayFilteredDeck={(filter) => {
            setDeckFilter(filter);
            setSurfaceMode('games');
          }}
        />
      )}

      {/* Hands-Free Couch Auto-Feed Mode */}
      {couchMode && !activeGame && (
        <CouchAutoFeedStage
          key={`couch-${domain}-${deckFilter}`}
          deck={activeDeck}
          domainLabelFa={activeDomainMeta.tabTitleFa}
          itemMastery={arcade.itemMastery}
          formulaProgress={formulaProgress}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onRecordAnswer={recordAnswer}
          onBack={() => setCouchMode(false)}
        />
      )}

      {/* Victory / Post-Run Summary */}
      {activeGame && summary && (
        <RunSummaryCard
          summary={summary}
          muted={muted}
          onReplay={() => startGame(summary.game)}
          onBack={exitToLobby}
        />
      )}

      {/* Active Game Engines */}
      {activeGame === 'true_or_trap' && !summary && (
        <TrueOrTrapGame
          key={`tot-${domain}-${runKey}`}
          deck={activeDeck}
          allDomainCards={domainCards}
          itemMastery={arcade.itemMastery}
          formulaProgress={formulaProgress}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onRecordAnswer={recordAnswer}
          onComplete={handleCompleteRun}
          onBack={exitToLobby}
        />
      )}

      {activeGame === 'match_madness' && !summary && (
        <MatchMadnessGame
          key={`match-${domain}-${runKey}`}
          deck={activeDeck}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onRecordAnswer={recordAnswer}
          onComplete={handleCompleteRun}
          onBack={exitToLobby}
        />
      )}

      {activeGame === 'lightning_blitz' && !summary && (
        <LightningBlitzGame
          key={`blitz-${domain}-${runKey}`}
          deck={activeDeck}
          allCards={domainCards}
          itemMastery={arcade.itemMastery}
          formulaProgress={formulaProgress}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onRecordAnswer={recordAnswer}
          onComplete={handleCompleteRun}
          onBack={exitToLobby}
        />
      )}

      {activeGame === 'cloze_builder' && !summary && (
        <ClozeBuilderGame
          key={`cloze-${domain}-${runKey}`}
          deck={activeDeck}
          itemMastery={arcade.itemMastery}
          formulaProgress={formulaProgress}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onRecordAnswer={recordAnswer}
          onComplete={handleCompleteRun}
          onBack={exitToLobby}
        />
      )}

      {activeGame === 'swipe_flash' && !summary && (
        <SwipeFlashGame
          key={`flash-${domain}-${runKey}`}
          deck={activeDeck}
          itemMastery={arcade.itemMastery}
          formulaProgress={formulaProgress}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onRecordAnswer={recordAnswer}
          onComplete={handleCompleteRun}
          onBack={exitToLobby}
        />
      )}

      {activeGame === 'spell_forge' && !summary && (
        <SpellForgeGame
          key={`spell-${domain}-${runKey}`}
          deck={activeDeck}
          itemMastery={arcade.itemMastery}
          formulaProgress={formulaProgress}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          onRecordAnswer={recordAnswer}
          onComplete={handleCompleteRun}
          onBack={exitToLobby}
        />
      )}
    </section>
  );
}

/* ============================================================================
 * Shared Post-Run Summary Card
 * ============================================================================ */
function RunSummaryCard({
  summary,
  muted,
  onReplay,
  onBack,
}: {
  summary: RunSummary;
  muted: boolean;
  onReplay: () => void;
  onBack: () => void;
}) {
  const accuracy = summary.total > 0 ? Math.round((summary.correct / summary.total) * 100) : 100;
  const stars = accuracy >= 85 ? 3 : accuracy >= 55 ? 2 : 1;
  const gameMeta = MEMORY_GAME_CATALOG.find((g) => g.id === summary.game);

  return (
    <div className="mg-summary" data-testid="memory-summary">
      <div className="mg-summary-stars" aria-label={`${stars} ستاره از ۳`}>
        {[1, 2, 3].map((n) => (
          <Star
            key={n}
            size={34}
            fill={n <= stars ? 'currentColor' : 'none'}
            strokeWidth={2}
          />
        ))}
      </div>

      <div>
        <h3 className="mg-hero-title">
          {accuracy >= 85
            ? 'عالی! حافظه‌ات مثل ساعت کار کرد'
            : accuracy >= 55
              ? 'خوب بود! یک دور دیگر کاملاً قفل می‌شود'
              : 'شروع عالی برای شکستن نقطه‌ضعف‌ها'}
        </h3>
        <p className="mg-hero-desc">
          پایان دور «{gameMeta?.titleFa ?? 'بازی حافظه'}» — پاداش تکمیل دور اضافه شد.
        </p>
      </div>

      <div className="mg-summary-metrics">
        <div className="mg-stat-box">
          <div>
            <div className="mg-stat-val">{toPersianDigits(summary.score)}</div>
            <div className="mg-stat-label">امتیاز نهایی</div>
          </div>
        </div>
        <div className="mg-stat-box">
          <div>
            <div className="mg-stat-val">{toPersianDigits(accuracy)}٪</div>
            <div className="mg-stat-label">دقت پاسخ</div>
          </div>
        </div>
        <div className="mg-stat-box">
          <div>
            <div className="mg-stat-val">×{toPersianDigits(summary.maxCombo)}</div>
            <div className="mg-stat-label">بیشترین کمبو</div>
          </div>
        </div>
        <div className="mg-stat-box">
          <div>
            <div className="mg-stat-val">+{toPersianDigits(summary.earnedXp)} XP</div>
            <div className="mg-stat-label">تجربهٔ کسب‌شده</div>
          </div>
        </div>
      </div>

      {summary.missedCards.length > 0 && (
        <div className="mg-summary-missed">
          <strong>مرور سریع مواردی که در این دور خطا خوردند:</strong>
          {summary.missedCards.map((card) => (
            <div key={card.id} className="mg-summary-missed-item">
              <div className="mg-vault-top">
                <strong dir={card.kind === 'english' ? 'ltr' : 'rtl'}>
                  {card.latex ? (
                    <MathExpr expr={card.latex} />
                  ) : card.kind === 'english' ? (
                    card.frontTitle
                  ) : (
                    <RichText text={card.frontTitle} />
                  )}
                </strong>
                {card.speechText && (
                  <button
                    type="button"
                    className="mg-speak-btn"
                    onClick={() => speakEnglishTerm(card.speechText, muted)}
                  >
                    <Volume2 size={15} />
                  </button>
                )}
              </div>
              <div>
                <RichText text={card.meaningFa} />
              </div>
              <div className="mg-vault-meta">
                رمز حفظ: <RichText text={card.memoryHookFa} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mg-summary-actions">
        <button
          type="button"
          className="mg-play-btn"
          style={{ width: 'auto', padding: '0 1.4rem', '--card-accent': '#10b981' } as React.CSSProperties}
          onClick={onReplay}
        >
          <RotateCcw size={17} />
          دوباره بازی کن
        </button>
        <button type="button" className="mg-icon-btn" onClick={onBack}>
          <ArrowRight size={17} />
          بازگشت به سالن بازی
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * Game 1: Match Madness (Duolingo-style 5x2 Pair Matching across 3 Waves)
 * ============================================================================ */
function MatchMadnessGame({
  deck,
  muted,
  onToggleMute,
  onRecordAnswer,
  onComplete,
  onBack,
}: {
  deck: readonly MemoryGameCard[];
  muted: boolean;
  onToggleMute: () => void;
  onRecordAnswer: (card: MemoryGameCard, ok: boolean, combo: number) => number;
  onComplete: (summary: RunSummary) => void;
  onBack: () => void;
}) {
  const totalWaves = 3;
  const waveSize = Math.min(5, deck.length);
  const [waveIndex, setWaveIndex] = useState(0);
  const [wave, setWave] = useState<MatchWave>(() => buildMatchMadnessWave(deck, waveSize));
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [missedMap, setMissedMap] = useState<Record<string, MemoryGameCard>>({});
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);

  const evaluatePair = useCallback(
    (leftPairId: string, rightPairId: string) => {
      setAttempts((a) => a + 1);
      const card = wave.cardsById[leftPairId];
      if (leftPairId === rightPairId) {
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const points = 40 + Math.min(60, nextCombo * 12);
        const nextScore = score + points;
        const nextCorrect = correctCount + 1;
        const xpGain = card ? onRecordAnswer(card, true, nextCombo) : 10;
        const nextXp = earnedXp + xpGain;
        const nextMatched = [...matchedIds, leftPairId];

        playGameSfx(nextCombo >= 4 ? 'combo' : 'match', muted);
        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setScore(nextScore);
        setCorrectCount(nextCorrect);
        setEarnedXp(nextXp);
        setMatchedIds(nextMatched);
        setSelectedLeft(null);
        setSelectedRight(null);

        if (nextMatched.length >= wave.leftTiles.length) {
          if (waveIndex + 1 < totalWaves) {
            window.setTimeout(() => {
              setWaveIndex((w) => w + 1);
              setWave(buildMatchMadnessWave(deck, waveSize));
              setMatchedIds([]);
            }, 340);
          } else {
            const speedBonus = Math.max(0, 120 - elapsedSec);
            window.setTimeout(() => {
              onComplete({
                game: 'match_madness',
                score: nextScore + speedBonus,
                correct: nextCorrect,
                total: attempts + 1,
                maxCombo: nextMaxCombo,
                earnedXp: nextXp,
                missedCards: Object.values(missedMap),
              });
            }, 340);
          }
        }
      } else {
        playGameSfx('wrong', muted);
        setCombo(0);
        setWrongPair([leftPairId, rightPairId]);
        if (card) {
          const xpGain = onRecordAnswer(card, false, 0);
          setEarnedXp((x) => x + xpGain);
          setMissedMap((m) => ({ ...m, [card.id]: card }));
        }
        window.setTimeout(() => {
          setWrongPair(null);
          setSelectedLeft(null);
          setSelectedRight(null);
        }, 420);
      }
    },
    [
      attempts,
      combo,
      correctCount,
      deck,
      earnedXp,
      elapsedSec,
      matchedIds,
      maxCombo,
      missedMap,
      muted,
      onComplete,
      onRecordAnswer,
      score,
      wave,
      waveIndex,
      waveSize,
    ]
  );

  const handleClickLeft = (pairId: string, speechText?: string) => {
    if (matchedIds.includes(pairId) || wrongPair) return;
    if (speechText) speakEnglishTerm(speechText, muted);
    if (selectedRight) {
      evaluatePair(pairId, selectedRight);
    } else {
      setSelectedLeft((prev) => (prev === pairId ? null : pairId));
    }
  };

  const handleClickRight = (pairId: string) => {
    if (matchedIds.includes(pairId) || wrongPair) return;
    if (selectedLeft) {
      evaluatePair(selectedLeft, pairId);
    } else {
      setSelectedRight((prev) => (prev === pairId ? null : pairId));
    }
  };

  const totalPairs = totalWaves * waveSize;
  const donePairs = waveIndex * waveSize + matchedIds.length;
  const pct = Math.round((donePairs / Math.max(1, totalPairs)) * 100);

  return (
    <div className="mg-stage" data-testid="memory-stage-match_madness">
      <div className="mg-hud">
        <div className="mg-hud-left">
          <button type="button" className="mg-icon-btn" onClick={onBack}>
            <ArrowRight size={17} />
            خروج
          </button>
          <div className="mg-hud-progress-wrap">
            <div className="mg-hud-progress-label">
              <span>موج {toPersianDigits(waveIndex + 1)} از {toPersianDigits(totalWaves)}</span>
              <span>{toPersianDigits(donePairs)} / {toPersianDigits(totalPairs)} جفت</span>
            </div>
            <div className="mg-hud-bar">
              <div className="mg-hud-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="mg-hud-right">
          <span className="mg-hud-metric">
            <Clock size={15} />
            {toPersianDigits(elapsedSec)} ثانیه
          </span>
          <span className="mg-hud-metric" data-hot={combo >= 3}>
            <Flame size={15} />
            کمبو ×{toPersianDigits(combo)}
          </span>
          <span className="mg-hud-metric">
            <Trophy size={15} />
            {toPersianDigits(score)}
          </span>
          <button type="button" className="mg-icon-btn" onClick={onToggleMute} aria-label="تغییر صدا">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>

      <div className="mg-match-board">
        <div className="mg-match-col">
          <div className="mg-match-col-title">ستون واژه / فرمول</div>
          {wave.leftTiles.map((tile) => {
            const isMatched = matchedIds.includes(tile.pairId);
            const isWrong = wrongPair?.[0] === tile.pairId;
            const isSelected = selectedLeft === tile.pairId;
            const state = isMatched
              ? 'matched'
              : isWrong
                ? 'wrong'
                : isSelected
                  ? 'selected'
                  : 'idle';
            return (
              <button
                key={tile.tileId}
                type="button"
                className="mg-tile"
                data-state={state}
                disabled={isMatched}
                onClick={() => handleClickLeft(tile.pairId, tile.speechText)}
              >
                {renderTileContent(tile.text, tile.isLatex, tile.ltr)}
              </button>
            );
          })}
        </div>

        <div className="mg-match-col">
          <div className="mg-match-col-title">ستون معنا / مفهوم</div>
          {wave.rightTiles.map((tile) => {
            const isMatched = matchedIds.includes(tile.pairId);
            const isWrong = wrongPair?.[1] === tile.pairId;
            const isSelected = selectedRight === tile.pairId;
            const state = isMatched
              ? 'matched'
              : isWrong
                ? 'wrong'
                : isSelected
                  ? 'selected'
                  : 'idle';
            return (
              <button
                key={tile.tileId}
                type="button"
                className="mg-tile"
                data-state={state}
                disabled={isMatched}
                onClick={() => handleClickRight(tile.pairId)}
              >
                {renderTileContent(tile.text, tile.isLatex, tile.ltr)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Game 2: Lightning Blitz (Memrise Speed Review with 3 Hearts + 50/50 + Timer)
 * ============================================================================ */
function LightningBlitzGame({
  deck,
  allCards,
  itemMastery,
  formulaProgress,
  muted,
  onToggleMute,
  onRecordAnswer,
  onComplete,
  onBack,
}: {
  deck: readonly MemoryGameCard[];
  allCards: readonly MemoryGameCard[];
  itemMastery: MemoryArcadeProgress['itemMastery'];
  formulaProgress?: Record<string, FormulaMemoryState>;
  muted: boolean;
  onToggleMute: () => void;
  onRecordAnswer: (card: MemoryGameCard, ok: boolean, combo: number) => number;
  onComplete: (summary: RunSummary) => void;
  onBack: () => void;
}) {
  const [questions] = useState<BlitzQuestion[]>(() =>
    buildBlitzQuestions(deck, allCards, 10, itemMastery, formulaProgress)
  );
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [timedMode, setTimedMode] = useState(true);
  const [timeLeftMs, setTimeLeftMs] = useState(14000);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [usedFifty, setUsedFifty] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [missed, setMissed] = useState<MemoryGameCard[]>([]);

  const current = questions[index];
  const answered = selectedIdx !== null;

  const chooseOption = useCallback(
    (optIndex: number) => {
      if (!current || answered) return;
      setSelectedIdx(optIndex);
      const chosen = optIndex >= 0 ? current.options[optIndex] : null;
      const isCorrect = Boolean(chosen?.isCorrect);

      if (isCorrect) {
        const nextCombo = combo + 1;
        const speedBonus = timedMode ? Math.round((timeLeftMs / 14000) * 40) : 15;
        const xpGain = onRecordAnswer(current.card, true, nextCombo);
        playGameSfx(nextCombo >= 3 ? 'combo' : 'correct', muted);
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setScore((s) => s + 60 + speedBonus + nextCombo * 10);
        setCorrectCount((c) => c + 1);
        setEarnedXp((x) => x + xpGain);
      } else {
        const xpGain = onRecordAnswer(current.card, false, 0);
        playGameSfx('wrong', muted);
        setCombo(0);
        setHearts((h) => Math.max(0, h - 1));
        setEarnedXp((x) => x + xpGain);
        setMissed((prev) =>
          prev.some((c) => c.id === current.card.id) ? prev : [...prev, current.card]
        );
      }
    },
    [answered, combo, current, muted, onRecordAnswer, timeLeftMs, timedMode]
  );

  // Countdown tick when timedMode is active and waiting for answer
  useEffect(() => {
    if (!timedMode || answered || !current) return;
    const id = window.setInterval(() => {
      setTimeLeftMs((prev) => {
        if (prev <= 100) {
          chooseOption(-1);
          return 0;
        }
        return prev - 100;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [timedMode, answered, current, chooseOption]);

  const goNext = useCallback(() => {
    const outOfHearts = hearts <= 0;
    if (outOfHearts || index + 1 >= questions.length) {
      onComplete({
        game: 'lightning_blitz',
        score,
        correct: correctCount,
        total: index + 1,
        maxCombo,
        earnedXp,
        missedCards: missed,
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelectedIdx(null);
    setEliminated([]);
    setTimeLeftMs(14000);
  }, [correctCount, earnedXp, hearts, index, maxCombo, missed, onComplete, questions.length, score]);

  // Keyboard shortcuts 1-4, Enter/Space, Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
        return;
      }
      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (!eliminated.includes(idx)) chooseOption(idx);
      } else if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, chooseOption, eliminated, goNext, onBack]);

  const applyFiftyFifty = () => {
    if (usedFifty || answered || !current) return;
    const wrongIndices = current.options
      .map((o, idx) => (!o.isCorrect ? idx : -1))
      .filter((idx) => idx >= 0);
    setEliminated(wrongIndices.slice(0, 2));
    setUsedFifty(true);
  };

  if (!current) return null;
  const pct = Math.round(((index + (answered ? 1 : 0)) / questions.length) * 100);
  const timerPct = Math.max(0, Math.round((timeLeftMs / 14000) * 100));

  return (
    <div className="mg-stage" data-testid="memory-stage-lightning_blitz">
      <div className="mg-hud">
        <div className="mg-hud-left">
          <button type="button" className="mg-icon-btn" onClick={onBack}>
            <ArrowRight size={17} />
            خروج
          </button>
          <div className="mg-hud-progress-wrap">
            <div className="mg-hud-progress-label">
              <span>راند {toPersianDigits(index + 1)} از {toPersianDigits(questions.length)}</span>
              <span>{toPersianDigits(pct)}٪</span>
            </div>
            <div className="mg-hud-bar">
              <div className="mg-hud-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="mg-hud-right">
          <span className="mg-hud-metric" aria-label={`${hearts} جان باقی‌مانده`}>
            <span className="mg-hearts">
              {[1, 2, 3].map((h) => (
                <Heart
                  key={h}
                  size={16}
                  color={h <= hearts ? '#f43f5e' : '#94a3b8'}
                  fill={h <= hearts ? '#f43f5e' : 'none'}
                />
              ))}
            </span>
          </span>
          <span className="mg-hud-metric" data-hot={combo >= 3}>
            <Flame size={15} />
            ×{toPersianDigits(combo)}
          </span>
          <span className="mg-hud-metric">
            <Trophy size={15} />
            {toPersianDigits(score)}
          </span>
          <button
            type="button"
            className="mg-icon-btn"
            onClick={() => setTimedMode((t) => !t)}
          >
            <Clock size={15} />
            {timedMode ? 'تایمر روشن' : 'حالت آرام'}
          </button>
          <button
            type="button"
            className="mg-icon-btn"
            disabled={usedFifty || answered}
            onClick={applyFiftyFifty}
          >
            ۵۰/۵۰
          </button>
          <button type="button" className="mg-icon-btn" onClick={onToggleMute} aria-label="تغییر صدا">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>

      {timedMode && (
        <div className="mg-timer-track" aria-hidden="true">
          <div
            className="mg-timer-fill"
            data-urgent={timerPct < 30}
            style={{ width: `${timerPct}%` }}
          />
        </div>
      )}

      <div className="mg-prompt-card">
        <div className="mg-prompt-meta">
          <span>{current.card.badgeLabelFa}</span>
          <span>·</span>
          <span>{current.card.subLabel}</span>
          <span>·</span>
          <span>
            کنکور {current.card.seenYears.map((y) => toPersianDigits(y)).join('، ')}
          </span>
        </div>

        <div className="mg-prompt-main">
          {current.promptMode === 'meaning_to_formula' ? (
            <span>
              کدام فرمول مربوط به «<RichText text={current.card.frontTitle} />» است؟
            </span>
          ) : current.card.latex ? (
            <MathExpr expr={current.card.latex} display />
          ) : current.card.kind === 'english' ? (
            <span dir="ltr">{current.card.frontTitle}</span>
          ) : (
            <span dir="rtl">
              <RichText text={current.card.frontTitle} />
            </span>
          )}
        </div>

        {(current.card.pronunciation || current.card.speechText) && (
          <div className="mg-pronunciation-row">
            {current.card.pronunciation && <span dir="ltr">{current.card.pronunciation}</span>}
            {current.card.speechText && (
              <button
                type="button"
                className="mg-speak-btn"
                onClick={() => speakEnglishTerm(current.card.speechText, muted)}
              >
                <Volume2 size={15} />
                تلفظ
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mg-choices-grid">
        {current.options.map((opt, idx) => {
          let state: 'idle' | 'correct' | 'wrong' = 'idle';
          if (answered) {
            if (opt.isCorrect) state = 'correct';
            else if (selectedIdx === idx) state = 'wrong';
          }
          return (
            <button
              key={`${current.card.id}-opt-${idx}`}
              type="button"
              className="mg-choice-btn"
              data-state={state}
              data-eliminated={eliminated.includes(idx)}
              disabled={answered || eliminated.includes(idx)}
              onClick={() => chooseOption(idx)}
            >
              <span className="mg-choice-key">{toPersianDigits(idx + 1)}</span>
              <span className="mg-choice-content">
                {renderTileContent(opt.label, opt.isLatex, opt.ltr)}
              </span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className="mg-feedback-panel"
          data-correct={Boolean(selectedIdx >= 0 && current.options[selectedIdx]?.isCorrect)}
        >
          <div className="mg-feedback-top">
            <span className="mg-feedback-title">
              {selectedIdx >= 0 && current.options[selectedIdx]?.isCorrect ? (
                <>
                  <CheckCircle2 size={19} color="#10b981" />
                  درست زدی!
                </>
              ) : selectedIdx === -1 ? (
                <>
                  <Clock size={19} color="#f43f5e" />
                  زمان این راند تمام شد!
                </>
              ) : (
                <>
                  <XCircle size={19} color="#f43f5e" />
                  دقت کن — این نکته تلهٔ کنکوری دارد
                </>
              )}
            </span>
            <button
              type="button"
              className="mg-play-btn"
              style={{ width: 'auto', padding: '0 1.25rem', '--card-accent': '#0ea5e9' } as React.CSSProperties}
              onClick={goNext}
            >
              {hearts <= 0 || index + 1 >= questions.length ? 'مشاهدهٔ نتیجه' : 'راند بعدی (Enter)'}
            </button>
          </div>
          <div className="mg-feedback-grid">
            <div className="mg-feedback-note">
              <strong>رمز حفظ</strong>
              <RichText text={current.card.memoryHookFa} />
            </div>
            <div className="mg-feedback-note">
              <strong>تلهٔ طراح سنجش</strong>
              <RichText text={current.card.trapFa} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * Game 3: Cloze Builder (Duolingo Fill-in-the-Blank for Grammar, Vocab & Formulas)
 * ============================================================================ */
function ClozeBuilderGame({
  deck,
  itemMastery,
  formulaProgress,
  muted,
  onToggleMute,
  onRecordAnswer,
  onComplete,
  onBack,
}: {
  deck: readonly MemoryGameCard[];
  itemMastery: MemoryArcadeProgress['itemMastery'];
  formulaProgress?: Record<string, FormulaMemoryState>;
  muted: boolean;
  onToggleMute: () => void;
  onRecordAnswer: (card: MemoryGameCard, ok: boolean, combo: number) => number;
  onComplete: (summary: RunSummary) => void;
  onBack: () => void;
}) {
  const [questions] = useState<ClozeQuestion[]>(() =>
    buildClozeQuestions(deck, 8, itemMastery, formulaProgress)
  );
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [missed, setMissed] = useState<MemoryGameCard[]>([]);

  const current = questions[index];
  const answered = selectedIdx !== null;

  const chooseOption = useCallback(
    (optIndex: number) => {
      if (!current || answered) return;
      setSelectedIdx(optIndex);
      const chosen = current.options[optIndex];
      const isCorrect = Boolean(chosen?.isCorrect);

      if (isCorrect) {
        const nextCombo = combo + 1;
        const xpGain = onRecordAnswer(current.card, true, nextCombo);
        playGameSfx(nextCombo >= 3 ? 'combo' : 'correct', muted);
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setScore((s) => s + 80 + nextCombo * 15);
        setCorrectCount((c) => c + 1);
        setEarnedXp((x) => x + xpGain);
      } else {
        const xpGain = onRecordAnswer(current.card, false, 0);
        playGameSfx('wrong', muted);
        setCombo(0);
        setEarnedXp((x) => x + xpGain);
        setMissed((prev) =>
          prev.some((c) => c.id === current.card.id) ? prev : [...prev, current.card]
        );
      }
    },
    [answered, combo, current, muted, onRecordAnswer]
  );

  const goNext = useCallback(() => {
    if (index + 1 >= questions.length) {
      onComplete({
        game: 'cloze_builder',
        score,
        correct: correctCount,
        total: questions.length,
        maxCombo,
        earnedXp,
        missedCards: missed,
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelectedIdx(null);
  }, [correctCount, earnedXp, index, maxCombo, missed, onComplete, questions.length, score]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
      else if (!answered && ['1', '2', '3', '4'].includes(e.key)) chooseOption(Number(e.key) - 1);
      else if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, chooseOption, goNext, onBack]);

  if (!current) return null;
  const chosenOption = selectedIdx !== null ? current.options[selectedIdx] : null;
  const slotState = !answered ? 'idle' : chosenOption?.isCorrect ? 'correct' : 'wrong';
  const pct = Math.round(((index + (answered ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="mg-stage" data-testid="memory-stage-cloze_builder">
      <div className="mg-hud">
        <div className="mg-hud-left">
          <button type="button" className="mg-icon-btn" onClick={onBack}>
            <ArrowRight size={17} />
            خروج
          </button>
          <div className="mg-hud-progress-wrap">
            <div className="mg-hud-progress-label">
              <span>جملهٔ {toPersianDigits(index + 1)} از {toPersianDigits(questions.length)}</span>
              <span>{toPersianDigits(pct)}٪</span>
            </div>
            <div className="mg-hud-bar">
              <div className="mg-hud-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="mg-hud-right">
          <span className="mg-hud-metric" data-hot={combo >= 3}>
            <Flame size={15} />
            ×{toPersianDigits(combo)}
          </span>
          <span className="mg-hud-metric">
            <Trophy size={15} />
            {toPersianDigits(score)}
          </span>
          <button type="button" className="mg-icon-btn" onClick={onToggleMute} aria-label="تغییر صدا">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>

      <div className="mg-prompt-card">
        <div className="mg-prompt-meta">
          <span>{current.card.badgeLabelFa}</span>
          <span>·</span>
          <span>
            کنکور {current.card.seenYears.map((y) => toPersianDigits(y)).join('، ')}
          </span>
        </div>

        <p
          className="mg-cloze-sentence"
          dir={current.card.clozePromptLtr ? 'ltr' : 'rtl'}
        >
          {current.card.clozePromptLtr ? current.beforeBlank : <RichText text={current.beforeBlank} />}
          <span className="mg-cloze-slot" data-state={slotState}>
            {chosenOption
              ? renderTileContent(chosenOption.label, chosenOption.isLatex, chosenOption.ltr)
              : '؟'}
          </span>
          {current.card.clozePromptLtr ? current.afterBlank : <RichText text={current.afterBlank} />}
        </p>

        <div className="mg-vault-meta">
          معنا / راهنما: <RichText text={current.card.meaningFa} />
        </div>
      </div>

      <div className="mg-choices-grid">
        {current.options.map((opt, idx) => {
          let state: 'idle' | 'correct' | 'wrong' = 'idle';
          if (answered) {
            if (opt.isCorrect) state = 'correct';
            else if (selectedIdx === idx) state = 'wrong';
          }
          return (
            <button
              key={opt.id}
              type="button"
              className="mg-choice-btn"
              data-state={state}
              disabled={answered}
              onClick={() => chooseOption(idx)}
            >
              <span className="mg-choice-key">{toPersianDigits(idx + 1)}</span>
              <span className="mg-choice-content">
                {renderTileContent(opt.label, opt.isLatex, opt.ltr)}
              </span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mg-feedback-panel" data-correct={Boolean(chosenOption?.isCorrect)}>
          <div className="mg-feedback-top">
            <span className="mg-feedback-title">
              {chosenOption?.isCorrect ? (
                <>
                  <CheckCircle2 size={19} color="#10b981" />
                  دقیقاً در جای خودش نشست!
                </>
              ) : (
                <>
                  <XCircle size={19} color="#f43f5e" />
                  پاسخ درست:{' '}
                  {renderTileContent(
                    current.card.clozeAnswer,
                    current.card.clozeAnswerIsLatex,
                    current.card.clozeAnswerLtr
                  )}
                </>
              )}
            </span>
            <button
              type="button"
              className="mg-play-btn"
              style={{ width: 'auto', padding: '0 1.25rem', '--card-accent': '#8b5cf6' } as React.CSSProperties}
              onClick={goNext}
            >
              {index + 1 >= questions.length ? 'پایان و نتیجه' : 'جملهٔ بعدی (Enter)'}
            </button>
          </div>
          <div className="mg-feedback-grid">
            <div className="mg-feedback-note">
              <strong>رمز حفظ</strong>
              <RichText text={current.card.memoryHookFa} />
            </div>
            <div className="mg-feedback-note">
              <strong>تلهٔ طراح</strong>
              <RichText text={current.card.trapFa} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * Game 4: Smart 3D Flip Flashcards (Anki / Active Recall)
 * ============================================================================ */
function SwipeFlashGame({
  deck,
  itemMastery,
  formulaProgress,
  muted,
  onToggleMute,
  onRecordAnswer,
  onComplete,
  onBack,
}: {
  deck: readonly MemoryGameCard[];
  itemMastery: MemoryArcadeProgress['itemMastery'];
  formulaProgress?: Record<string, FormulaMemoryState>;
  muted: boolean;
  onToggleMute: () => void;
  onRecordAnswer: (card: MemoryGameCard, ok: boolean, combo: number) => number;
  onComplete: (summary: RunSummary) => void;
  onBack: () => void;
}) {
  const [cards] = useState<MemoryGameCard[]>(() =>
    selectPrioritizedDeck(deck, itemMastery, formulaProgress, 10)
  );
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [missed, setMissed] = useState<MemoryGameCard[]>([]);

  const current = cards[index];

  const handleFlip = useCallback(() => {
    playGameSfx('flip', muted);
    setFlipped((f) => !f);
  }, [muted]);

  const rateCard = useCallback(
    (knewIt: boolean) => {
      if (!current) return;
      const nextCombo = knewIt ? combo + 1 : 0;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      const xpGain = onRecordAnswer(current, knewIt, nextCombo);
      const nextXp = earnedXp + xpGain;
      const nextScore = score + (knewIt ? 70 + nextCombo * 10 : 15);
      const nextCorrect = correctCount + (knewIt ? 1 : 0);
      const nextMissed = knewIt
        ? missed
        : missed.some((c) => c.id === current.id)
          ? missed
          : [...missed, current];

      playGameSfx(knewIt ? 'correct' : 'wrong', muted);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setEarnedXp(nextXp);
      setMissed(nextMissed);

      if (index + 1 >= cards.length) {
        onComplete({
          game: 'swipe_flash',
          score: nextScore,
          correct: nextCorrect,
          total: cards.length,
          maxCombo: nextMaxCombo,
          earnedXp: nextXp,
          missedCards: nextMissed,
        });
      } else {
        setIndex((i) => i + 1);
        setFlipped(false);
      }
    },
    [
      cards.length,
      combo,
      correctCount,
      current,
      earnedXp,
      index,
      maxCombo,
      missed,
      muted,
      onComplete,
      onRecordAnswer,
      score,
    ]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleFlip();
      } else if (flipped && e.key === '1') {
        rateCard(false);
      } else if (flipped && e.key === '2') {
        rateCard(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, handleFlip, onBack, rateCard]);

  if (!current) return null;
  const pct = Math.round((index / cards.length) * 100);

  return (
    <div className="mg-stage" data-testid="memory-stage-swipe_flash">
      <div className="mg-hud">
        <div className="mg-hud-left">
          <button type="button" className="mg-icon-btn" onClick={onBack}>
            <ArrowRight size={17} />
            خروج
          </button>
          <div className="mg-hud-progress-wrap">
            <div className="mg-hud-progress-label">
              <span>کارت {toPersianDigits(index + 1)} از {toPersianDigits(cards.length)}</span>
              <span>{toPersianDigits(pct)}٪</span>
            </div>
            <div className="mg-hud-bar">
              <div className="mg-hud-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="mg-hud-right">
          <span className="mg-hud-metric" data-hot={combo >= 3}>
            <Flame size={15} />
            ×{toPersianDigits(combo)}
          </span>
          <span className="mg-hud-metric">
            <Trophy size={15} />
            {toPersianDigits(score)}
          </span>
          <button type="button" className="mg-icon-btn" onClick={onToggleMute} aria-label="تغییر صدا">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>

      <div className="mg-flash-scene">
        <div
          className="mg-flash-card"
          data-flipped={flipped}
          role="button"
          tabIndex={0}
          aria-label={flipped ? 'پشت فلش‌کارت — برای برگشت کلیک کن' : 'روی فلش‌کارت — برای دیدن پاسخ کلیک کن'}
          onClick={handleFlip}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleFlip();
            }
          }}
        >
          {/* Front */}
          <div className="mg-flash-face">
            <div className="mg-prompt-meta">
              <span>{current.badgeLabelFa}</span>
              <span>·</span>
              <span>{current.subLabel}</span>
              <span>·</span>
              <span>کنکور {current.seenYears.map((y) => toPersianDigits(y)).join('، ')}</span>
            </div>

            <div className="mg-flash-front-center">
              <div className="mg-prompt-main">
                {current.latex ? (
                  <MathExpr expr={current.latex} display />
                ) : current.kind === 'english' ? (
                  <span dir="ltr">{current.frontTitle}</span>
                ) : (
                  <span dir="rtl">
                    <RichText text={current.frontTitle} />
                  </span>
                )}
              </div>

              {(current.pronunciation || current.speechText) && (
                <div className="mg-pronunciation-row">
                  {current.pronunciation && <span dir="ltr">{current.pronunciation}</span>}
                  {current.speechText && (
                    <button
                      type="button"
                      className="mg-speak-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakEnglishTerm(current.speechText, muted);
                      }}
                    >
                      <Volume2 size={15} />
                      تلفظ
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="mg-vault-meta" style={{ textAlign: 'center' }}>
              ابتدا معنا را در ذهن بگو، سپس کارت را لمس کن یا Space بزن
            </div>
          </div>

          {/* Back */}
          <div className="mg-flash-face mg-flash-back">
            <div className="mg-vault-top">
              <strong dir={current.kind === 'english' ? 'ltr' : 'rtl'}>
                {current.kind === 'english' ? current.frontTitle : <RichText text={current.frontTitle} />}
              </strong>
              <span className="mg-vault-meta">{current.badgeLabelFa}</span>
            </div>

            <div className="mg-vault-meaning">
              <RichText text={current.meaningFa} />
            </div>

            <div className="mg-vault-notes">
              <div className="mg-vault-note-row">
                <strong>رمز حفظ: </strong>
                <RichText text={current.memoryHookFa} />
              </div>
              <div className="mg-vault-note-row">
                <strong>تلهٔ طراح: </strong>
                <RichText text={current.trapFa} />
              </div>
              <div className="mg-vault-note-row" dir={current.exampleLtr ? 'ltr' : 'rtl'}>
                {current.exampleLtr ? current.exampleText : <RichText text={current.exampleText} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      {!flipped ? (
        <div className="mg-summary-actions">
          <button
            type="button"
            className="mg-play-btn"
            style={{ width: 'auto', padding: '0 1.6rem', '--card-accent': '#10b981' } as React.CSSProperties}
            onClick={handleFlip}
          >
            نمایش پاسخ و رمز حفظ (Space)
          </button>
        </div>
      ) : (
        <div className="mg-flash-actions">
          <button
            type="button"
            className="mg-rate-btn"
            data-kind="hard"
            onClick={() => rateCard(false)}
          >
            <XCircle size={18} />
            سخت بود — مرور دوباره (۱)
          </button>
          <button
            type="button"
            className="mg-rate-btn"
            data-kind="know"
            onClick={() => rateCard(true)}
          >
            <CheckCircle2 size={18} />
            بلدم! +XP (۲)
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * Game 5: Spell Forge (Word/Letter Scramble + Formula Parameter Forge)
 * ============================================================================ */
function SpellForgeGame({
  deck,
  itemMastery,
  formulaProgress,
  muted,
  onToggleMute,
  onRecordAnswer,
  onComplete,
  onBack,
}: {
  deck: readonly MemoryGameCard[];
  itemMastery: MemoryArcadeProgress['itemMastery'];
  formulaProgress?: Record<string, FormulaMemoryState>;
  muted: boolean;
  onToggleMute: () => void;
  onRecordAnswer: (card: MemoryGameCard, ok: boolean, combo: number) => number;
  onComplete: (summary: RunSummary) => void;
  onBack: () => void;
}) {
  const [challenges] = useState<SpellChallenge[]>(() =>
    selectPrioritizedDeck(deck, itemMastery, formulaProgress, 7).map((c) => buildSpellChallenge(c))
  );
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<SpellToken[]>([]);
  const [typedText, setTypedText] = useState('');
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [hintsUsed, setHintsUsed] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [missed, setMissed] = useState<MemoryGameCard[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const current = challenges[index];
  const placedIds = useMemo(() => new Set(placed.map((t) => t.id)), [placed]);

  const submitAnswer = useCallback(() => {
    if (!current || result !== 'idle') return;
    const candidate =
      typedText.trim().length > 0 ? typedText : placed.map((t) => t.value);
    const ok = checkSpellAnswer(current, candidate);
    setResult(ok ? 'correct' : 'wrong');

    if (ok) {
      const nextCombo = combo + 1;
      const xpGain = onRecordAnswer(current.card, true, nextCombo);
      playGameSfx(nextCombo >= 3 ? 'combo' : 'correct', muted);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setScore((s) => s + Math.max(40, 100 - hintsUsed * 15) + nextCombo * 15);
      setCorrectCount((c) => c + 1);
      setEarnedXp((x) => x + xpGain);
    } else {
      const xpGain = onRecordAnswer(current.card, false, 0);
      playGameSfx('wrong', muted);
      setCombo(0);
      setEarnedXp((x) => x + xpGain);
      setMissed((prev) =>
        prev.some((c) => c.id === current.card.id) ? prev : [...prev, current.card]
      );
    }
  }, [combo, current, hintsUsed, muted, onRecordAnswer, placed, result, typedText]);

  const goNext = useCallback(() => {
    if (index + 1 >= challenges.length) {
      onComplete({
        game: 'spell_forge',
        score,
        correct: correctCount,
        total: challenges.length,
        maxCombo,
        earnedXp,
        missedCards: missed,
      });
      return;
    }
    setIndex((i) => i + 1);
    setPlaced([]);
    setTypedText('');
    setResult('idle');
    setHintsUsed(0);
  }, [challenges.length, correctCount, earnedXp, index, maxCombo, missed, onComplete, score]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
      else if (result !== 'idle' && e.key === 'Enter') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, onBack, result]);

  const useHint = () => {
    if (!current || result !== 'idle') return;
    // Find first mismatching position and snap the right tile into place
    const nextPos = placed.findIndex((t, i) => t.value !== current.targetTokens[i]);
    const targetIdx = nextPos === -1 ? placed.length : nextPos;
    if (targetIdx >= current.targetTokens.length) return;
    const prefix = placed.slice(0, targetIdx);
    const usedIds = new Set(prefix.map((t) => t.id));
    const neededValue = current.targetTokens[targetIdx];
    const matchTile = current.scrambledTiles.find(
      (t) => t.value === neededValue && !usedIds.has(t.id)
    );
    if (matchTile) {
      setPlaced([...prefix, matchTile]);
      setTypedText('');
      setHintsUsed((h) => h + 1);
    }
  };

  if (!current) return null;
  const pct = Math.round(((index + (result !== 'idle' ? 1 : 0)) / challenges.length) * 100);
  const isEnglishSpell = current.card.spellMode !== 'formula_tokens';

  return (
    <div className="mg-stage" data-testid="memory-stage-spell_forge">
      <div className="mg-hud">
        <div className="mg-hud-left">
          <button type="button" className="mg-icon-btn" onClick={onBack}>
            <ArrowRight size={17} />
            خروج
          </button>
          <div className="mg-hud-progress-wrap">
            <div className="mg-hud-progress-label">
              <span>چالش {toPersianDigits(index + 1)} از {toPersianDigits(challenges.length)}</span>
              <span>{toPersianDigits(pct)}٪</span>
            </div>
            <div className="mg-hud-bar">
              <div className="mg-hud-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="mg-hud-right">
          <span className="mg-hud-metric" data-hot={combo >= 3}>
            <Flame size={15} />
            ×{toPersianDigits(combo)}
          </span>
          <span className="mg-hud-metric">
            <Trophy size={15} />
            {toPersianDigits(score)}
          </span>
          <button type="button" className="mg-icon-btn" onClick={onToggleMute} aria-label="تغییر صدا">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>

      <div className="mg-prompt-card">
        <div className="mg-prompt-meta">
          <span>{current.card.badgeLabelFa}</span>
          <span>·</span>
          <span>
            {isEnglishSpell ? 'واژه یا ساختار انگلیسی را بساز' : 'پارامترهای کلیدی فرمول را بچین'}
          </span>
        </div>

        {current.card.latex && (
          <div className="mg-prompt-main">
            <MathExpr expr={current.card.latex} display />
          </div>
        )}

        <div className="mg-vault-meaning">
          <RichText text={current.card.meaningFa} />
        </div>
        <div className="mg-vault-meta">
          رمز حفظ: <RichText text={current.card.memoryHookFa} />
        </div>

        {current.card.speechText && (
          <button
            type="button"
            className="mg-speak-btn"
            onClick={() => speakEnglishTerm(current.card.speechText, muted)}
          >
            <Volume2 size={15} />
            شنیدن تلفظ برای راهنمایی
          </button>
        )}
      </div>

      {/* Answer Tray */}
      <div
        className="mg-spell-tray"
        data-state={result}
        dir={isEnglishSpell ? 'ltr' : 'rtl'}
      >
        {placed.length === 0 ? (
          <span className="mg-vault-meta">
            روی کاشی‌های زیر بزن تا این کادر کامل شود...
          </span>
        ) : (
          placed.map((token) => (
            <button
              key={`placed-${token.id}`}
              type="button"
              className="mg-spell-chip"
              data-placed="true"
              disabled={result !== 'idle'}
              onClick={() => setPlaced((prev) => prev.filter((p) => p.id !== token.id))}
            >
              {token.value}
            </button>
          ))
        )}
      </div>

      {/* Scrambled Tile Bank */}
      <div className="mg-spell-bank" dir={isEnglishSpell ? 'ltr' : 'rtl'}>
        {current.scrambledTiles.map((token) => {
          const used = placedIds.has(token.id);
          return (
            <button
              key={token.id}
              type="button"
              className="mg-spell-chip"
              disabled={used || result !== 'idle'}
              style={{ opacity: used ? 0.25 : 1 }}
              onClick={() => {
                setPlaced((prev) => [...prev, token]);
                setTypedText('');
              }}
            >
              {token.value}
            </button>
          );
        })}
      </div>

      {/* Optional direct typing for English mode + action bar */}
      {result === 'idle' && (
        <div className="mg-spell-input-row">
          {isEnglishSpell && (
            <input
              ref={inputRef}
              type="text"
              dir="ltr"
              className="mg-spell-input"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitAnswer();
                }
              }}
              placeholder="یا مستقیم اینجا تایپ کن (Enter)..."
              aria-label="تایپ مستقیم پاسخ انگلیسی"
            />
          )}

          <button type="button" className="mg-icon-btn" onClick={useHint}>
            <HelpCircle size={16} />
            راهنما
          </button>

          <button
            type="button"
            className="mg-icon-btn"
            onClick={() => {
              setPlaced([]);
              setTypedText('');
            }}
          >
            پاک کردن
          </button>

          <button
            type="button"
            className="mg-play-btn"
            style={{ width: 'auto', padding: '0 1.4rem', '--card-accent': '#ec4899' } as React.CSSProperties}
            disabled={placed.length === 0 && typedText.trim().length === 0}
            onClick={submitAnswer}
          >
            بررسی پاسخ
          </button>
        </div>
      )}

      {result !== 'idle' && (
        <div className="mg-feedback-panel" data-correct={result === 'correct'}>
          <div className="mg-feedback-top">
            <span className="mg-feedback-title">
              {result === 'correct' ? (
                <>
                  <CheckCircle2 size={19} color="#10b981" />
                  آفرین! کاملاً دقیق چیدی
                </>
              ) : (
                <>
                  <XCircle size={19} color="#f43f5e" />
                  پاسخ درست:{' '}
                  <span dir={isEnglishSpell ? 'ltr' : 'rtl'}>
                    {current.targetTokens.join(current.joiner)}
                  </span>
                </>
              )}
            </span>
            <button
              type="button"
              className="mg-play-btn"
              style={{ width: 'auto', padding: '0 1.25rem', '--card-accent': '#ec4899' } as React.CSSProperties}
              onClick={goNext}
            >
              {index + 1 >= challenges.length ? 'پایان و نتیجه' : 'چالش بعدی (Enter)'}
            </button>
          </div>
          <div className="mg-feedback-note">
            <strong>تلهٔ طراح: </strong>
            <RichText text={current.card.trapFa} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * Game 0: True or Trap? (One-Thumb Couch Verdict — Zero Pen, Zero Typing!)
 * ============================================================================ */
function TrueOrTrapGame({
  deck,
  allDomainCards,
  itemMastery,
  formulaProgress,
  muted,
  onToggleMute,
  onRecordAnswer,
  onComplete,
  onBack,
}: {
  deck: readonly MemoryGameCard[];
  allDomainCards: readonly MemoryGameCard[];
  itemMastery: MemoryArcadeProgress['itemMastery'];
  formulaProgress?: Record<string, FormulaMemoryState>;
  muted: boolean;
  onToggleMute: () => void;
  onRecordAnswer: (card: MemoryGameCard, ok: boolean, combo: number) => number;
  onComplete: (summary: RunSummary) => void;
  onBack: () => void;
}) {
  const [questions] = useState<TrueOrTrapQuestion[]>(() =>
    buildTrueOrTrapQuestions(deck, allDomainCards, 10, itemMastery, formulaProgress)
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [missed, setMissed] = useState<MemoryGameCard[]>([]);

  const current = questions[index];
  const answered = picked !== null;
  const wasCorrect = answered && current ? picked === current.isTrue : false;

  const chooseVerdict = useCallback(
    (userSaysTrue: boolean) => {
      if (!current || answered) return;
      setPicked(userSaysTrue);
      const isCorrect = userSaysTrue === current.isTrue;

      if (isCorrect) {
        const nextCombo = combo + 1;
        const xpGain = onRecordAnswer(current.card, true, nextCombo);
        playGameSfx(nextCombo >= 3 ? 'combo' : 'correct', muted);
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setScore((s) => s + 75 + nextCombo * 12);
        setCorrectCount((c) => c + 1);
        setEarnedXp((x) => x + xpGain);
      } else {
        const xpGain = onRecordAnswer(current.card, false, 0);
        playGameSfx('wrong', muted);
        setCombo(0);
        setEarnedXp((x) => x + xpGain);
        setMissed((prev) =>
          prev.some((c) => c.id === current.card.id) ? prev : [...prev, current.card]
        );
      }
    },
    [answered, combo, current, muted, onRecordAnswer]
  );

  const goNext = useCallback(() => {
    if (index + 1 >= questions.length) {
      onComplete({
        game: 'true_or_trap',
        score,
        correct: correctCount,
        total: questions.length,
        maxCombo,
        earnedXp,
        missedCards: missed,
      });
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
  }, [correctCount, earnedXp, index, maxCombo, missed, onComplete, questions.length, score]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
        return;
      }
      if (!answered) {
        if (e.key === '1' || e.key === 'ArrowLeft') {
          e.preventDefault();
          chooseVerdict(false);
        } else if (e.key === '2' || e.key === 'ArrowRight') {
          e.preventDefault();
          chooseVerdict(true);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, chooseVerdict, goNext, onBack]);

  if (!current) return null;
  const pct = Math.round(((index + (answered ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="mg-stage" data-testid="memory-stage-true_or_trap">
      <div className="mg-hud">
        <div className="mg-hud-left">
          <button type="button" className="mg-icon-btn" onClick={onBack}>
            <ArrowRight size={17} />
            خروج
          </button>
          <div className="mg-hud-progress-wrap">
            <div className="mg-hud-progress-label">
              <span>کارت {toPersianDigits(index + 1)} از {toPersianDigits(questions.length)}</span>
              <span>{toPersianDigits(pct)}٪</span>
            </div>
            <div className="mg-hud-bar">
              <div className="mg-hud-bar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        <div className="mg-hud-right">
          <span className="mg-hud-metric" data-hot={combo >= 3}>
            <Flame size={15} />
            ×{toPersianDigits(combo)}
          </span>
          <span className="mg-hud-metric">
            <Trophy size={15} />
            {toPersianDigits(score)}
          </span>
          <button type="button" className="mg-icon-btn" onClick={onToggleMute} aria-label="تغییر صدا">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>

      <div
        className="mg-tot-card"
        data-verdict={!answered ? 'idle' : wasCorrect ? 'correct' : 'wrong'}
      >
        <div className="mg-prompt-meta">
          {!current.card.subLabel.startsWith(current.card.badgeLabelFa) && (
            <>
              <span>{current.card.badgeLabelFa}</span>
              <span>·</span>
            </>
          )}
          <span>{current.card.subLabel}</span>
          <span>·</span>
          <span>کنکور {current.card.seenYears.map((y) => toPersianDigits(y)).join('، ')}</span>
        </div>

        {current.mode === 'statement' ? (
          <div className="mg-tot-statement">
            <RichText text={current.statementText ?? ''} />
          </div>
        ) : (
          <>
            <div className="mg-prompt-main">
              {renderTileContent(
                current.promptText ?? current.card.frontTitle,
                Boolean(current.promptIsLatex),
                Boolean(current.promptLtr)
              )}
            </div>
            {current.card.speechText && (
              <button
                type="button"
                className="mg-speak-btn"
                onClick={() => speakEnglishTerm(current.card.speechText, muted)}
              >
                <Volume2 size={15} />
                تلفظ
              </button>
            )}
            <div className="mg-tot-claim-box">
              <span className="mg-tot-claim-label">آیا این معنا / پاسخ درست است یا تله؟</span>
              <div className="mg-tot-claim-text">
                <RichText text={current.claimedText ?? ''} />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mg-tot-actions">
        <button
          type="button"
          className="mg-tot-btn"
          data-choice="true"
          data-dim={answered && picked !== true}
          disabled={answered}
          onClick={() => chooseVerdict(true)}
          data-testid="tot-btn-true"
        >
          <Check size={22} strokeWidth={3} />
          درسته!
        </button>

        <button
          type="button"
          className="mg-tot-btn"
          data-choice="trap"
          data-dim={answered && picked !== false}
          disabled={answered}
          onClick={() => chooseVerdict(false)}
          data-testid="tot-btn-trap"
        >
          <X size={22} strokeWidth={3} />
          تله است!
        </button>
      </div>

      {answered && (
        <div className="mg-feedback-panel" data-correct={wasCorrect}>
          <div className="mg-feedback-top">
            <span className="mg-feedback-title">
              {wasCorrect ? (
                <>
                  <CheckCircle2 size={19} color="#10b981" />
                  {current.isTrue
                    ? 'ایول! دقیقاً درست تشخیص دادی'
                    : 'مچ طراح سنجش رو گرفتی! این تله بود'}
                </>
              ) : (
                <>
                  <XCircle size={19} color="#f43f5e" />
                  {current.isTrue
                    ? 'این جمله کاملاً درست بود!'
                    : 'افتادی توی تلهٔ طراح!'}
                </>
              )}
            </span>
            <button
              type="button"
              className="mg-play-btn"
              style={{ width: 'auto', padding: '0 1.25rem', '--card-accent': '#f43f5e' } as React.CSSProperties}
              onClick={goNext}
              data-testid="tot-btn-next"
            >
              {index + 1 >= questions.length ? 'مشاهدهٔ نتیجه' : 'کارت بعدی (Enter)'}
            </button>
          </div>

          <div className="mg-feedback-grid">
            <div className="mg-feedback-note">
              <strong>حقیقت کنکوری</strong>
              <RichText text={current.correctTruthFa} />
            </div>
            <div className="mg-feedback-note">
              <strong>{current.isTrue ? 'رمز حفظ فوری' : 'تلهٔ طراح سنجش'}</strong>
              <RichText text={current.explanationFa} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
