import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as auth from '../controllers/authController.js';
import * as developers from '../controllers/developerController.js';
import * as projects from '../controllers/projectController.js';
import * as requests from '../controllers/requestController.js';
import * as files from '../controllers/fileController.js';
import { getDashboard } from '../controllers/dashboardController.js';

// Express 5 forwards errors thrown in async handlers to the error handler automatically.
export const router = Router();

// Public
router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);

// Everything below requires a logged-in user
router.use(requireAuth);

router.get('/auth/me', auth.me);
router.get('/dashboard', getDashboard);

router.get('/developers', developers.listDevelopers);
router.put('/developers/me', developers.updateProfile);
router.get('/developers/:id', developers.getDeveloper);

router.get('/projects', projects.listProjects);
router.post('/projects', projects.createProject);
router.put('/projects/:id', projects.updateProject);
router.delete('/projects/:id', projects.deleteProject);
router.get('/projects/:id/matches', projects.getMatches);

router.get('/projects/:id/files', files.listFiles);
router.post('/projects/:id/files', files.createFile);
router.put('/projects/:id/files/:fileId', files.saveFile);
router.delete('/projects/:id/files/:fileId', files.deleteFile);

router.get('/requests', requests.listRequests);
router.post('/requests', requests.sendRequest);
router.patch('/requests/:id', requests.respondToRequest);
router.delete('/requests/:id', requests.cancelRequest);
