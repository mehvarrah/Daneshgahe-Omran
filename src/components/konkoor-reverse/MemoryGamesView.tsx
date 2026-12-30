import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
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
  eliminateWrongOptions,
  buildClozeQuestions,
  buildConceptMemoryCards,
  buildEnglishMemoryCards,
  buildFormulaMemoryCards,
  buildMatchMadnessRound,
  buildMathMemoryCards,
  buildMentalCalcMemoryCards,
  buildShortcutMemoryCards,
  buildSpellChallenge,
  buildTrueOrTrapQuestions,
  checkSpellAnswer,
  spellInputTiles,
  suggestSpellTile,
  computeVaultSummaries,
  filterMemoryCards,
  finalizeGameRun,
  getCardMasteryLevel,
  MEMORY_GAME_CATALOG,
  recordMemoryAnswer,
  memoryAnswerXp,
  selectPrioritizedDeck,
  toggleCardMasteredManual,
  type BlitzQuestion,
  type ClozeQuestion,
  type MatchTile,
  type MemoryGameCard,
  type SpellChallenge,
  type SpellToken,
  type TrueOrTrapQuestion,
} from '../../lib/konkoor_reverse/memory_games_engine';
import {normalizeSearchText} from '../../lib/konkoor_reverse/shortcuts_filter';
import { toPersianDigits } from '../../lib/konkoor_reverse/scoring';
import { CouchAutoFeedStage } from './CouchAutoFeedStage';
import { playGameSfx, speakEnglishTerm } from './game_audio';
import { GameHeader, CardSource } from './GameHeader';
import { ignoreGameKey } from './game_keys';
import { MemoryVaultBrowser } from './MemoryVaultBrowser';
import { MathExpr, RichText } from './RichText';
import './memory_games.css';

interface MemoryGamesViewProps {
  arcade: MemoryArcadeProgress;
  formulaProgress?: Record<string, FormulaMemoryState>;
  domain: MemoryDomain;
  onChangeDomain: (domain: MemoryDomain) => void;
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

function revealFeedback(panel: HTMLDivElement | null) {
  if (!panel) return;
  panel.querySelector('button')?.focus({preventScroll: true});
  panel.scrollIntoView({block: 'nearest'});
}

function roundSteps(
  items: readonly (MemoryGameCard | {card: MemoryGameCard})[],
  completed: number,
  missed: MemoryGameCard[]
) {
  return items.map((item, index) => {
    if (index >= completed) return index === completed ? 'current' : 'pending';
    const card = 'card' in item ? item.card : item;
    return missed.some(m => m.id === card.id) ? 'miss' : 'hit';
  });
}

function RoundHeader({kind, ...props}: Omit<React.ComponentProps<typeof GameHeader>, 'title' | 'icon'> & {kind: MemoryGameKind}) {
  const game = MEMORY_GAME_CATALOG.find(g => g.id === kind)!;
  return <GameHeader {...props} title={game.titleFa} icon={GAME_ICONS[kind]}/>;
}

interface DomainMeta {
  id: MemoryDomain;
  tabTitleFa: string;
  tabShortDescFa: string;
  vaultBtnFa: string;
  icon: typeof Languages;
}

const DOMAIN_META_LIST: readonly DomainMeta[] = [
  {
    id: 'english',
    tabTitleFa: 'زبان و گرامر',
    tabShortDescFa: 'واژه، فریزال‌ورب، گرامر',
    vaultBtnFa: 'گنجینهٔ زبان',
    icon: Languages,
  },
  {
    id: 'math',
    tabTitleFa: 'ریاضیات بی‌قلم',
    tabShortDescFa: 'لاپلاس، ODE، ماتریس، فوریه',
    vaultBtnFa: 'گنجینهٔ ریاضی',
    icon: Calculator,
  },
  {
    id: 'mental',
    tabTitleFa: 'محاسبهٔ ذهنی',
    tabShortDescFa: 'عددگذاری، مقیاس، تقریب',
    vaultBtnFa: 'گنجینهٔ ذهنی',
    icon: Brain,
  },
  {
    id: 'formulas',
    tabTitleFa: 'فرمول‌های مهندسی',
    tabShortDescFa: 'ریاضی تا طراحی (لایتنر)',
    vaultBtnFa: 'گنجینهٔ فرمول‌ها',
    icon: Sigma,
  },
  {
    id: 'shortcuts',
    tabTitleFa: 'میان‌بُر و واحدها',
    tabShortDescFa: 'ترفند سریع، تقریب، واحد',
    vaultBtnFa: 'گنجینهٔ میان‌بُرها',
    icon: Zap,
  },
  {
    id: 'concepts',
    tabTitleFa: 'آیین‌نامه و تکراری‌ها',
    tabShortDescFa: 'خاک، بتن، سازه، تکراری',
    vaultBtnFa: 'گنجینهٔ مفاهیم',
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
  domain,
  onChangeDomain,
  onUpdateArcade,
  onReviewFormula,
}: MemoryGamesViewProps) {
  const [surfaceMode, setSurfaceMode] = useState<'games' | 'vault'>('games');
  const [deckFilter, setDeckFilter] = useState<MemoryDeckFilter>('all');
  const [selection, setSelection] = useState<MemoryGameCard[] | null>(null);
  const [muted, setMuted] = useState(false);
  const root = useRef<HTMLElement>(null);
  const [activeGame, setActiveGame] = useState<MemoryGameKind | null>(null);
  const [couchMode, setCouchMode] = useState(false);
  const [runDeck, setRunDeck] = useState<MemoryGameCard[]>([]);
  const [runKey, setRunKey] = useState(0);
  const [summary, setSummary] = useState<RunSummary | null>(null);

  useEffect(() => {
    if (!activeGame && !couchMode) return;
    const stage = root.current?.querySelector<HTMLElement>('.mg-stage, .mg-summary');
    if (!stage) return;
    stage.tabIndex = -1;
    stage.focus({preventScroll:true});
    stage.scrollIntoView({block:'start'});
  }, [activeGame, couchMode, summary, runKey]);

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
    return selection ?? filterMemoryCards(domainCards, deckFilter, arcade.itemMastery, formulaProgress);
  }, [selection, domainCards, deckFilter, arcade.itemMastery, formulaProgress]);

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
    if (nextDomain === domain) return;
    onChangeDomain(nextDomain);
    setSelection(null);
    setDeckFilter('all');
    setActiveGame(null);
    setCouchMode(false);
    setSummary(null);
  }, [domain, onChangeDomain]);

  const recordAnswer = useCallback(
    (card: MemoryGameCard, isCorrect: boolean, comboAfter: number): number => {
      onUpdateArcade(prev => recordMemoryAnswer(prev, card.id, isCorrect, comboAfter).next);
      if (card.sourceFormulaId && onReviewFormula) {
        onReviewFormula(card.sourceFormulaId, isCorrect ? 'good' : 'again');
      }
      return memoryAnswerXp(isCorrect, comboAfter);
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

  const startGame = (kind: MemoryGameKind) => {
    // A correct answer can remove a card from the weak deck during play.
    if (!summary) setRunDeck(activeDeck);
    setSummary(null);
    setActiveGame(kind);
    setRunKey((k) => k + 1);
  };

  const exitToLobby = useCallback(() => {
    const target = activeGame ? 'memory-play-' + activeGame : 'memory-couch-mode-btn';
    setActiveGame(null);
    setCouchMode(false);
    setSummary(null);
    requestAnimationFrame(() => {
      const button = root.current?.querySelector<HTMLButtonElement>(`[data-testid="${target}"]`);
      button?.focus({preventScroll: true});
      button?.scrollIntoView({block: 'center'});
    });
  }, [activeGame]);

  const handleToggleMastered = useCallback(
    (cardId: string) => {
      onUpdateArcade((prev) => toggleCardMasteredManual(prev, cardId));
    },
    [onUpdateArcade]
  );

  const activeDeckSummary = summaries.find((s) => s.filter === deckFilter) ?? summaries[0];
  const ActiveDomainIcon = activeDomainMeta.icon;
  const accent = MEMORY_GAME_CATALOG.find(g => g.id === activeGame)?.accentHex ?? '#32b5ff';

  return (
    <section ref={root} className="mg-root" data-domain={domain}
      style={{'--game-color': accent} as React.CSSProperties} data-testid="memory-games-view">
      {/* Top 6-Track Switcher: 100% Separate Tracks (Zero Pen & Paper!) */}
      {!activeGame && !couchMode && (
        <div
          className="mg-domain-bar"
          role="group"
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
                className="mg-domain-tab"
                data-tone={item.id}
                aria-pressed={domain === item.id}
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
                    {mastered > 0 ? ` · ${toPersianDigits(mastered)} حفظ` : ''}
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
              <h2 className="mg-hero-title"><ActiveDomainIcon size={22}/>{activeDomainMeta.tabTitleFa}</h2>
              <p className="mg-hero-desc">{activeDomainMeta.tabShortDescFa}</p>
            </div>

            <div className="mg-hero-controls">
              <button
                type="button"
                className="mg-couch-launch-btn" disabled={!activeDeck.length}
                onClick={() => {
                  setActiveGame(null);
                  setSummary(null);
                  setCouchMode(true);
                }}
                data-testid="memory-couch-mode-btn"
              >
                <PlayCircle size={17} />
                پخش خودکار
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
                  بازی‌ها
                </button>
                <button
                  type="button"
                  className="mg-mode-btn"
                  aria-pressed={surfaceMode === 'vault'}
                  onClick={() => {setSelection(null); setSurfaceMode('vault');}}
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
                <div className="mg-stat-label">امتیاز کل</div>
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
                <div className="mg-stat-label">حفظ‌شده</div>
              </div>
            </div>

            <div className="mg-stat-box">
              <div className="mg-stat-icon" data-tone="amber">
                <Flame size={19} />
              </div>
              <div>
                <div className="mg-stat-val">×{toPersianDigits(arcade.bestCombo)}</div>
                <div className="mg-stat-label">رکورد پیاپی</div>
              </div>
            </div>

            <div className="mg-stat-box">
              <div className="mg-stat-icon" data-tone="violet">
                <Award size={19} />
              </div>
              <div>
                <div className="mg-stat-val">{toPersianDigits(arcade.gamesCompleted)}</div>
                <div className="mg-stat-label">دور کامل</div>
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
              <h3>دستهٔ تمرین</h3>
              <span>
                <strong>{selection ? 'انتخاب از گنجینه' : activeDeckSummary.labelFa}</strong> (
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
                    aria-pressed={!selection && deckFilter === item.filter}
                    onClick={() => {setSelection(null); setDeckFilter(item.filter);}}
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
              <h3>انتخاب بازی</h3>
              <span role="status">{activeDeck.length < 4
                ? 'برای بازی، دسته‌ای با حداقل ۴ کارت انتخاب کن.'
                : '۶ بازی برای تمرین و مرور'}</span>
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
                        className="mg-play-btn" disabled={activeDeck.length < 4}
                        aria-label={`شروع بازی ${game.titleFa}`}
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
          key={domain}
          domain={domain}
          cards={domainCards}
          summaries={summaries}
          deckFilter={deckFilter}
          onChangeDeckFilter={setDeckFilter}
          itemMastery={arcade.itemMastery}
          formulaProgress={formulaProgress}
          muted={muted}
          onToggleMastered={handleToggleMastered}
          onPlayFilteredDeck={(cards) => {
            setSelection(cards);
            requestAnimationFrame(() => root.current?.querySelector('.mg-games-grid')?.scrollIntoView({block:'start'}));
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
          onBack={exitToLobby}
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
          deck={runDeck}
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
          deck={runDeck}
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
          deck={runDeck}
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
          deck={runDeck}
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
          deck={runDeck}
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
          deck={runDeck}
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
          {toPersianDigits(summary.correct)} پاسخ درست از {toPersianDigits(summary.total)}
        </h3>
        <p className="mg-hero-desc">
          «{gameMeta?.titleFa ?? 'بازی حافظه'}» · ۲۵ امتیاز تجربه برای پایان دور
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
            <div className="mg-stat-val" dir="ltr">×{toPersianDigits(summary.maxCombo)}</div>
            <div className="mg-stat-label">رکورد پیاپی</div>
          </div>
        </div>
        <div className="mg-stat-box">
          <div>
            <div className="mg-stat-val" dir="ltr">+{toPersianDigits(summary.earnedXp)} XP</div>
            <div className="mg-stat-label">تجربهٔ کسب‌شده</div>
          </div>
        </div>
      </div>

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
          فهرست بازی‌ها
        </button>
      </div>

      {summary.missedCards.length > 0 && (
        <div className="mg-summary-missed">
          <strong>مرور اشتباه‌های این دور</strong>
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
                    aria-label="تلفظ"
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
    </div>
  );
}

const pairColors = ['#008bc9', '#0aab80', '#9455ed', '#e18a16', '#e85285'];
type MatchSide = 'prompt' | 'answer';

// Size the curves to the actual rows, including wrapped translations and KaTeX.
function PairLines({pairs, prompts, answers}: {
  pairs: string[]; prompts: MatchTile[]; answers: MatchTile[];
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [centers, setCenters] = useState<number[]>([]);
  useLayoutEffect(() => {
    const board = svg.current!.parentElement!;
    const tiles = Array.from(board.querySelectorAll<HTMLButtonElement>('.mg-tile'));
    const measure = () => setCenters(tiles.map(tile => tile.offsetTop + tile.offsetHeight / 2));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    tiles.forEach(tile => observer.observe(tile));
    return () => observer.disconnect();
  }, [prompts, answers]);

  return <svg ref={svg} className="mg-pair-lines" aria-hidden="true">
    {pairs.map((id, i) => {
      const start = centers[prompts.findIndex(t => t.pairId === id)];
      const end = centers[prompts.length + answers.findIndex(t => t.pairId === id)];
      if (start == null || end == null) return null;
      return <svg key={id} width="100%" y={Math.min(start,end)} height={Math.max(1,Math.abs(end-start))}
        viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible">
        <path d={start === end ? 'M100 0H0' : start < end ? 'M100 0C28 0 72 100 0 100' : 'M100 100C28 100 72 0 0 0'}
          stroke={pairColors[i]} strokeWidth="3" vectorEffect="non-scaling-stroke" fill="none" pathLength={1}/>
      </svg>;
    })}
  </svg>;
}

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
  const [waves] = useState(() => buildMatchMadnessRound(deck));
  const [waveIndex, setWaveIndex] = useState(0);
  const wave = waves[waveIndex];
  const [selection, select] = useState<{side: MatchSide; id: string} | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [bonus, setBonus] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [missedMap, setMissedMap] = useState<Record<string, MemoryGameCard>>({});
  const [elapsedSec, setElapsedSec] = useState(0);

  const [startedAt] = useState(() => performance.now());
  const pairTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    const id = window.setInterval(() => setElapsedSec(Math.floor((performance.now() - startedAt) / 1000)), 1000);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(pairTimer.current);
    };
  }, [startedAt]);

  const totalPairs = waves.reduce((sum, w) => sum + w.leftTiles.length, 0);
  const donePairs = waves.slice(0, waveIndex).reduce((sum, w) => sum + w.leftTiles.length, matchedIds.length);
  const complete = matchedIds.length === wave.leftTiles.length;
  const pct = Math.round(donePairs / Math.max(1, totalPairs) * 100);

  function pick(side: MatchSide, tile: MatchTile) {
    const id = tile.pairId;
    if (complete || matchedIds.includes(id) || (selection?.side !== side && wrongId === id)) return;
    if (tile.speechText) speakEnglishTerm(tile.speechText, muted);
    window.clearTimeout(pairTimer.current);
    setWrongId(null);
    setBonus(0);
    if (!selection || side === selection.side) {
      select(selection?.id === id ? null : {side, id});
      return;
    }

    const card = wave.cardsById[side === 'prompt' ? id : selection.id];
    setAttempts(attempts + 1);
    if (selection.id !== id) {
      playGameSfx('wrong', muted);
      setCombo(0);
      setWrongId(id);
      setEarnedXp(earnedXp + onRecordAnswer(card, false, 0));
      setMissedMap({...missedMap, [card.id]: card});
      // Keep the first tile selected and let the next guess interrupt the feedback.
      pairTimer.current = window.setTimeout(() => setWrongId(null), 650);
      return;
    }

    const nextCombo = combo + 1;
    const points = 40 + Math.min(60, nextCombo * 12);
    const nextXp = earnedXp + onRecordAnswer(card, true, nextCombo);
    playGameSfx(nextCombo >= 4 ? 'combo' : 'match', muted);
    select(null);
    setMatchedIds([...matchedIds, id]);
    setCombo(nextCombo);
    setMaxCombo(Math.max(maxCombo, nextCombo));
    setScore(score + points);
    setEarnedXp(nextXp);
    setBonus(points);

    if (matchedIds.length + 1 < wave.leftTiles.length) return;
    const speedBonus = Math.max(0, 120 - Math.floor((performance.now() - startedAt) / 1000));
    pairTimer.current = window.setTimeout(() => {
      if (waveIndex + 1 < waves.length) {
        setWaveIndex(waveIndex + 1);
        setMatchedIds([]);
        setBonus(0);
      } else {
        onComplete({
          game: 'match_madness', score: score + points + speedBonus,
          correct: totalPairs, total: attempts + 1, maxCombo: Math.max(maxCombo, nextCombo),
          earnedXp: nextXp, missedCards: Object.values(missedMap),
        });
      }
    }, 550);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (ignoreGameKey(event)) return;
      if (event.key === 'Escape') {
        if (selection) {
          select(null);
          setWrongId(null);
        } else onBack();
        return;
      }
      const index = Number(normalizeSearchText(event.key)) - 1;
      const side = selection?.side === 'prompt' ? 'answer' : 'prompt';
      const tile = (side === 'prompt' ? wave.leftTiles : wave.rightTiles)[index];
      if (tile) {
        event.preventDefault();
        pick(side, tile);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function column(side: MatchSide, tiles: MatchTile[], name: string) {
    return <div className="mg-match-col" role="group" aria-label={name} data-side={side}>
      <div className="mg-match-col-title">{name}</div>
      {tiles.map((tile, index) => {
        const pair = matchedIds.indexOf(tile.pairId);
        const selected = selection?.side === side && selection.id === tile.pairId;
        const wrong = selection?.side !== side && wrongId === tile.pairId;
        const state = pair >= 0 ? 'matched' : wrong ? 'wrong' : selected ? 'selected' : 'idle';
        return <button type="button" className="mg-tile" key={tile.tileId} data-state={state}
          aria-pressed={selected || pair >= 0} disabled={pair >= 0}
          style={{'--pair-color': pairColors[pair]} as React.CSSProperties}
          onClick={() => pick(side, tile)}>
          <span className="mg-tile-text" dir={tile.isLatex ? 'ltr' : undefined}>
            {renderTileContent(tile.text, tile.isLatex, tile.ltr)}
          </span>
          <span className="mg-pin" aria-hidden="true">
            {pair >= 0 ? <Check size={13} strokeWidth={3}/> : wrong ? <X size={13}/> : toPersianDigits(index+1)}
          </span>
        </button>;
      })}
    </div>;
  }

  return (
    <div className="mg-stage mg-match" data-testid="memory-stage-match_madness">
      <RoundHeader kind="match_madness" progress={pct} score={score} combo={combo}
        label={`مرحلهٔ ${toPersianDigits(waveIndex+1)} از ${toPersianDigits(waves.length)}`}
        muted={muted} onToggleMute={onToggleMute} onBack={onBack}>
        <span><Clock size={16}/>{toPersianDigits(elapsedSec)} ثانیه</span>
      </RoundHeader>
      <div className="mg-match-caption" role="status">
        <span data-feedback={wrongId ? 'wrong' : bonus ? 'hit' : 'ready'}>
          {wrongId ? 'دوباره امتحان کن' : bonus ? `${toPersianDigits(bonus)} امتیاز گرفتی!`
            : selection ? selection.side === 'prompt' ? 'پاسخش را پیدا کن' : 'سؤالش را پیدا کن'
            : 'از هر ستون یک کارت بزن'}
        </span>
        <strong>{toPersianDigits(donePairs)} از {toPersianDigits(totalPairs)} جفت</strong>
      </div>
      <div className="mg-match-board" key={waveIndex}
        style={{gridTemplateRows: `auto repeat(${wave.leftTiles.length}, auto)`}}>
        {column('prompt', wave.leftTiles, 'واژه یا فرمول')}
        {column('answer', wave.rightTiles, 'معنا یا پاسخ')}
        <PairLines pairs={matchedIds} prompts={wave.leftTiles} answers={wave.rightTiles}/>
      </div>
      <small className="mg-match-help">با کلیدهای ۱ تا {toPersianDigits(wave.leftTiles.length)} ابتدا کارت راست و بعد کارت چپ را انتخاب کن.</small>
    </div>
  );
}

/* ============================================================================
 * Game 2: Lightning Blitz (Memrise Speed Review with 3 Hearts + 50/50 + Timer)
 * ============================================================================ */
const BLITZ_MS = 14_000;

function AnswerChoices({options, selected, eliminated = [], choose}: {
  options: BlitzQuestion['options'] | ClozeQuestion['options'];
  selected: number | null;
  eliminated?: number[];
  choose: (index: number) => void;
}) {
  return <div className="mg-choices-grid">
    {options.map((opt, i) => {
      const state = selected === null ? 'idle' : opt.isCorrect ? 'correct' : selected === i ? 'wrong' : 'idle';
      return <button key={i} type="button" className="mg-choice-btn"
        data-state={state} data-eliminated={eliminated.includes(i)}
        disabled={selected !== null || eliminated.includes(i)} onClick={() => choose(i)}>
        <span className="mg-choice-key">
          {state === 'correct' ? <Check size={18} aria-label="درست"/> : state === 'wrong'
            ? <X size={18} aria-label="اشتباه"/> : toPersianDigits(i + 1)}
        </span>
        <span className="mg-choice-content" dir={opt.ltr || opt.isLatex ? 'ltr' : 'rtl'}>
          {renderTileContent(opt.label, opt.isLatex, opt.ltr)}
        </span>
      </button>;
    })}
  </div>;
}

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
  const [timeLeftMs, setTimeLeftMs] = useState(BLITZ_MS);
  const deadline = useRef(0);
  const remaining = useRef(BLITZ_MS);
  const recorded = useRef(-1);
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
      if (!current || answered || recorded.current === index) return;
      if (optIndex !== -1 && (!current.options[optIndex] || eliminated.includes(optIndex))) return;
      const left = timedMode ? Math.max(0, deadline.current - performance.now()) : remaining.current;
      if (timedMode && left <= 0) optIndex = -1;
      recorded.current = index;
      setTimeLeftMs(left);
      setSelectedIdx(optIndex);
      const chosen = optIndex >= 0 ? current.options[optIndex] : null;
      const isCorrect = Boolean(chosen?.isCorrect);

      if (isCorrect) {
        const nextCombo = combo + 1;
        const speedBonus = timedMode ? Math.round((left / BLITZ_MS) * 40) : 15;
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
    [answered, combo, current, eliminated, index, muted, onRecordAnswer, timedMode]
  );

  // A delayed browser tick must not buy extra time. Switching modes preserves the balance.
  useLayoutEffect(() => {
    if (!timedMode || answered || !current) return;
    deadline.current = performance.now() + remaining.current;
    const id = window.setInterval(() => {
      const left = Math.max(0, deadline.current - performance.now());
      if (left === 0) chooseOption(-1);
      else setTimeLeftMs(left);
    }, 100);
    return () => {
      remaining.current = Math.max(0, deadline.current - performance.now());
      window.clearInterval(id);
    };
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
    remaining.current = BLITZ_MS;
    setTimeLeftMs(BLITZ_MS);
  }, [correctCount, earnedXp, hearts, index, maxCombo, missed, onComplete, questions.length, score]);

  // Keyboard shortcuts 1-4, Enter/Space, Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ignoreGameKey(e)) return;
      if (e.key === 'Escape') {
        onBack();
        return;
      }
      if (!answered) {
        const idx = Number(normalizeSearchText(e.key)) - 1;
        if (idx >= 0 && !eliminated.includes(idx)) chooseOption(idx);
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
    setEliminated(eliminateWrongOptions(current.options, 2));
    setUsedFifty(true);
  };

  if (!current) return null;
  const timerPct = Math.round((timeLeftMs / BLITZ_MS) * 100);
  const correct = current.options.find(o => o.isCorrect)!;
  const isHit = selectedIdx !== null && current.options[selectedIdx]?.isCorrect;
  const points = 60 + (timedMode ? Math.round(timeLeftMs / BLITZ_MS * 40) : 15) + combo * 10;

  return (
    <div className="mg-stage" data-testid="memory-stage-lightning_blitz">
      <RoundHeader kind="lightning_blitz" progress={roundSteps(questions, index + Number(answered), missed)} score={score} combo={combo}
        label={`سؤال ${toPersianDigits(index + 1)} از ${toPersianDigits(questions.length)}`}
        muted={muted} onToggleMute={onToggleMute} onBack={onBack}>
        <span className="mg-hearts" aria-label={`${hearts} جان باقی‌مانده`}>
          {[1,2,3].map(h => <Heart key={h} size={16} fill={h <= hearts ? '#ff789a' : 'none'}/>)}
        </span>
      </RoundHeader>
      <div className="mg-tools">
        <button type="button" className="mg-icon-btn mg-countdown" onClick={() => setTimedMode(t => !t)}
          disabled={answered} aria-pressed={timedMode} data-urgent={timedMode && timerPct < 30}
          title={timedMode ? 'خاموش کردن زمان‌سنج' : 'ادامهٔ زمان‌سنج'}>
          <span className="mg-dial" style={{'--time': (timedMode ? timerPct : 0) + '%'} as React.CSSProperties}>
            <Clock size={17}/>
          </span>
          {timedMode ? `${toPersianDigits(Math.ceil(timeLeftMs / 1000))} ثانیه` : 'بدون زمان'}
        </button>
        <button type="button" className="mg-icon-btn" disabled={usedFifty || answered || current.options.length <= 2}
          onClick={applyFiftyFifty} title="حذف گزینه‌های نادرست، یک بار در هر بازی">
          {usedFifty ? <Check size={17}/> : <Zap size={17}/>}
          {usedFifty ? 'استفاده شد' : 'کمک ۵۰/۵۰'}
        </button>
      </div>

      <div className="mg-prompt-card">
        <CardSource card={current.card}/>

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

      <AnswerChoices key={index} options={current.options} selected={selectedIdx}
        eliminated={eliminated} choose={chooseOption}/>

      {answered && (
        <div
          className="mg-feedback-panel" ref={revealFeedback}
          data-correct={Boolean(isHit)}
        >
          <div className="mg-feedback-top">
            <span className="mg-feedback-title" role="status">
              {isHit ? (
                <>
                  <CheckCircle2 size={19} color="#10b981" />
                  {toPersianDigits(points)} امتیاز گرفتی!
                </>
              ) : selectedIdx === -1 ? (
                <>
                  <Clock size={19} color="#f43f5e" />
                  وقت تموم شد
                </>
              ) : (
                <>
                  <XCircle size={19} color="#f43f5e" />
                  یک جان از دست دادی
                </>
              )}
            </span>
            <button
              type="button"
              className="mg-play-btn"
              style={{ padding: '0 1.25rem', '--card-accent': '#0ea5e9' } as React.CSSProperties}
              onClick={goNext}
            >
              {hearts <= 0 || index + 1 >= questions.length ? 'مشاهدهٔ نتیجه' : 'سؤال بعدی'}
            </button>
          </div>
          {!isHit && <div className="mg-solution">
            <strong>پاسخ درست</strong>
            <div dir={correct.ltr || correct.isLatex ? 'ltr' : 'rtl'}>
              {renderTileContent(correct.label, correct.isLatex, correct.ltr)}
            </div>
          </div>}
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
  const [hidden, setHidden] = useState<number[]>([]);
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
      if (!current || answered || !current.options[optIndex] || hidden.includes(optIndex)) return;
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
    [answered, combo, current, hidden, muted, onRecordAnswer]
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
    setHidden([]);
  }, [correctCount, earnedXp, index, maxCombo, missed, onComplete, questions.length, score]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ignoreGameKey(e)) return;
      if (e.key === 'Escape') onBack();
      else if (!answered) chooseOption(Number(normalizeSearchText(e.key)) - 1);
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
  const answer = current.card.clozeAnswer;

  return (
    <div className="mg-stage" data-testid="memory-stage-cloze_builder">
      <RoundHeader kind="cloze_builder" progress={roundSteps(questions, index + Number(answered), missed)} score={score} combo={combo}
        label={`جمله ${toPersianDigits(index + 1)} از ${toPersianDigits(questions.length)}`}
        muted={muted} onToggleMute={onToggleMute} onBack={onBack}/>
      <div className="mg-prompt-card">
        <CardSource card={current.card}/>

        <p
          className="mg-cloze-sentence"
          dir={current.card.clozePromptLtr ? 'ltr' : 'rtl'}
        >
          {current.card.clozePromptLtr ? current.beforeBlank : <RichText text={current.beforeBlank} />}
          <span className="mg-cloze-slot" data-state={answered ? 'correct' : 'idle'}
            dir={current.card.clozeAnswerLtr ? 'ltr' : 'rtl'}>
            {answered ? renderTileContent(answer, current.card.clozeAnswerIsLatex, current.card.clozeAnswerLtr)
              : <span aria-label="جای خالی">•••</span>}
          </span>
          {current.card.clozePromptLtr ? current.afterBlank : <RichText text={current.afterBlank} />}
        </p>

        {!answered && <div className="mg-cloze-help">
          {current.card.clozePromptLtr && <details key={index} className="mg-clue">
            <summary>معنی فارسی</summary>
            <RichText text={current.card.meaningFa} />
          </details>}
          <button type="button" className="mg-icon-btn" disabled={hidden.length > 0}
            onClick={() => setHidden(eliminateWrongOptions(current.options, 1))}>
            <HelpCircle size={16}/>{hidden.length ? 'یک گزینه حذف شد' : 'حذف یک گزینه'}
          </button>
        </div>}
      </div>

      <AnswerChoices key={index} options={current.options} selected={selectedIdx} eliminated={hidden} choose={chooseOption}/>

      {answered && (
        <div className="mg-feedback-panel" ref={revealFeedback} data-correct={Boolean(chosenOption?.isCorrect)}>
          <div className="mg-feedback-top">
            <span className="mg-feedback-title" role="status">
              {chosenOption?.isCorrect ? (
                <>
                  <CheckCircle2 size={19} color="#10b981" />
                  درست بود! {toPersianDigits(80 + combo * 15)} امتیاز گرفتی
                </>
              ) : (
                <>
                  <XCircle size={19} color="#f43f5e" />
                  جواب درست رو با انتخابت مقایسه کن
                </>
              )}
            </span>
            <button
              type="button"
              className="mg-play-btn"
              style={{ padding: '0 1.25rem', '--card-accent': '#8b5cf6' } as React.CSSProperties}
              onClick={goNext}
            >
              {index + 1 >= questions.length ? 'پایان و نتیجه' : 'جملهٔ بعدی'}
            </button>
          </div>
          {chosenOption && !chosenOption.isCorrect && <div className="mg-solution mg-compare">
            <div>
              <strong>انتخاب تو</strong>
              {renderTileContent(chosenOption.label, chosenOption.isLatex, chosenOption.ltr)}
            </div>
            <div>
              <strong>پاسخ درست</strong>
              {renderTileContent(answer, current.card.clozeAnswerIsLatex, current.card.clozeAnswerLtr)}
            </div>
          </div>}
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
  const [offset, setOffset] = useState(0);
  const drag = useRef<{id: number; x: number; y: number} | null>(null);
  const moved = useRef(false);

  const handleFlip = useCallback(() => {
    playGameSfx('flip', muted);
    setFlipped((f) => !f);
  }, [muted]);

  const rateCard = useCallback(
    (knewIt: boolean) => {
      if (!current || !flipped) return;
      drag.current = null;
      setOffset(0);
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
      flipped,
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
      if (ignoreGameKey(e)) return;
      if (e.key === 'Escape') onBack();
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleFlip();
      } else if (flipped) {
        const digit = normalizeSearchText(e.key);
        if (digit === '1' || e.key === 'ArrowLeft') {
          e.preventDefault();
          rateCard(false);
        } else if (digit === '2' || e.key === 'ArrowRight') {
          e.preventDefault();
          rateCard(true);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, handleFlip, onBack, rateCard]);

  if (!current) return null;

  return (
    <div className="mg-stage" data-testid="memory-stage-swipe_flash">
      <RoundHeader kind="swipe_flash" progress={roundSteps(cards, index, missed)} score={score} combo={combo}
        label={`کارت ${toPersianDigits(index + 1)} از ${toPersianDigits(cards.length)}`}
        muted={muted} onToggleMute={onToggleMute} onBack={onBack}/>
      <div className="mg-flash-counts">
        <span><CheckCircle2 size={16}/>بلدم {toPersianDigits(correctCount)}</span>
        <span><RotateCcw size={16}/>مرور {toPersianDigits(missed.length)}</span>
      </div>
      <div className="mg-flash-scene" key={index} data-drag={offset > 0 ? 'know' : offset < 0 ? 'hard' : undefined}
        style={{'--shift': Math.max(-14, Math.min(14, offset / 4)) + 'px'} as React.CSSProperties}>
        <div
          className="mg-flash-card"
          data-flipped={flipped}
          role="button"
          tabIndex={0}
          aria-label={flipped ? 'پشت فلش‌کارت — برای برگشت کلیک کن' : 'روی فلش‌کارت — برای دیدن پاسخ کلیک کن'}
          onPointerDown={e => {
            moved.current = false;
            if (!flipped || !e.isPrimary || e.button !== 0) return;
            drag.current = {id:e.pointerId, x:e.clientX, y:e.clientY};
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={e => {
            const start = drag.current;
            if (!start || start.id !== e.pointerId) return;
            const dx = e.clientX - start.x;
            const dy = e.clientY - start.y;
            if (Math.abs(dx) + Math.abs(dy) > 8) moved.current = true;
            setOffset(Math.abs(dx) > Math.abs(dy) * 1.4 ? dx : 0);
          }}
          onPointerUp={e => {
            const start = drag.current;
            if (!start || start.id !== e.pointerId) return;
            drag.current = null;
            setOffset(0);
            const dx = e.clientX - start.x;
            if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(e.clientY - start.y) * 1.4) {
              moved.current = true;
              rateCard(dx > 0);
            }
          }}
          onPointerCancel={() => { drag.current = null; setOffset(0); }}
          onClick={e => { if (!e.detail || !moved.current) handleFlip(); }}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleFlip();
            }
          }}
        >
          {/* Front */}
          <div className="mg-flash-face" inert={flipped}>
            <CardSource card={current}/>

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

            <div className="mg-flip-hint">
              <RotateCcw size={17}/> اول جواب رو حدس بزن، بعد روی کارت بزن
            </div>
          </div>

          {/* Back */}
          <div className="mg-flash-face mg-flash-back" inert={!flipped}>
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
            نمایش پاسخ و رمز حفظ
          </button>
        </div>
      ) : (
        <>
          <div className="mg-flash-actions" data-ready={Math.abs(offset) >= 55 ? (offset > 0 ? 'know' : 'hard') : undefined}>
            <button type="button" className="mg-rate-btn" data-kind="know" onClick={() => rateCard(true)}>
              <ArrowRight size={19}/> بلدم <kbd>۲</kbd>
            </button>
            <button type="button" className="mg-rate-btn" data-kind="hard" onClick={() => rateCard(false)}>
              <kbd>۱</kbd> مرور دوباره <ArrowLeft size={19}/>
            </button>
          </div>
          <small className="mg-flip-hint">برای ثبت نتیجه کارت رو به راست یا چپ بکش</small>
        </>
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
  const updateTiles = useCallback((next: SpellToken[]) => {
    setPlaced(next);
    setTypedText(next.map(t => t.value).join(challenges[index].joiner));
  }, [challenges, index]);

  const current = challenges[index];
  const placedIds = useMemo(() => new Set(placed.map((t) => t.id)), [placed]);

  const submitAnswer = useCallback(() => {
    if (!current || result !== 'idle' || !placed.length) return;
    const ok = checkSpellAnswer(current, placed.map(t => t.value));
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
  }, [combo, current, hintsUsed, muted, onRecordAnswer, placed, result]);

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
      if (ignoreGameKey(e)) return;
      if (e.key === 'Escape') onBack();
      else if (result === 'idle' && e.key === 'Backspace' && placed.length) {
        e.preventDefault();
        updateTiles(placed.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (result === 'idle') submitAnswer();
        else goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, onBack, placed, result, submitAnswer, updateTiles]);

  if (!current) return null;
  const isEnglishSpell = current.card.spellMode !== 'formula_tokens';

  return (
    <div className="mg-stage" data-testid="memory-stage-spell_forge">
      <RoundHeader kind="spell_forge" progress={roundSteps(challenges, index + Number(result !== 'idle'), missed)} score={score} combo={combo}
        label={`چالش ${toPersianDigits(index + 1)} از ${toPersianDigits(challenges.length)}`}
        muted={muted} onToggleMute={onToggleMute} onBack={onBack}/>
      <div className="mg-prompt-card">
        <div className="mg-prompt-meta">
          <span>{current.card.badgeLabelFa}</span>
          <span>·</span>
          <span>
            {isEnglishSpell ? 'واژه یا عبارت انگلیسی رو بساز' : 'کلیدواژه‌ها رو به ترتیب بچین'}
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
        <details key={current.card.id} className="mg-clue">
          <summary>رمز حفظ</summary>
          <RichText text={current.card.memoryHookFa} />
        </details>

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

      <div className="mg-spell-progress" role="status">
        <span>{toPersianDigits(placed.length)} از {toPersianDigits(current.targetTokens.length)} کاشی</span>
        <span><Star size={15}/>{toPersianDigits(Math.max(40, 100 - hintsUsed * 15))} امتیاز پایه</span>
      </div>
      <div className="mg-spell-tray" data-state={result} dir={isEnglishSpell ? 'ltr' : 'rtl'}>
        {placed.map((token, i) => (
          <button key={token.id} type="button" className="mg-spell-chip"
            data-placed="true" disabled={result !== 'idle'}
            data-mismatch={result === 'wrong' && token.value !== current.targetTokens[i]}
            aria-label={`حذف ${token.value}`} onClick={() => updateTiles(placed.filter(p => p.id !== token.id))}>
            <RichText text={token.value}/>
          </button>
        ))}
        {current.targetTokens.slice(placed.length).map((_, i) =>
          <span key={i} className="mg-spell-empty" aria-hidden="true">{toPersianDigits(placed.length + i + 1)}</span>)}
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
              onClick={() => updateTiles([...placed, token])}
            >
              <RichText text={token.value}/>
            </button>
          );
        })}
      </div>

      {/* Optional direct typing for English mode + action bar */}
      {result === 'idle' && (
        <div className="mg-spell-input-row">
          {isEnglishSpell && (
            <input
              autoComplete="off" autoCapitalize="none" spellCheck={false}
              maxLength={Math.max(30, current.card.spellTarget.length * 2)}
              type="text"
              dir="ltr"
              className="mg-spell-input"
              value={typedText}
              onChange={e => {
                setTypedText(e.target.value);
                setPlaced(spellInputTiles(current, e.target.value));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submitAnswer();
                }
              }}
              placeholder="یا مستقیم اینجا تایپ کن..."
              aria-label="تایپ مستقیم پاسخ انگلیسی"
            />
          )}

          <div className="mg-spell-tools">
            <button type="button" className="mg-icon-btn" disabled={checkSpellAnswer(current, placed.map(t => t.value))}
              onClick={() => {
                updateTiles(suggestSpellTile(current, placed));
                setHintsUsed(h => h + 1);
              }}>
              <HelpCircle size={16}/> راهنما
            </button>
            <button type="button" className="mg-icon-btn" disabled={!placed.length}
              onClick={() => updateTiles(placed.slice(0, -1))}>
              <RotateCcw size={16}/> برگشت
            </button>
            <button type="button" className="mg-icon-btn" disabled={!placed.length}
              onClick={() => updateTiles([])}>پاک کردن</button>
          </div>

          <button
            type="button"
            className="mg-play-btn"
            disabled={!placed.length}
            onClick={submitAnswer}
          >
            بررسی پاسخ
          </button>
        </div>
      )}

      {result !== 'idle' && (
        <div className="mg-feedback-panel" ref={revealFeedback} data-correct={result === 'correct'}>
          <div className="mg-feedback-top">
            <span className="mg-feedback-title" role="status">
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
              style={{ padding: '0 1.25rem', '--card-accent': '#ec4899' } as React.CSSProperties}
              onClick={goNext}
            >
              {index + 1 >= challenges.length ? 'پایان و نتیجه' : 'چالش بعدی'}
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
      if (ignoreGameKey(e)) return;
      if (e.key === 'Escape') {
        onBack();
        return;
      }
      if (!answered) {
        const digit = normalizeSearchText(e.key);
        if (digit === '1' || e.key === 'ArrowLeft') {
          e.preventDefault();
          chooseVerdict(false);
        } else if (digit === '2' || e.key === 'ArrowRight') {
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

  return (
    <div className="mg-stage" data-testid="memory-stage-true_or_trap">
      <RoundHeader kind="true_or_trap" progress={roundSteps(questions, index + Number(answered), missed)} score={score} combo={combo}
        label={`کارت ${toPersianDigits(index + 1)} از ${toPersianDigits(questions.length)}`}
        muted={muted} onToggleMute={onToggleMute} onBack={onBack}/>
      <div
        className="mg-tot-card"
        data-verdict={!answered ? 'idle' : wasCorrect ? 'correct' : 'wrong'}
      >
        <CardSource card={current.card}/>
        <div className="mg-verdict" data-truth={answered ? String(current.isTrue) : 'pending'}>
          {answered
            ? current.isTrue ? <><CheckCircle2 size={17}/>ادعای درست</> : <><ShieldAlert size={17}/>تله</>
            : <><HelpCircle size={17}/>این ادعا درسته؟</>}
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
              <span className="mg-tot-claim-label">پاسخ پیشنهادی</span>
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
          data-dim={answered && current.isTrue !== true}
          aria-pressed={picked === true}
          disabled={answered}
          onClick={() => chooseVerdict(true)}
          data-testid="tot-btn-true"
        >
          <Check size={22} strokeWidth={3} />
          درست
          <kbd>۲</kbd>
        </button>

        <button
          type="button"
          className="mg-tot-btn"
          data-choice="trap"
          data-dim={answered && current.isTrue !== false}
          aria-pressed={picked === false}
          disabled={answered}
          onClick={() => chooseVerdict(false)}
          data-testid="tot-btn-trap"
        >
          <X size={22} strokeWidth={3} />
          تله
          <kbd>۱</kbd>
        </button>
      </div>

      {answered && (
        <div className="mg-feedback-panel" ref={revealFeedback} data-correct={wasCorrect}>
          <div className="mg-feedback-top">
            <span className="mg-feedback-title" role="status">
              {wasCorrect ? <CheckCircle2 size={19} color="#10b981"/> : <XCircle size={19} color="#f43f5e"/>}
              {wasCorrect ? `تشخیص درست! ${toPersianDigits(75 + combo * 12)} امتیاز گرفتی`
                : current.isTrue ? 'تله رو انتخاب کردی، ولی ادعا درست بود' : 'ادعا رو تأیید کردی، ولی تله بود'}
            </span>
            <button
              type="button"
              className="mg-play-btn"
              style={{ padding: '0 1.25rem', '--card-accent': '#f43f5e' } as React.CSSProperties}
              onClick={goNext}
              data-testid="tot-btn-next"
            >
              {index + 1 >= questions.length ? 'مشاهدهٔ نتیجه' : 'کارت بعدی'}
            </button>
          </div>

          <div className={current.isTrue ? 'mg-solution' : 'mg-solution mg-compare'}>
            {!current.isTrue && <div>
              <strong>تله</strong>
              <RichText text={current.statementText ?? current.claimedText ?? ''}/>
            </div>}
            <div>
              <strong>{current.isTrue ? 'پاسخ درست' : 'صورت درست'}</strong>
              <RichText text={current.correctTruthFa}/>
            </div>
          </div>
          <div className="mg-feedback-note">
            <strong>{current.isTrue ? 'رمز حفظ' : 'چطور تله رو تشخیص بدی؟'}</strong>
            <RichText text={current.explanationFa}/>
          </div>
        </div>
      )}
    </div>
  );
}
