import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['creator', 'approver'], required: true },
    preferences: {
      darkMode: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', UserSchema);
