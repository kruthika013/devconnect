// Adds demo developers and projects. It only removes and recreates its own demo accounts.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { requireEnv } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { User } from './models/User.js';
import { Project } from './models/Project.js';
import { CollaborationRequest } from './models/CollaborationRequest.js';

const PASSWORD = 'password123';
const developers = [
  { name: 'Rahul', email: 'rahul@example.com', skills: ['Java', 'Spring Boot', 'MySQL', 'React'], bio: 'Java full-stack developer.', lookingFor: 'React developer' },
  { name: 'Priya', email: 'priya@example.com', skills: ['React', 'JavaScript', 'CSS', 'Node.js'], bio: 'Frontend developer who enjoys clean UI.', lookingFor: 'Backend developer' },
  { name: 'Arjun', email: 'arjun@example.com', skills: ['Python', 'Django', 'MongoDB'], bio: 'Python developer interested in data tools.', lookingFor: 'Python developer' },
];

try {
  await connectDatabase(requireEnv('MONGODB_URI'));

  const old = await User.find({ email: { $in: developers.map((d) => d.email) } });
  const ids = old.map((user) => user._id);
  await CollaborationRequest.deleteMany({ $or: [{ sender: { $in: ids } }, { receiver: { $in: ids } }] });
  await Project.deleteMany({ owner: { $in: ids } });
  await User.deleteMany({ _id: { $in: ids } });

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const [rahul, , arjun] = await Promise.all(
    developers.map((developer) => User.create({ ...developer, passwordHash }))
  );
  await Project.create([
    { owner: rahul._id, title: 'Student Management System', description: 'A full-stack app to manage students, courses and attendance.', requiredSkills: ['React', 'Node.js', 'MongoDB'] },
    { owner: arjun._id, title: 'Expense Analytics Tool', description: 'Upload bank statements and view spending trends.', requiredSkills: ['Python', 'React'] },
  ]);
  console.log(`Seeded demo data. Log in with rahul@example.com / ${PASSWORD}`);
} catch (error) {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
