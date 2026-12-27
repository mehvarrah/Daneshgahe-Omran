import React from 'react';
import type { FacultyId } from '../../data/university_faculties';
import { scheduleIosCardSpotlight } from '../../platform/webgl/motion_preferences';

export type FacultyEmblemSize = 'sm' | 'md' | 'lg';

interface FacultyEmblemProps {
  facultyId: FacultyId | string;
  className?: string;
}

/**
 * Custom architectural line-art emblems for all 12 Civil Engineering faculties.
 * Uses dual-tone engineering ink (currentColor = Petroleum Navy / Light Ice)
 * paired with Engineering Gold (#007AFF / #64B5FF) focal geometry.
 */
export const FacultyEmblemSvg: React.FC<FacultyEmblemProps> = ({
  facultyId,
  className = 'w-7 h-7',
}) => {
  const goldStroke = 'stroke-[var(--school-accent,#007AFF)] dark:stroke-[var(--school-accent,#64B5FF)]';
  const goldFill = 'fill-[var(--school-accent,#007AFF)] dark:fill-[var(--school-accent,#64B5FF)]';

  switch (facultyId) {
    // fac01: Statics & Mechanics of Materials — Simply-supported beam, point load & elastic curve
    case 'fac01':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Point load vector P */}
          <line x1="20" y1="5" x2="20" y2="16" className={goldStroke} strokeWidth="1.85" strokeLinecap="round" />
          <path d="M16.8 13.4L20 17.2L23.2 13.4" className={goldStroke} strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
          {/* Main horizontal beam */}
          <rect x="5" y="19" width="30" height="3.6" rx="1" stroke="currentColor" strokeWidth="1.75" fill="currentColor" fillOpacity="0.08" />
          {/* Elastic deflected curve */}
          <path d="M8.5 22.8Q20 29.8 31.5 22.8" className={goldStroke} strokeWidth="1.5" strokeDasharray="2.4 2.2" strokeLinecap="round" />
          {/* Left pin support */}
          <path d="M9.5 22.8L6.2 29.5H12.8L9.5 22.8Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          {/* Right roller support */}
          <circle cx="30.5" cy="26.2" r="2.7" stroke="currentColor" strokeWidth="1.65" />
          {/* Ground datum */}
          <line x1="4.5" y1="31.5" x2="14.5" y2="31.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="25.5" y1="31.5" x2="35.5" y2="31.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    // fac02: Structural Analysis & Matrix/FEM — Triangulated 2D Truss / FEM mesh with nodes
    case 'fac02':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Truss chords & diagonals */}
          <path
            d="M5.5 28L12.75 13L20 28L27.25 13L34.5 28H5.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <line x1="12.75" y1="13" x2="27.25" y2="13" stroke="currentColor" strokeWidth="1.7" />
          <line x1="20" y1="13" x2="20" y2="28" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.65" />
          {/* FEM Joint Nodes */}
          {[
            [5.5, 28],
            [12.75, 13],
            [20, 28],
            [27.25, 13],
            [34.5, 28],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="2.4"
              className={`${goldFill} stroke-white dark:stroke-[#122333]`}
              strokeWidth="1.1"
            />
          ))}
          {/* Subtle support ticks */}
          <line x1="4" y1="32.5" x2="36" y2="32.5" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.45" strokeLinecap="round" />
        </svg>
      );

    // fac03: Geotechnical Engineering — Spread footing on soil strata + Boussinesq stress bulb
    case 'fac03':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Column pedestal & stepped footing */}
          <path
            d="M17.2 6.5H22.8V14.5H29.5V19H10.5V14.5H17.2V6.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.08"
          />
          {/* Ground surface line */}
          <line x1="4.5" y1="19" x2="35.5" y2="19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          {/* Boussinesq pressure bulbs */}
          <path
            d="M12.5 19C12.5 25.5 15.8 29.2 20 29.2C24.2 29.2 27.5 25.5 27.5 19"
            className={goldStroke}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M9 19C9 28.5 13.8 34 20 34C26.2 34 31 28.5 31 19"
            className={goldStroke}
            strokeWidth="1.35"
            strokeDasharray="2.5 2.2"
            strokeLinecap="round"
          />
          {/* Soil strata hatching ticks */}
          <path d="M5.5 24.5H8.5M31.5 24.5H34.5M6.5 30.5H10M30 30.5H33.5" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.5" strokeLinecap="round" />
        </svg>
      );

    // fac04: Highway, Transportation & Traffic — Perspective curved highway alignment
    case 'fac04':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Outer & inner perspective road edges */}
          <path
            d="M6.5 33.5C8.5 24.5 14.5 20.5 20.5 16.5C24.5 13.8 27 11 27.2 6.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M33.5 33.5C32.5 25.5 28.5 21 24.8 17.4C22.4 15 21.8 11.8 22.8 6.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Gold dashed highway centerline */}
          <path
            d="M20 33.2C20.4 25.8 21.2 21.4 22.8 17C24 13.8 24.8 10.6 25 6.8"
            className={goldStroke}
            strokeWidth="1.8"
            strokeDasharray="3.2 2.8"
            strokeLinecap="round"
          />
          {/* Geometric curve radius marker */}
          <path d="M6.5 13.5A9 9 0 0 1 15.5 7.5" className={goldStroke} strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.85" />
          <circle cx="15.5" cy="7.5" r="1.4" className={goldFill} />
        </svg>
      );

    // fac05: Concrete Technology & RC Design — RC Beam Cross-Section with Stirrup & Rebars
    case 'fac05':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Outer concrete beam cross-section */}
          <rect
            x="9"
            y="6.5"
            width="22"
            height="27"
            rx="2.2"
            stroke="currentColor"
            strokeWidth="1.85"
            fill="currentColor"
            fillOpacity="0.06"
          />
          {/* Closed shear stirrup hoop */}
          <rect
            x="13"
            y="10.5"
            width="14"
            height="19"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeOpacity="0.72"
          />
          {/* Top compression rebar (2 bars) */}
          <circle cx="15.5" cy="13.2" r="1.9" className={goldFill} />
          <circle cx="24.5" cy="13.2" r="1.9" className={goldFill} />
          {/* Bottom tension rebar (3 heavier bars) */}
          <circle cx="15.5" cy="26.8" r="2.2" className={goldFill} />
          <circle cx="20" cy="26.8" r="2.2" className={goldFill} />
          <circle cx="24.5" cy="26.8" r="2.2" className={goldFill} />
          {/* Subtle aggregate texture dots */}
          <circle cx="18.2" cy="19.2" r="0.9" fill="currentColor" fillOpacity="0.45" />
          <circle cx="22.4" cy="21" r="0.9" fill="currentColor" fillOpacity="0.45" />
          <circle cx="19.6" cy="16.8" r="0.75" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );

    // fac06: Steel Structures Design — Wide-Flange I-Beam (W-Section) with Bolted Web Plate
    case 'fac06':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Crisp wide-flange I-beam silhouette */}
          <path
            d="M8.5 7.5H31.5V12H23.2C22.4 12 22 12.5 22 13.3V26.7C22 27.5 22.4 28 23.2 28H31.5V32.5H8.5V28H16.8C17.6 28 18 27.5 18 26.7V13.3C18 12.5 17.6 12 16.8 12H8.5V7.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.08"
          />
          {/* Gold splice/gusset plates & high-strength bolts */}
          <rect x="23.8" y="15.2" width="7.2" height="9.6" rx="1" className={goldStroke} strokeWidth="1.5" />
          <circle cx="27.4" cy="18" r="1.25" className={goldFill} />
          <circle cx="27.4" cy="22" r="1.25" className={goldFill} />
          {/* Section neutral axis centerline */}
          <line x1="6" y1="20" x2="14.5" y2="20" className={goldStroke} strokeWidth="1.25" strokeDasharray="2 2" strokeLinecap="round" />
        </svg>
      );

    // fac07: Earthquake Engineering & Structural Dynamics — Swaying frame + Seismic wave
    case 'fac07':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Swayed 2-story portal frame */}
          <path
            d="M11 26L14 17.5L17 9H28.5L25.5 17.5L22.5 26"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="14" y1="17.5" x2="25.5" y2="17.5" stroke="currentColor" strokeWidth="1.75" />
          {/* Lateral drift vector at roof */}
          <line x1="7" y1="9" x2="13.5" y2="9" className={goldStroke} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M11.6 7L14 9L11.6 11" className={goldStroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Seismic ground-motion accelerogram wave */}
          <path
            d="M4.5 31.2H10L12.2 27.6L14.8 34.4L17.6 26.8L20.5 34.8L23.2 28.4L25.6 32.8L27.8 31.2H35.5"
            className={goldStroke}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    // fac08: Water, Hydraulics & Environmental Engineering — Gravity Dam & Hydraulic Streamlines
    case 'fac08':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Gravity dam / spillway profile */}
          <path
            d="M15.5 11H21.5L27.5 28.5H15.5V11Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.09"
          />
          {/* Upstream reservoir water lines */}
          <path d="M5 14.5H15.5M6.5 19H15.5M8.5 23.5H15.5" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.6" strokeLinecap="round" />
          {/* Gold hydraulic spillway overflow & tailwater wave */}
          <path
            d="M5 10.8H19.8C22.4 10.8 24.4 13.5 26 18.8C27.2 22.8 29 26.2 31.8 26.2C33.4 26.2 34.5 25.4 35.5 24.5"
            className={goldStroke}
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <path
            d="M5.5 32C9 30.2 12.5 30.2 16 32C19.5 33.8 23 33.8 26.5 32C29.8 30.2 32.8 30.2 35.5 31.8"
            className={goldStroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    // fac09: Surveying & Geomatics — Total Station Theodolite Tripod & Laser Target Reticle
    case 'fac09':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Tripod legs */}
          <path d="M16 18.5L8.5 33.5M16 18.5L16 33.5M16 18.5L23.5 33.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          {/* Instrument head & telescope barrel */}
          <rect x="11.8" y="10.5" width="8.4" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.08" />
          <line x1="20.2" y1="14.2" x2="23.5" y2="14.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          {/* Gold EDM sightline laser */}
          <line x1="23.8" y1="14.2" x2="29.5" y2="14.2" className={goldStroke} strokeWidth="1.5" strokeDasharray="2 2" strokeLinecap="round" />
          {/* Target prism / surveying reticle */}
          <circle cx="32.2" cy="14.2" r="3.4" className={goldStroke} strokeWidth="1.65" />
          <circle cx="32.2" cy="14.2" r="1.1" className={goldFill} />
          <path d="M32.2 8.8V10.5M32.2 17.9V19.6" className={goldStroke} strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );

    // fac10: Construction Engineering & Management — Tower Crane Boom & Suspended Load
    case 'fac10':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Crane mast */}
          <path d="M11.5 33.5V9.5L15 6.5V33.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          {/* Mast diagonal bracing */}
          <path d="M11.5 29L15 24.5L11.5 20L15 15.5" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" />
          {/* Horizontal jib & counter-jib */}
          <line x1="6" y1="12.5" x2="34.5" y2="12.5" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
          {/* Tie-back stay cables */}
          <line x1="14.8" y1="6.8" x2="32.5" y2="12.5" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.75" />
          <line x1="12" y1="7.2" x2="7.5" y2="12.5" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.75" />
          {/* Gold counterweight */}
          <rect x="6" y="12.5" width="3.8" height="3.2" rx="0.6" className={goldFill} />
          {/* Hoist cable & suspended structural block */}
          <line x1="28.5" y1="12.5" x2="28.5" y2="22.5" className={goldStroke} strokeWidth="1.6" />
          <rect x="24.5" y="22.5" width="8" height="5.2" rx="1" className={goldStroke} strokeWidth="1.7" />
          {/* Base pad */}
          <line x1="8" y1="33.5" x2="19" y2="33.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    // fac11: Special Structures (Bridges, Tunnels, Tall & Offshore) — Cable-Stayed Bridge Pylon
    case 'fac11':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Main bridge deck */}
          <line x1="4.5" y1="26.5" x2="35.5" y2="26.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          {/* Twin-leg tapered pylon tower */}
          <path d="M17 32.5L19.4 8.5H20.6L23 32.5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <line x1="18.2" y1="20" x2="21.8" y2="20" stroke="currentColor" strokeWidth="1.5" />
          {/* Fan-arrayed gold stay cables */}
          <line x1="19.6" y1="10.5" x2="7" y2="26.2" className={goldStroke} strokeWidth="1.45" strokeLinecap="round" />
          <line x1="19.3" y1="14.5" x2="11.8" y2="26.2" className={goldStroke} strokeWidth="1.45" strokeLinecap="round" />
          <line x1="20.4" y1="10.5" x2="33" y2="26.2" className={goldStroke} strokeWidth="1.45" strokeLinecap="round" />
          <line x1="20.7" y1="14.5" x2="28.2" y2="26.2" className={goldStroke} strokeWidth="1.45" strokeLinecap="round" />
          {/* Water datum */}
          <path d="M5.5 32.5H14.5M25.5 32.5H34.5" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.45" strokeLinecap="round" />
        </svg>
      );

    // fac14: Basic sciences
    case 'fac14':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {[0, 60, 120].map(angle => (
            <ellipse key={angle} cx="20" cy="20" rx="17" ry="6.5"
              stroke="currentColor" strokeWidth="1.5" transform={`rotate(${angle} 20 20)`} />
          ))}
          <circle cx="20" cy="20" r="3" className={goldFill} />
        </svg>
      );
    // fac12: Mathematics & Computational Civil Engineering — Integral Curve + Coordinate Axes + Sigma
    case 'fac12':
    default:
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Coordinate axes */}
          <path d="M7.5 7.5V32H33.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          {/* Shaded integral area */}
          <path
            d="M11 31.8V23.5C14.5 14.5 21 14 25.5 22C27.2 25 29 26.8 31 27.2V31.8H11Z"
            className={goldFill}
            fillOpacity="0.16"
          />
          {/* Smooth analytic curve */}
          <path
            d="M9.5 26.5C13.8 14.2 21 13.8 25.5 22C27.4 25.4 29.8 27 33 27.4"
            className={goldStroke}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Sigma summation glyph in upper-right quadrant */}
          <path
            d="M32.5 8.5H24.5L28.8 12.7L24.5 16.9H32.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Inflection / mesh point */}
          <circle cx="18.2" cy="16.4" r="1.8" className={goldFill} />
        </svg>
      );

    // fac13: General & Civil Engineering English — Open Technical Lexicon + Globe Meridian + Drafting Quill
    case 'fac13':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          {/* Open book / technical lexicon base */}
          <path
            d="M6 12.5C10.5 11 15.5 11.5 20 14.5C24.5 11.5 29.5 11 34 12.5V29.5C29.5 28 24.5 28.5 20 31.5C15.5 28.5 10.5 28 6 29.5V12.5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.07"
          />
          {/* Book center spine */}
          <line x1="20" y1="14.5" x2="20" y2="31.5" stroke="currentColor" strokeWidth="1.5" />
          {/* Left page: structured typography lines */}
          <path
            d="M9.5 17.5H16.5M9.5 21.2H16.5M9.5 24.8H14.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeOpacity="0.72"
          />
          {/* Right page: crisp gold "A" glyph representing English linguistics */}
          <path
            d="M23.5 25.2L26.8 16.8L30.1 25.2M24.6 22.8H29"
            className={goldStroke}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Top gold arc / international acoustic wave */}
          <path
            d="M14.5 8.8C17.8 6.5 22.2 6.5 25.5 8.8"
            className={goldStroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="20" cy="7.2" r="1.3" className={goldFill} />
        </svg>
      );
  }
};

interface FacultyEmblemBadgeProps {
  facultyId: FacultyId | string;
  size?: FacultyEmblemSize;
  interactive?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<FacultyEmblemSize, { box: string; svg: string }> = {
  sm: { box: 'w-10 h-10 rounded-xl', svg: 'w-6 h-6' },
  md: { box: 'w-12 h-12 rounded-xl', svg: 'w-7 h-7' },
  lg: { box: 'w-14 h-14 rounded-2xl', svg: 'w-8 h-8' },
};

/**
 * Zero-re-render, RAF-coalesced pointer spotlight tracker for `.ios-entry-card` surfaces.
 * Updates CSS custom properties at most once per animation frame only for fine pointers
 * (mouse/trackpad) and skips work completely under `prefers-reduced-motion: reduce`.
 */
export const handleIosCardPointerMove = (e: React.PointerEvent<HTMLElement>): void => {
  scheduleIosCardSpotlight(e);
};

/**
 * Framed architectural blueprint medallion holding the faculty's bespoke emblem.
 * Responds to parent `.group` hover/active with buoyant GPU-composited iOS spring lift & gold rim illumination.
 */
export const FacultyEmblemBadge: React.FC<FacultyEmblemBadgeProps> = ({
  facultyId,
  size = 'md',
  interactive = true,
  className = '',
}) => {
  const dim = SIZE_CLASSES[size];

  return (
    <div
      className={`relative shrink-0 ${dim.box} flex items-center justify-center bg-[#F4F6F8] dark:bg-[#0D1C29] border border-[#647783]/22 dark:border-[#243B4E] text-[#173B59] dark:text-[#E6EDF3] overflow-hidden ${
        interactive
          ? 'ios-emblem-spring group-hover:border-[#007AFF]/80 dark:group-hover:border-[#64B5FF]/75 group-hover:bg-[#F2F8FF] dark:group-hover:bg-[#152B3E]'
          : ''
      } ${className}`}
      aria-hidden="true"
    >
      {/* Subtle 8px architectural drafting grid texture inside medallion */}
      <span
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.22] faculty-blueprint-grid"
        aria-hidden="true"
      />
      <FacultyEmblemSvg
        facultyId={facultyId}
        className={`relative z-10 ${dim.svg} ${interactive ? 'ios-emblem-svg' : ''}`}
      />
    </div>
  );
};

/**
 * Clipped architectural glass & chrome layer placed inside `.ios-entry-card` containers.
 * Keeps `overflow-hidden` isolated to this inner layer so the card's GPU-composited `::after` elevation shadow never clips.
 */
export const FacultyCardHoverChrome: React.FC<{ isRtl?: boolean }> = ({ isRtl = true }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
  >
    {/* Top architectural gold reveal hairline */}
    <span
      className={`pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#173B59] via-[#007AFF] to-[#64B5FF] scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isRtl ? 'origin-right' : 'origin-left'
      } motion-reduce:transition-none`}
    />

    {/* Pure radial-gradient localized warmth aura behind emblem zone (zero blur-pass overhead) */}
    <span
      className={`ios-card-emblem-aura pointer-events-none absolute -top-12 ${
        isRtl ? '-right-12' : '-left-12'
      } w-44 h-44 rounded-full`}
    />

    {/* Soft pointer-tracking Apple specular glass spotlight */}
    <span className="ios-card-spotlight pointer-events-none absolute inset-0" />

    {/* Liquid forward-only diagonal architectural glass sheen */}
    <span className="faculty-card-sheen pointer-events-none absolute inset-0" />

    {/* Crisp CAD drafting corner registration brackets */}
    <span
      className={`ios-cad-tick pointer-events-none absolute top-2.5 ${
        isRtl ? 'left-2.5 border-t border-l' : 'right-2.5 border-t border-r'
      } w-2.5 h-2.5 border-[#007AFF]/65 dark:border-[#64B5FF]/65`}
    />
    <span
      className={`ios-cad-tick pointer-events-none absolute bottom-2.5 ${
        isRtl ? 'right-2.5 border-b border-r' : 'left-2.5 border-b border-l'
      } w-2.5 h-2.5 border-[#007AFF]/65 dark:border-[#64B5FF]/65`}
    />
  </span>
);

export const ALL_FACULTY_EMBLEM_IDS: readonly FacultyId[] = [
  'fac01',
  'fac02',
  'fac03',
  'fac04',
  'fac05',
  'fac06',
  'fac07',
  'fac08',
  'fac09',
  'fac10',
  'fac11',
  'fac12',
  'fac13',
] as const;
