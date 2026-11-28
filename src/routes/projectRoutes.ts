import express from 'express';
import { Router } from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController';
import { protect } from '../middleware/authMiddleware';
import { upload } from '../config/cloudinary';

const router:Router = Router();

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', protect, upload.array('images', 10), createProject);
router.patch('/:id', protect, upload.array('images', 10), updateProject);
router.delete('/:id', protect, deleteProject);

export default router;