import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  // Make sure unique indexes exist before requests are served.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}
