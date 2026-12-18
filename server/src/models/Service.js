import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  owner: { type: String, required: true },
  repository: { type: String, default: '' },
  environment: { type: String, enum: ['Development', 'Staging', 'Production'], default: 'Development' },
  criticality: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

export default mongoose.model('Service', serviceSchema);
