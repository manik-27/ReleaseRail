import dotenv from 'dotenv';
dotenv.config({ path: 'server/.env' });

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const { REVIEWER_EMAIL, REVIEWER_PASSWORD } = process.env;

if (!REVIEWER_EMAIL || !REVIEWER_PASSWORD || REVIEWER_PASSWORD.length < 12) {
  throw new Error('Set REVIEWER_EMAIL and REVIEWER_PASSWORD in server/.env (minimum 12 characters).');
}

await mongoose.connect(process.env.MONGO_URI);

let user = await User.findOne({ email: REVIEWER_EMAIL });

if (user) {
  user.role = 'Reviewer';
  user.password = await bcrypt.hash(REVIEWER_PASSWORD, 12);
  await user.save();
} else {
  user = await User.create({
    name: 'Release Reviewer',
    email: REVIEWER_EMAIL,
    password: await bcrypt.hash(REVIEWER_PASSWORD, 12),
    role: 'Reviewer'
  });
}

console.log('Reviewer account ready:', user.email, user.role);
await mongoose.disconnect();
