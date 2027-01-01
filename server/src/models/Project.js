import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title must be 100 characters or fewer'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description must be 1000 characters or fewer'],
    },
    requiredSkills: {
      type: [String],
      validate: [(skills) => skills.length > 0, 'Add at least one required skill'],
    },
    category: { type: String, enum: ['Web', 'Mobile', 'Data', 'AI', 'Other'], default: 'Other' },
    status: { type: String, enum: ['Open', 'Closed'], default: 'Open' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

export const Project = mongoose.model('Project', projectSchema);
