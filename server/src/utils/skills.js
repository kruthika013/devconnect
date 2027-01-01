import { ApiError } from './ApiError.js';

export const MAX_SKILLS = 20;

export const toKey = (skill) => skill.trim().toLowerCase();

/** Trims skills and removes blanks and case-insensitive duplicates. */
export function cleanSkills(skills) {
  if (!Array.isArray(skills) || skills.some((skill) => typeof skill !== 'string')) {
    throw new ApiError(400, 'Skills must be a list of text values');
  }
  const unique = new Map();
  for (const skill of skills) {
    const name = skill.trim();
    if (name && !unique.has(toKey(name))) unique.set(toKey(name), name);
  }
  const result = [...unique.values()];
  if (result.length > MAX_SKILLS) throw new ApiError(400, `Add at most ${MAX_SKILLS} skills`);
  if (result.some((name) => name.length > 30)) {
    throw new ApiError(400, 'Each skill must be 30 characters or fewer');
  }
  return result;
}

/**
 * Smart Developer Matching.
 * score = (required skills the developer has) / (all required skills) x 100
 */
export function matchSkills(requiredSkills = [], developerSkills = []) {
  const owned = new Set(developerSkills.map(toKey));
  const matched = requiredSkills.filter((skill) => owned.has(toKey(skill)));
  const missing = requiredSkills.filter((skill) => !owned.has(toKey(skill)));
  const percentage = requiredSkills.length
    ? Math.round((matched.length / requiredSkills.length) * 100)
    : 0;
  return { percentage, matched, missing };
}
