import dotenv from 'dotenv';
dotenv.config({ path: 'server/.env' });

const mongoose = await import('mongoose');
const { default: Release } = await import('./src/models/Release.js');
const { default: Service } = await import('./src/models/Service.js');
const { calculateRisk } = await import('./src/services/riskService.js');

await mongoose.default.connect(process.env.MONGO_URI);

const releases = await Release.find();

for (const release of releases) {
  const service = await Service.findById(release.service);
  if (!service) continue;

  const risk = calculateRisk(release, service);
  release.riskScore = risk.score;
  release.riskLevel = risk.level;
  release.riskFactors = risk.factors;
  await release.save();

  console.log(`${release.title}: ${risk.score} (${risk.level})`);
}

await mongoose.default.disconnect();
