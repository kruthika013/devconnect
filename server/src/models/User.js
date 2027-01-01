import mongoose from 'mongoose';
import { toKey } from '../utils/skills.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name must be 60 characters or fewer'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    passwordHash: { type: String, required: true, select: false },
    bio: { type: String, trim: true, default: '', maxlength: [500, 'Bio must be 500 characters or fewer'] },
    lookingFor: { type: String, trim: true, default: '', maxlength: [100, 'Looking for must be 100 characters or fewer'] },
    skills: { type: [String], default: [] },
    // Lowercase copy of `skills`, so that filtering ignores case and can use an index.
    skillKeys: { type: [String], default: [], index: true, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', function syncSkillKeys() {
  this.skillKeys = this.skills.map(toKey);
});

/** The shape of a developer that is safe to show to other users (no email or password). */
userSchema.methods.toPublic = function toPublic() {
  const { _id, name, bio, lookingFor, skills, createdAt } = this;
  return { _id, name, bio, lookingFor, skills, createdAt };
};

export const User = mongoose.model('User', userSchema);
