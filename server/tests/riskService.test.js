import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateRisk } from '../src/services/riskService.js';

const service = { criticality: 'Critical' };

describe('Release risk calculator', () => {
  test('calculates production critical service with incomplete checklist', () => {
    const result = calculateRisk({
      environment: 'Production',
      checklist: {}
    }, service);

    assert.equal(result.score, 100);
    assert.equal(result.level, 'Critical');
  });

  test('calculates completed production checklist correctly', () => {
    const result = calculateRisk({
      environment: 'Production',
      checklist: {
        automatedTestsPassed: true,
        codeReviewed: true,
        databaseMigrationReviewed: true,
        rollbackPlanReady: true,
        monitoringVerified: true,
        dependenciesChecked: true
      }
    }, service);

    assert.equal(result.score, 50);
    assert.equal(result.level, 'High');
    assert.equal(result.factors.length, 2);
  });

  test('calculates low-risk development service', () => {
    const result = calculateRisk({
      environment: 'Development',
      checklist: {
        automatedTestsPassed: true,
        codeReviewed: true,
        databaseMigrationReviewed: true,
        rollbackPlanReady: true,
        monitoringVerified: true,
        dependenciesChecked: true
      }
    }, { criticality: 'Low' });

    assert.equal(result.score, 0);
    assert.equal(result.level, 'Low');
  });

  test('calculates medium-risk service correctly', () => {
    const result = calculateRisk({
      environment: 'Staging',
      checklist: {}
    }, { criticality: 'Medium' });

    assert.equal(result.score, 85);
    assert.equal(result.level, 'Critical');
  });
});
