'use client';

/**
 * This component previously handled client-side database seeding, which is an incorrect
 * architectural pattern. It has been disabled to prevent "permission-denied" errors.
 * Seeding is now handled by a backend process.
 */
export function DatabaseSeeder() {
  return null;
}
