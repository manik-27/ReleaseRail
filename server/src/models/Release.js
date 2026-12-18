import mongoose from 'mongoose';

const checklistSchema = new mongoose.Schema({
  automatedTestsPassed: { type: Boolean, default: false },
  codeReviewed: { type: Boolean, default: false },
  databaseMigrationReviewed: { type: Boolean, default: false },
  rollbackPlanReady: { type: Boolean, default: false },
  monitoringVerified: { type: Boolean, default: false },
  dependenciesChecked: { type: Boolean, default: false }
}, { _id: false });

const releaseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  version: { type: String, required: true },
  description: { type: String, default: '' },
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  environment: { type: String, enum: ['Development', 'Staging', 'Production'], default: 'Staging' },
  status: {
    type: String,
    enum: ['Draft', 'Submitted', 'InReview', 'Approved', 'Rejected', 'Deployed', 'RolledBack'],
    default: 'Draft'
  },
  checklist: { type: checklistSchema, default: () => ({}) },
  riskScore: { type: Number, default: 0 },
  riskLevel: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Low' },
  riskFactors: [{ type: String }],
  rollbackPlan: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  deployedAt: { type: Date }
}, { timestamps: true });

export default mongoose.model('Release', releaseSchema);
