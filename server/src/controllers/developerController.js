import { User } from '../models/User.js';
import { CollaborationRequest, makePairKey } from '../models/CollaborationRequest.js';
import { ApiError } from '../utils/ApiError.js';
import { cleanSkills, toKey } from '../utils/skills.js';
import { escapeRegex, pick, requireObjectId } from '../utils/validation.js';

const PAGE_SIZE = 12;

/** GET /developers?q=&skills=react,node&page=1 */
export async function listDevelopers(req, res) {
  const { q = '', skills = '' } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const filter = { _id: { $ne: req.user._id } };

  const search = String(q).trim().slice(0, 100);
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { bio: pattern }, { lookingFor: pattern }];
  }
  const skillKeys = String(skills).split(',').map(toKey).filter(Boolean);
  if (skillKeys.length) filter.skillKeys = { $all: skillKeys }; // must have every skill

  const [developers, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE),
    User.countDocuments(filter),
  ]);

  res.json({
    developers: developers.map((developer) => developer.toPublic()),
    page,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    total,
  });
}

/** Email is shared only after a collaboration request between the two has been accepted. */
export async function getDeveloper(req, res) {
  const developer = await User.findById(requireObjectId(req.params.id, 'developer id'));
  if (!developer) throw new ApiError(404, 'Developer not found');

  const connected = await CollaborationRequest.exists({
    pairKey: makePairKey(req.user._id, developer._id),
    status: 'Accepted',
  });
  const profile = developer.toPublic();
  if (connected || developer._id.equals(req.user._id)) profile.email = developer.email;
  res.json({ developer: profile });
}

export async function updateProfile(req, res) {
  const updates = pick(req.body, ['name', 'bio', 'lookingFor', 'skills']);
  if (updates.skills !== undefined) updates.skills = cleanSkills(updates.skills);

  req.user.set(updates);
  await req.user.save(); // save() runs validation and refreshes skillKeys
  res.json({ user: { ...req.user.toPublic(), email: req.user.email } });
}
