import { CollaborationRequest, makePairKey } from '../models/CollaborationRequest.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { requireObjectId, requireString } from '../utils/validation.js';

/** A request may mention a project only if it is open and belongs to one of the two people. */
async function validateProject(projectId, senderId, receiverId) {
  if (!projectId) return null;
  const project = await Project.findById(requireObjectId(projectId, 'project id'));
  if (!project) throw new ApiError(404, 'Project not found');
  if (!project.owner.equals(senderId) && !project.owner.equals(receiverId)) {
    throw new ApiError(400, 'That project does not belong to either of you');
  }
  if (project.status !== 'Open') throw new ApiError(400, 'That project is closed');
  return project._id;
}

export async function sendRequest(req, res) {
  const receiverId = requireObjectId(req.body?.receiverId, 'receiver id');
  const message = requireString(req.body.message, 'Message');

  if (req.user._id.equals(receiverId)) {
    throw new ApiError(400, 'You cannot send a request to yourself');
  }
  if (!(await User.exists({ _id: receiverId }))) throw new ApiError(404, 'Developer not found');

  const project = await validateProject(req.body.projectId, req.user._id, receiverId);
  const pairKey = makePairKey(req.user._id, receiverId);

  const existing = await CollaborationRequest.findOne({
    pairKey,
    project,
    status: { $in: ['Pending', 'Accepted'] },
  });
  if (existing) {
    throw new ApiError(
      409,
      existing.status === 'Accepted'
        ? 'You are already collaborating on this'
        : 'A pending request already exists between you two'
    );
  }

  const request = await CollaborationRequest.create({
    sender: req.user._id,
    receiver: receiverId,
    project,
    message,
    pairKey,
  });
  res.status(201).json({ request });
}

/** Both lists for the logged-in user. Emails are included only for accepted requests. */
export async function listRequests(req, res) {
  const load = (filter) =>
    CollaborationRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate('sender receiver', 'name email')
      .populate('project', 'title')
      .lean();

  const hideEmails = (request) => {
    if (request.status !== 'Accepted') {
      delete request.sender?.email;
      delete request.receiver?.email;
    }
    return request;
  };

  const [incoming, outgoing] = await Promise.all([
    load({ receiver: req.user._id }),
    load({ sender: req.user._id }),
  ]);
  res.json({ incoming: incoming.map(hideEmails), outgoing: outgoing.map(hideEmails) });
}

/** Only the receiver can answer, and only while the request is still pending. */
export async function respondToRequest(req, res) {
  const id = requireObjectId(req.params.id, 'request id');
  const { status } = req.body ?? {};
  if (!['Accepted', 'Rejected'].includes(status)) {
    throw new ApiError(400, 'Status must be Accepted or Rejected');
  }

  // Check and update in one atomic step so a request cannot be answered twice.
  const request = await CollaborationRequest.findOneAndUpdate(
    { _id: id, receiver: req.user._id, status: 'Pending' },
    { status },
    { returnDocument: 'after' }
  );
  if (!request) throw new ApiError(404, 'No pending request found for you with this id');
  res.json({ request });
}

export async function cancelRequest(req, res) {
  const deleted = await CollaborationRequest.findOneAndDelete({
    _id: requireObjectId(req.params.id, 'request id'),
    sender: req.user._id,
    status: 'Pending',
  });
  if (!deleted) throw new ApiError(404, 'No pending request of yours found with this id');
  res.status(204).end();
}
