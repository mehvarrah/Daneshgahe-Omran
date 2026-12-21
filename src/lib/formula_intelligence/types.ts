/**
 * Core Domain Types for Interactive Formula Intelligence (IFI)
 * Pure TypeScript schemas decoupled from UI & React.
 */

export type SymbolAccentKind =
  | 'none'
  | 'dot'
  | 'ddot'
  | 'prime'
  | 'dprime'
  | 'bar'
  | 'hat'
  | 'tilde'
  | 'vec'
  | 'umlaut';

export type SymbolTokenKind =
  | 'greek'
  | 'variable'
  | 'compound'
  | 'operator'
  | 'relation'
  | 'function'
  | 'delimiter'
  | 'constant'
  | 'unit'
  | 'differential'
  | 'number'
  | 'chemical';

export type SubscriptRoleKind =
  | 'none'
  | 'index'
  | 'physical_modifier'
  | 'coordinate'
  | 'state';

export type ParentConstructKind =
  | 'root'
  | 'fraction_num'
  | 'fraction_den'
  | 'radical'
  | 'matrix'
  | 'group'
  | 'abs'
  | 'limits';

export interface ParsedFormulaToken {
  /** Stable unique identifier inside the parsed formula (e.g. "tok_0") */
  id: string;
  /** Renderable KaTeX snippet for this isolated symbol/token */
  tex: string;
  /** Canonical normalized key used to query the knowledge base (e.g. "\\sigma_y", "\\ddot{u}", "\\kappa") */
  canonicalKey: string;
  /** Group key linking repeated occurrences of the exact same semantic symbol */
  groupKey: string;
  /** Base core symbol without sub/sup/accent (e.g. "u", "\\sigma", "\\omega") */
  baseSymbol: string;
  /** Raw subscript expression if present (e.g. "n", "\\text{st}", "xy") */
  subscript?: string;
  /** Raw superscript expression if present (e.g. "2", "t", "-1") */
  superscript?: string;
  /** Semantic classification of subscript */
  subscriptRole: SubscriptRoleKind;
  /** Accent / derivative decorator type */
  accentKind: SymbolAccentKind;
  /** Structural token kind */
  tokenKind: SymbolTokenKind;
  /** Enclosing mathematical structure (fraction numerator, denominator, radical, matrix, etc.) */
  parentConstruct: ParentConstructKind;
  /** 1-based occurrence index among identical groupKey tokens */
  occurrenceIndex: number;
  /** Total occurrences of this groupKey in the formula */
  totalOccurrences: number;
  /** Character span in the normalized LaTeX source (for exact highlighting) */
  startOffset: number;
  endOffset: number;
}

export interface ParsedFormulaResult {
  rawTex: string;
  /** All selectable semantic tokens in visual left-to-right reading order */
  tokens: ParsedFormulaToken[];
  /** Deduplicated unique semantic symbols (ordered by first appearance) */
  uniqueSymbols: ParsedFormulaToken[];
  /** High-level structural features detected in the formula */
  features: {
    hasFraction: boolean;
    hasRadical: boolean;
    hasMatrix: boolean;
    hasIntegral: boolean;
    hasSummation: boolean;
    hasDerivative: boolean;
    hasGreek: boolean;
  };
}

export type KnowledgeDomainId =
  | 'general_math'
  | 'physics_mechanics'
  | 'statics_mechanics'
  | 'structural_analysis'
  | 'structural_dynamics'
  | 'concrete_design'
  | 'steel_design'
  | 'geotech'
  | 'hydraulics_water'
  | 'transportation'
  | 'surveying'
  | 'construction_mgmt'
  | 'special_structures'
  | 'probability_stats';

export type VerificationStatus = 'verified' | 'context_dependent' | 'unverified';

export interface SymbolContextMeaning {
  domain: KnowledgeDomainId;
  domainLabelFa: string;
  domainLabelEn: string;
  /** Optional domain-native Persian/English symbol title overriding the default entry name */
  titleFa?: string;
  titleEn?: string;
  /** Optional keywords or co-occurring symbols that strongly signal this context */
  signalSymbols?: readonly string[];
  signalKeywords?: readonly string[];
  mathematical_meaning_fa: string;
  mathematical_meaning_en: string;
  engineering_meaning_fa: string;
  engineering_meaning_en: string;
  physical_interpretation_fa: string;
  physical_interpretation_en: string;
  units?: string;
  dimensions?: string;
  role_in_equation_fa: string;
  role_in_equation_en: string;
  example_fa: string;
  example_en: string;
  common_mistakes_fa: string;
  common_mistakes_en: string;
}

export interface SymbolKnowledgeEntry {
  symbol_id: string;
  canonical_symbol: string;
  display_tex: string;
  display_name: string;
  english_name: string;
  persian_name: string;
  /** Phonetic guide tailored for Persian speakers */
  pronunciation_fa: string;
  /** Standard English / IPA pronunciation guide */
  pronunciation_en: string;
  /** SpeechSynthesis phrase for optional audio playback */
  speech_text: string;
  category:
    | 'greek_lower'
    | 'greek_upper'
    | 'variable'
    | 'compound_variable'
    | 'operator'
    | 'relation'
    | 'function'
    | 'delimiter'
    | 'constant'
    | 'derivative'
    | 'chemical';
  /** Upper/lower case distinction note (especially for Greek letters) */
  case_note_fa?: string;
  case_note_en?: string;
  /** Default mathematical meaning */
  mathematical_meaning_fa: string;
  mathematical_meaning_en: string;
  /** Context-specific meanings across civil engineering disciplines */
  contexts: readonly SymbolContextMeaning[];
  related_symbols: readonly string[];
  /** Visually similar / easily confused symbols (for Symbol Comparison tab) */
  similar_symbols: readonly {
    tex: string;
    nameFa: string;
    nameEn: string;
    diffFa: string;
    diffEn: string;
  }[];
  source_references: readonly string[];
  confidence: 'high' | 'medium' | 'low';
  verification_status: VerificationStatus;
}

export interface FormulaOverviewEntry {
  id: string;
  domains: readonly KnowledgeDomainId[];
  /** Required canonical keys or base symbols that identify this canonical equation */
  requiredSymbols: readonly string[];
  optionalSignals?: readonly string[];
  titleFa: string;
  titleEn: string;
  overviewFa: string;
  overviewEn: string;
  sourceRef: string;
}

export interface FormulaContextInput {
  fullTex: string;
  facultyId?: string;
  lessonId?: string;
  pageTitle?: string;
  surroundingText?: string;
  langMode?: 'fa' | 'bi' | 'en';
}

export interface StructuralAnnotation {
  baseLabelFa: string;
  baseLabelEn: string;
  accentNoteFa?: string;
  accentNoteEn?: string;
  subscriptNoteFa?: string;
  subscriptNoteEn?: string;
  superscriptNoteFa?: string;
  superscriptNoteEn?: string;
  constructNoteFa?: string;
  constructNoteEn?: string;
}

// A course glossary record can supply a precise meaning and unit without
// pretending there is a separate worked example or pronunciation for it.
export type GlossaryContext = Pick<SymbolContextMeaning,
  'domain' | 'domainLabelFa' | 'domainLabelEn' | 'engineering_meaning_fa' | 'engineering_meaning_en'
> & Partial<SymbolContextMeaning>;

export interface ResolvedSymbolExplanation {
  token: ParsedFormulaToken;
  entry: SymbolKnowledgeEntry | null;
  primaryContext: GlossaryContext | null;
  reference?: 'course' | 'unit';
  alternativeContexts: SymbolContextMeaning[];
  detectedDomain: KnowledgeDomainId;
  detectedDomainLabelFa: string;
  detectedDomainLabelEn: string;
  verificationStatus: VerificationStatus;
  confidence: 'high' | 'medium' | 'low';
  structural: StructuralAnnotation;
  /** Exact verified display fields (never hallucinated when unverified) */
  titleFa: string;
  titleEn: string;
  pronunciationFa: string | null;
  pronunciationEn: string | null;
  speechText: string | null;
}
