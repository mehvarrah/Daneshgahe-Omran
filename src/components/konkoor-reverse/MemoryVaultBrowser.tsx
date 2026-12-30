import { useMemo, useState } from 'react';
import { CheckCircle2, Play, Search, Volume2 } from 'lucide-react';
import type {
  FormulaMemoryState,
  MemoryDeckFilter,
  MemoryDomain,
  MemoryItemMastery,
} from '../../contracts/konkoor_reverse';
import {
  filterMemoryCards,
  getCardMasteryLevel,
  type MemoryGameCard,
  type VaultCategorySummary,
} from '../../lib/konkoor_reverse/memory_games_engine';
import { toPersianDigits } from '../../lib/konkoor_reverse/scoring';
import { speakEnglishTerm } from './game_audio';
import { MathExpr, RichText } from './RichText';

interface MemoryVaultBrowserProps {
  domain: MemoryDomain;
  cards: readonly MemoryGameCard[];
  summaries: readonly VaultCategorySummary[];
  deckFilter: MemoryDeckFilter;
  onChangeDeckFilter: (filter: MemoryDeckFilter) => void;
  itemMastery: Record<string, MemoryItemMastery>;
  formulaProgress?: Record<string, FormulaMemoryState>;
  muted: boolean;
  onToggleMastered: (cardId: string) => void;
  onPlayFilteredDeck: (filter: MemoryDeckFilter) => void;
}

type MasterySubFilter = 'all' | 'unmastered' | 'mastered';

const DOMAIN_VAULT_COPY: Record<
  MemoryDomain,
  { placeholder: string; ariaLabel: string; heading: string }
> = {
  english: {
    placeholder: 'جستجو در واژگان، فریزال‌ورب، اصطلاحات و قواعد گرامر...',
    ariaLabel: 'جستجو در گنجینه زبان',
    heading: 'گنجینهٔ زبان و گرامر استخراج‌شده از دفترچه‌های ۱۳۹۴ تا ۱۴۰۵',
  },
  math: {
    placeholder: 'جستجو در لاپلاس، دیفرانسیل، ماتریس، بردار، فوریه و مختلط...',
    ariaLabel: 'جستجو در گنجینه ریاضیات بی‌قلم',
    heading: 'گنجینهٔ ریاضیات بی‌قلم کنکور ارشد عمران (لاپلاس، ODE، ماتریس، فوریه)',
  },
  mental: {
    placeholder: 'جستجو در محاسبات ذهنی، مقیاس کمانش، تنش، تحکیم، تقریب پی و رادیکال...',
    ariaLabel: 'جستجو در گنجینه محاسبات ذهنی بی‌قلم',
    heading: 'گنجینهٔ ۴۰ تمرین محاسبهٔ ذهنی و تقریب بدون ماشین‌حساب کنکور ارشد',
  },
  formulas: {
    placeholder: 'جستجو در فرمول‌ها، مباحث مهندسی یا کلیدواژه‌ها...',
    ariaLabel: 'جستجو در گنجینه فرمول‌ها',
    heading: 'گنجینهٔ فرمول‌های کلیدی استخراج‌شده از دفترچه‌های ۱۳۹۴ تا ۱۴۰۵',
  },
  shortcuts: {
    placeholder: 'جستجو در میان‌بُرها، تقریب‌های ذهنی، تبدیل واحد و تله‌ها...',
    ariaLabel: 'جستجو در گنجینه میان‌بُرها و تبدیل واحد',
    heading: 'گنجینهٔ میان‌بُرهای بی‌قلم، تقریب‌های ذهنی و تبدیل واحدها',
  },
  concepts: {
    placeholder: 'جستجو در آیین‌نامه بتن، خاک و پی، سیالات، سازه و تکراری‌های کنکور...',
    ariaLabel: 'جستجو در گنجینه مفاهیم و تکراری‌ها',
    heading: 'گنجینهٔ آیین‌نامه‌ها، آزمایش‌های خاک و سؤالات عیناً تکراری کنکور',
  },
};

export function MemoryVaultBrowser({
  domain,
  cards,
  summaries,
  deckFilter,
  onChangeDeckFilter,
  itemMastery,
  formulaProgress,
  muted,
  onToggleMastered,
  onPlayFilteredDeck,
}: MemoryVaultBrowserProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [masteryFilter, setMasteryFilter] = useState<MasterySubFilter>('all');
  const [visibleLimit, setVisibleLimit] = useState(24);

  const filtered = useMemo(() => {
    const base = filterMemoryCards(cards, deckFilter, itemMastery, formulaProgress, searchQuery);
    if (masteryFilter === 'all') return base;
    return base.filter((card) => {
      const level = getCardMasteryLevel(card, itemMastery, formulaProgress);
      return masteryFilter === 'mastered' ? level >= 3 : level < 3;
    });
  }, [cards, deckFilter, itemMastery, formulaProgress, searchQuery, masteryFilter]);

  const shownCards = filtered.slice(0, visibleLimit);
  const copy = DOMAIN_VAULT_COPY[domain];

  return (
    <div className="mg-deck-section" data-testid="memory-vault-browser">
      <div className="mg-deck-strip" role="group" aria-label="فیلتر دسته‌های گنجینه">
        {summaries.map((item) => {
          const pct = item.total > 0 ? Math.round((item.mastered / item.total) * 100) : 0;
          return (
            <button
              key={item.filter}
              type="button"
              className="mg-deck-btn"
              aria-pressed={deckFilter === item.filter}
              onClick={() => {
                onChangeDeckFilter(item.filter);
                setVisibleLimit(24);
              }}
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

      <div className="mg-vault-toolbar">
        <div className="mg-search-box">
          <Search size={17} className="mg-search-icon" />
          <input
            type="search"
            className="mg-search-input"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleLimit(24);
            }}
            placeholder={copy.placeholder}
            aria-label={copy.ariaLabel}
          />
        </div>

        <div className="mg-mode-switch" role="group" aria-label="وضعیت تسلط">
          {(
            [
              ['all', 'همه'],
              ['unmastered', 'در حال یادگیری'],
              ['mastered', 'مسلط'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="mg-mode-btn"
              aria-pressed={masteryFilter === id}
              onClick={() => setMasteryFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="mg-icon-btn"
          onClick={() => onPlayFilteredDeck(deckFilter)}
          disabled={filtered.length < 4}
          data-testid="vault-play-this-deck"
        >
          <Play size={16} />
          تمرین این دسته با بازی
        </button>
      </div>

      <div className="mg-section-heading">
        <h3>{copy.heading}</h3>
        <span>
          نمایش {toPersianDigits(shownCards.length)} از {toPersianDigits(filtered.length)} مورد
        </span>
      </div>

      {shownCards.length === 0 ? (
        <div className="mg-prompt-card">
          <p className="mg-hero-desc">موردی با این فیلتر پیدا نشد. جستجو یا فیلتر دسته را تغییر بده.</p>
        </div>
      ) : (
        <div className="mg-vault-grid">
          {shownCards.map((card) => {
            const level = getCardMasteryLevel(card, itemMastery, formulaProgress);
            const isMastered = level >= 3;
            return (
              <article
                key={card.id}
                className="mg-vault-card"
                data-mastered={isMastered}
              >
                <div className="mg-vault-top">
                  <div>
                    <div
                      className="mg-vault-term"
                      dir={card.kind === 'english' ? 'ltr' : 'rtl'}
                    >
                      {card.kind === 'english' ? card.frontTitle : <RichText text={card.frontTitle} />}
                    </div>
                    <div className="mg-vault-meta">
                      {card.badgeLabelFa} · {card.subLabel}
                      {card.pronunciation ? ` · ${card.pronunciation}` : ''}
                    </div>
                  </div>
                  {card.speechText && (
                    <button
                      type="button"
                      className="mg-speak-btn"
                      onClick={() => speakEnglishTerm(card.speechText, muted)}
                      aria-label={`تلفظ ${card.frontTitle}`}
                    >
                      <Volume2 size={16} />
                    </button>
                  )}
                </div>

                {card.latex && (
                  <div className="mg-vault-formula-box">
                    <MathExpr expr={card.latex} display />
                  </div>
                )}

                <div className="mg-vault-meaning">
                  <RichText text={card.meaningFa} />
                </div>

                <div className="mg-vault-notes">
                  <div className="mg-vault-note-row">
                    <strong>رمز حفظ: </strong>
                    <RichText text={card.memoryHookFa} />
                  </div>
                  <div className="mg-vault-note-row">
                    <strong>تلهٔ طراح: </strong>
                    <RichText text={card.trapFa} />
                  </div>
                  <div
                    className="mg-vault-note-row"
                    dir={card.exampleLtr ? 'ltr' : 'rtl'}
                  >
                    {card.exampleLtr ? card.exampleText : <RichText text={card.exampleText} />}
                  </div>
                </div>

                <div className="mg-vault-footer">
                  <span>
                    کنکور {card.seenYears.map((y) => toPersianDigits(y)).join('، ')}
                  </span>
                  <button
                    type="button"
                    className="mg-mastery-toggle"
                    aria-pressed={isMastered}
                    onClick={() => onToggleMastered(card.id)}
                  >
                    <CheckCircle2 size={15} />
                    {isMastered ? 'مسلط شدم' : 'علامت‌گذاری تسلط'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {filtered.length > visibleLimit && (
        <div className="mg-summary-actions">
          <button
            type="button"
            className="mg-icon-btn"
            onClick={() => setVisibleLimit((prev) => prev + 24)}
          >
            نمایش موارد بیشتر ({toPersianDigits(filtered.length - visibleLimit)} مورد باقی‌مانده)
          </button>
        </div>
      )}
    </div>
  );
}
