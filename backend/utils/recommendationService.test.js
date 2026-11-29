const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateInput, fallbackAdvice, generateRecommendation } = require('./recommendationService');

const input = () => validateInput({
  problem: 'Should I study for college exams or do DSA for placements?', decision_type: 'Education',
  context: { optionA: 'College exams', optionB: 'DSA', deadlineA: '10 days', deadlineB: '3 months', readinessA: 'Half the syllabus remains', readinessB: 'Arrays complete', hoursPerDay: 5 },
});
const unavailable = async () => { throw new Error('offline'); };

test('rejects invalid inputs before any provider request', () => {
  for (const body of [null, {}, { ...input(), risk: 9 }, { ...input(), context: { hoursPerDay: -2 } }, { ...input(), context: { optionA: {} } }]) {
    assert.throws(() => validateInput(body));
  }
});

test('missing context produces targeted questions without invented dates', () => {
  const advice = fallbackAdvice(validateInput({ problem: 'College exams or DSA placements?', decision_type: 'Education' }));
  assert.equal(advice.followUpQuestions.length, 4);
  assert.match(advice.explanation, /If exams come first/);
  assert.doesNotMatch(advice.explanation, /10 days|three months/);
});

test('no API key and model failure produce clearly identified offline guidance', async () => {
  const result = await generateRecommendation(input(), {}, { fetchImpl: unavailable, apiKey: '' });
  assert.equal(result.adviceSource, 'rules');
  assert.equal(result.modelSource, 'rules');
  assert.equal(result.availability, 'not-configured');
  assert.equal(result.followUpQuestions.length, 0);
  assert.match(result.actionPlan.join(' '), /10 days/);
});

test('offline plan responds to changed deadlines and respects the daily time budget', () => {
  const first = fallbackAdvice(input());
  assert.match(first.recommendation, /give College exams the larger share/);
  assert.match(first.actionPlan[2], /225 minutes.*75 minutes/);
  const changed = input();
  changed.context.deadlineB = '1 day';
  const second = fallbackAdvice(changed);
  assert.match(second.recommendation, /give DSA the larger share/);
});

test('Gemini receives question, context and trained signals without account data', async () => {
  let calls = 0;
  const advice = { ...fallbackAdvice(input()), recommendation: 'Prioritize exam preparation for the next ten days.' };
  const result = await generateRecommendation(input(), { email: 'private@example.com' }, {
    apiKey: 'test-key', fetchImpl: async (url, options) => {
      calls++;
      const body = JSON.parse(options.body);
      if (url.includes('127.0.0.1')) return { ok: true, json: async () => ({ factors: [{ name: 'Stress', value: 60 }], signals: { stress: 3, risk: 2, trust: 3 } }) };
      assert.equal(options.headers['x-goog-api-key'], 'test-key');
      const payload = JSON.parse(body.contents[0].parts[0].text);
      assert.equal(payload.decision.context.hoursPerDay, 5);
      assert.match(payload.decision.problem, /DSA/);
      assert.equal(payload.behavioralEvidence.signals.stress, 3);
      assert.doesNotMatch(options.body, /private@example/);
      return { ok: true, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(advice) }] } }] }) };
    },
  });
  assert.equal(calls, 2);
  assert.equal(result.adviceSource, 'gemini');
  assert.equal(result.modelSource, 'trained-model');
  assert.equal(result.recommendation, advice.recommendation);
});

test('provider errors, blocked output, malformed and truncated responses fall back safely', async () => {
  for (const response of [
    { ok: false },
    { ok: true, json: async () => ({ candidates: [] }) },
    { ok: true, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: '{}' }] } }] }) },
    { ok: true, json: async () => ({ candidates: [{ finishReason: 'MAX_TOKENS' }] }) },
  ]) {
    const result = await generateRecommendation(input(), {}, { apiKey: 'test-key', fetchImpl: async url => {
      if (url.includes('127.0.0.1')) throw new Error('offline');
      return response;
    } });
    assert.equal(result.adviceSource, 'rules');
    assert.equal(result.availability, 'unavailable');
    assert.ok(result.actionPlan.length);
  }
});
