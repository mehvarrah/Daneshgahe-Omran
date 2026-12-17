/**
 * Core application-level domain & navigation contracts.
 * Zero runtime dependencies — safe to import from any layer.
 */

export type LangMode = 'bi' | 'fa' | 'en';

export interface Movie {
  file: string;
  title: string;
  thumb: string;
  category: string;
  comment: string;
  btnText?: string;
}

export interface Chapter {
  id: string;
  num: number | null;
  title: string;
  movies: Movie[];
}

export interface AssignmentItem {
  file: string;
  title: string;
  tooltip: string;
}
