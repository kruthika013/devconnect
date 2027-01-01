import { Project } from '../models/Project.js';
import { ProjectFile } from '../models/ProjectFile.js';
import { User } from '../models/User.js';
import { CollaborationRequest, makePairKey } from '../models/CollaborationRequest.js';
import { ApiError } from '../utils/ApiError.js';
import { cleanSkills, matchSkills, toKey } from '../utils/skills.js';
import { pick, requireObjectId } from '../utils/validation.js';

const EDITABLE = ['title', 'description', 'requiredSkills', 'status', 'category'];
const MAX_MATCHES = 10;

function readProjectInput(body) {
  const input = pick(body, EDITABLE);
  if (input.requiredSkills !== undefined) input.requiredSkills = cleanSkills(input.requiredSkills);
  return input;
}

/** Loads a project and confirms the logged-in user owns it. */
async function findOwnProject(req) {
  const project = await Project.findById(requireObjectId(req.params.id, 'project id'));
  if (!project) throw new ApiError(404, 'Project not found');
  if (!project.owner.equals(req.user._id)) {
    throw new ApiError(403, 'Only the project owner can do this');
  }
  return project;
}

/** GET /projects?mine=true — each project includes the current user's match score. */
export async function listProjects(req, res) {
  const filter = req.query.mine === 'true' ? { owner: req.user._id } : {};
  const projects = await Project.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('owner', 'name')
    .lean();

  const accepted = await CollaborationRequest.find({
    status: 'Accepted',
    $or: [{ sender: req.user._id }, { receiver: req.user._id }],
  }).lean();
  const joined = new Set(accepted.map((r) => `${r.project}|${r.pairKey}`));

  res.json({
    projects: projects.map((project) => ({
      ...project,
      isMember: joined.has(`${project._id}|${makePairKey(project.owner._id, req.user._id)}`),
      match: matchSkills(project.requiredSkills, req.user.skills),
    })),
  });
}

export async function createProject(req, res) {
  const project = await Project.create({ ...readProjectInput(req.body), owner: req.user._id });
  res.status(201).json({ project });
}

export async function updateProject(req, res) {
  const project = await findOwnProject(req);
  project.set(readProjectInput(req.body));
  await project.save();
  res.json({ project });
}

export async function deleteProject(req, res) {
  const project = await findOwnProject(req);
  // Pending requests no longer make sense; answered ones are kept as history.
  await CollaborationRequest.deleteMany({ project: project._id, status: 'Pending' });
  await CollaborationRequest.updateMany({ project: project._id }, { project: null });
  await ProjectFile.deleteMany({ project: project._id });
  await project.deleteOne();
  res.status(204).end();
}

/** Smart Developer Matching: the best developers for one of your projects. */
export async function getMatches(req, res) {
  const project = await findOwnProject(req);
  // Only developers sharing at least one skill are loaded from the database.
  const candidates = await User.find({
    _id: { $ne: req.user._id },
    skillKeys: { $in: project.requiredSkills.map(toKey) },
  });

  const matches = candidates
    .map((developer) => ({
      developer: developer.toPublic(),
      ...matchSkills(project.requiredSkills, developer.skills),
    }))
    .sort((a, b) => b.percentage - a.percentage || a.developer.name.localeCompare(b.developer.name))
    .slice(0, MAX_MATCHES);

  res.json({ project, matches });
}
