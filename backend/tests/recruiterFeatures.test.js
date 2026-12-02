import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APPLICATION_STATUSES,
  calculateApplicationRate,
  calculateSkillMatch,
  createStageCounts,
  getJobRecommendation,
} from '../src/utils/recruiterFeatures.js';

test('pipeline stages include zero-count statuses and sum recognized statuses', () => {
  const stages = createStageCounts([
    { _id: 'pending', count: 3 },
    { _id: 'interview', count: 2 },
    { _id: 'unknown', count: 8 },
  ]);
  assert.equal(stages.pending, 3);
  assert.equal(stages.interview, 2);
  assert.equal(stages.rejected, 0);
  assert.equal(Object.keys(stages).length, APPLICATION_STATUSES.length);
  assert.equal(Object.values(stages).reduce((sum, count) => sum + count, 0), 5);
});

test('skill matching is exact after case and whitespace normalization', () => {
  assert.deepEqual(calculateSkillMatch([' JavaScript ', 'React', 'React'], [
    { name: 'javascript' },
    ' Node.js ',
  ]), {
    score: 50,
    matchedSkills: ['JavaScript'],
    missingSkills: ['React'],
  });
  assert.deepEqual(calculateSkillMatch([], ['JavaScript']), {
    score: 0,
    matchedSkills: [],
    missingSkills: [],
  });
});

test('application rate is a percentage and handles zero views', () => {
  assert.equal(calculateApplicationRate(200, 10), 5);
  assert.equal(calculateApplicationRate(0, 10), 0);
});

test('recommendations are deterministic and based on measured job activity', () => {
  assert.match(getJobRecommendation({ views: 0, applicationsCount: 0, applicationRate: 0 }), /visibility/);
  assert.match(getJobRecommendation({ views: 20, applicationsCount: 0, applicationRate: 0 }), /job title/);
  assert.match(getJobRecommendation({ views: 100, applicationsCount: 10, applicationRate: 10 }), /attracting applications/);
});
