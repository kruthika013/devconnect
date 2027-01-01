import { Project } from '../models/Project.js';
import { ProjectFile } from '../models/ProjectFile.js';
import { CollaborationRequest, makePairKey } from '../models/CollaborationRequest.js';
import { ApiError } from '../utils/ApiError.js';
import { requireObjectId } from '../utils/validation.js';

const MAX_FILES = 30;
const MAX_HISTORY = 10;

/** Only the owner and developers with an accepted request for this project may enter. */
async function openProject(req) {
  const project = await Project.findById(requireObjectId(req.params.id, 'project id'));
  if (!project) throw new ApiError(404, 'Project not found');
  const isOwner = project.owner.equals(req.user._id);
  const isMember =
    isOwner ||
    (await CollaborationRequest.exists({
      project: project._id,
      status: 'Accepted',
      pairKey: makePairKey(project.owner, req.user._id),
    }));
  if (!isMember) throw new ApiError(403, 'Only project members can open this workspace');
  return { project, isOwner };
}

function readContent(name, value) {
  const content = typeof value === 'string' ? value : '';
  if (/\.pdf$/i.test(name)) {
    if (!content.startsWith('data:application/pdf;base64,')) throw new ApiError(400, 'Upload a real PDF file');
  } else if (content.length > 20000) {
    throw new ApiError(400, 'Text files must be 20,000 characters or fewer');
  }
  return content;
}
const text = (value) => (typeof value === 'string' ? value : '');

export async function listFiles(req, res) {
  const { project, isOwner } = await openProject(req);
  const files = await ProjectFile.find({ project: project._id }).sort({ name: 1 });
  res.json({ title: project.title, isOwner, files });
}

export async function createFile(req, res) {
  const { project } = await openProject(req);
  if ((await ProjectFile.countDocuments({ project: project._id })) >= MAX_FILES) {
    throw new ApiError(400, `A workspace can hold ${MAX_FILES} files`);
  }
  const file = await ProjectFile.create({
    project: project._id,
    name: text(req.body?.name),
    content: readContent(text(req.body?.name).trim(), req.body?.content),
    updatedBy: req.user.name,
  });
  res.status(201).json({ file });
}

export async function saveFile(req, res) {
  const { project } = await openProject(req);
  const file = await ProjectFile.findOne({ _id: requireObjectId(req.params.fileId, 'file id'), project: project._id });
  if (!file) throw new ApiError(404, 'File not found');
  const stale = new ApiError(409, 'Someone else saved this file. Copy your changes, then reload the page.');
  if (req.body?.version !== file.version) throw stale;

  file.history.unshift({ version: file.version, content: file.content, by: file.updatedBy, at: file.updatedAt });
  file.history.splice(MAX_HISTORY);
  file.set({ content: readContent(file.name, req.body.content), version: file.version + 1, updatedBy: req.user.name });
  file.increment(); // makes a simultaneous second save fail instead of overwriting
  await file.save().catch((error) => {
    throw error.name === 'VersionError' ? stale : error;
  });
  res.json({ file });
}

export async function deleteFile(req, res) {
  const { project, isOwner } = await openProject(req);
  if (!isOwner) throw new ApiError(403, 'Only the project owner can delete files');
  await ProjectFile.deleteOne({ _id: requireObjectId(req.params.fileId, 'file id'), project: project._id });
  res.status(204).end();
}
