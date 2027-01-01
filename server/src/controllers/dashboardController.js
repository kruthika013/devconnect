import { CollaborationRequest } from '../models/CollaborationRequest.js';
import { Project } from '../models/Project.js';
import { matchSkills } from '../utils/skills.js';

export async function getDashboard(req, res) {
  const userId = req.user._id;
  const [projects, pendingIncoming, pendingOutgoing, accepted, openProjects] = await Promise.all([
    Project.countDocuments({ owner: userId }),
    CollaborationRequest.countDocuments({ receiver: userId, status: 'Pending' }),
    CollaborationRequest.countDocuments({ sender: userId, status: 'Pending' }),
    CollaborationRequest.find({ status: 'Accepted', $or: [{ sender: userId }, { receiver: userId }] })
      .populate('sender receiver', 'name email')
      .lean(),
    Project.find({ owner: { $ne: userId }, status: 'Open' })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('owner', 'name')
      .lean(),
  ]);

  // The same two people can collaborate on several projects; list each person once.
  const connections = new Map();
  for (const { sender, receiver } of accepted) {
    const other = sender._id.equals(userId) ? receiver : sender;
    connections.set(String(other._id), other);
  }

  const recommended = openProjects
    .map((project) => ({ ...project, match: matchSkills(project.requiredSkills, req.user.skills) }))
    .filter((project) => project.match.percentage > 0)
    .sort((a, b) => b.match.percentage - a.match.percentage)
    .slice(0, 5);

  const joinedIds = accepted.filter((a) => a.project).map((a) => a.project);
  const joinedFilter = { _id: { $in: joinedIds }, owner: { $ne: userId } };
  const [joined, recent] = await Promise.all([
    Project.countDocuments(joinedFilter),
    Project.find({ $or: [{ owner: userId }, joinedFilter] }).sort({ updatedAt: -1 }).limit(5).select('title updatedAt').lean(),
  ]);

  res.json({
    recent,
    stats: { projects, joined, pendingIncoming, pendingOutgoing, connections: connections.size },
    connections: [...connections.values()],
    recommended,
  });
}
