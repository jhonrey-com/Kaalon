import { describe, expect, it } from 'vitest';
import {
  NO_CODE_TASK_CATEGORIES,
  NO_CODE_TASKS_CATALOG,
} from '../src/core/catalog/noCodeTasksCatalog';

const BANNED_BUZZWORDS = /\b(elevate|unlock|empower|revolutionary|cutting-edge|synergy|delve|game-changer|next-gen|seamless|unleash|robust|streamline|leverage|supercharge|effortlessly)\b/i;

describe('noCodeTasksCatalog completeness & safety', () => {
  it('provides at least 110 unique categorized no-code tasks without banned copy', () => {
    expect(NO_CODE_TASKS_CATALOG.length).toBeGreaterThanOrEqual(110);

    const ids = new Set<string>();
    const cats = new Set(NO_CODE_TASK_CATEGORIES);

    for (const task of NO_CODE_TASKS_CATALOG) {
      expect(ids.has(task.id), `Duplicate task ID: ${task.id}`).toBe(false);
      ids.add(task.id);
      expect(cats.has(task.category), `Unknown category: ${task.category}`).toBe(true);
      expect(task.command.trim().length).toBeGreaterThan(2);
      expect(BANNED_BUZZWORDS.test(`${task.label} ${task.description}`)).toBe(false);
    }

    expect(NO_CODE_TASKS_CATALOG.some((t) => t.requiresAdmin === true)).toBe(true);
  });
});
