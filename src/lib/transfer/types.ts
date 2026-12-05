import type { Profile } from '../profiles/types';

/** Profiles read from an import, plus notes about anything that couldn't be carried over. */
export interface ImportResult {
  profiles: Profile[];
  warnings: string[];
}
