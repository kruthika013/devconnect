import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const requestSchema = new mongoose.Schema(
  {
    sender: { type: ObjectId, ref: 'User', required: true, index: true },
    receiver: { type: ObjectId, ref: 'User', required: true, index: true },
    project: { type: ObjectId, ref: 'Project', default: null },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      maxlength: [500, 'Message must be 500 characters or fewer'],
    },
    status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' },
    // Both user ids in sorted order, so A->B and B->A produce the same value.
    pairKey: { type: String, required: true },
  },
  { timestamps: true }
);

// The database allows only one pending request per pair of developers and project,
// even if two requests arrive at the same moment.
requestSchema.index(
  { pairKey: 1, project: 1 },
  { unique: true, partialFilterExpression: { status: 'Pending' } }
);

export const makePairKey = (a, b) => [String(a), String(b)].sort().join(':');

export const CollaborationRequest = mongoose.model('CollaborationRequest', requestSchema);
