import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;
const content = { type: String, default: '', maxlength: [150000, 'File is too large'] };

const fileSchema = new mongoose.Schema(
  {
    project: { type: ObjectId, ref: 'Project', required: true },
    name: {
      type: String,
      required: [true, 'File name is required'],
      trim: true,
      maxlength: [80, 'File name must be 80 characters or fewer'],
      match: [/^(?!.*\.\.)[\w .-]+(\/[\w .-]+)*$/, 'Use letters, numbers, spaces, dots, dashes, underscores, and / for folders'],
    },
    content,
    version: { type: Number, default: 1 },
    updatedBy: { type: String, required: true },
    history: [{ _id: false, version: Number, content, by: String, at: Date }],
  },
  { timestamps: true }
);
fileSchema.index({ project: 1, name: 1 }, { unique: true });

export const ProjectFile = mongoose.model('ProjectFile', fileSchema);
