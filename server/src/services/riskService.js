export function calculateRisk(release, service) {
  const rawChecklist = release.checklist?.toObject
    ? release.checklist.toObject()
    : release.checklist || {};

  const checklist = {
    automatedTestsPassed: false,
    codeReviewed: false,
    databaseMigrationReviewed: false,
    rollbackPlanReady: false,
    monitoringVerified: false,
    dependenciesChecked: false,
    ...rawChecklist
  };

  let score = 0;
  const factors = [];

  if (release.environment === 'Production') {
    score += 25;
    factors.push('Production deployment (+25)');
  }

  const criticalityScores = { Low: 0, Medium: 5, High: 15, Critical: 25 };
  const criticalityScore = criticalityScores[service.criticality] ?? 5;

  if (criticalityScore > 0) {
    score += criticalityScore;
    factors.push(`${service.criticality} service criticality (+${criticalityScore})`);
  }

  const checks = [
    ['databaseMigrationReviewed', 20, 'Database migration not reviewed'],
    ['rollbackPlanReady', 20, 'Rollback plan not ready'],
    ['automatedTestsPassed', 20, 'Automated tests not passed'],
    ['codeReviewed', 10, 'Code review incomplete'],
    ['monitoringVerified', 5, 'Monitoring not verified'],
    ['dependenciesChecked', 5, 'Dependencies not checked']
  ];

  for (const [key, points, label] of checks) {
    if (!checklist[key]) {
      score += points;
      factors.push(`${label} (+${points})`);
    }
  }

  score = Math.min(score, 100);

  const level = score >= 75 ? 'Critical'
    : score >= 50 ? 'High'
    : score >= 25 ? 'Medium'
    : 'Low';

  return { score, level, factors };
}
