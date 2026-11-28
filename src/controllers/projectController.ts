import { Request, Response } from 'express';
import { Project } from '../models/Projects';

export const getProjects = async (req: Request, res: Response) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: 'Server Error' });
  }
};

export const getProjectById = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: 'Server Error' });
  }
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const { title, location, category, status, details, specs } = req.body;

    const files = req.files as Express.Multer.File[];
    const images = files?.map((file) => file.path) || [];

    if (images.length === 0) {
      return res.status(400).json({ error: 'At least one image is required' });
    }

    const project = await Project.create({
      title,
      location,
      category,
      status,
      details,
      images,
      specs: typeof specs === 'string' ? specs.split(',').map((s: string) => s.trim()) : specs,
    });

    res.status(201).json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server Error' });
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const { title, location, category, status, details, specs, existingImages } = req.body || {};

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const files = req.files as Express.Multer.File[];
    const newImages = files?.map((file) => file.path) || [];

    let updatedImages: string[] = project.images;
    if (existingImages) {
      if (typeof existingImages === 'string') {
        try {
          const parsed = JSON.parse(existingImages);
          updatedImages = Array.isArray(parsed) ? parsed : [parsed];
        } catch {
          updatedImages = existingImages.split(',').map((img) => img.trim()).filter(Boolean);
        }
      } else if (Array.isArray(existingImages)) {
        updatedImages = existingImages;
      }
    }

    if (newImages.length > 0) {
      updatedImages = [...updatedImages, ...newImages];
    }

    const parsedSpecs = specs
      ? typeof specs === 'string'
        ? specs.split(',').map((s: string) => s.trim()).filter(Boolean)
        : specs
      : project.specs;

    project.title = title ?? project.title;
    project.location = location ?? project.location;
    project.category = category ?? project.category;
    project.status = status ?? project.status;
    project.details = details ?? project.details;
    project.images = updatedImages;
    project.specs = parsedSpecs;

    const updatedProject = await project.save();
    res.json(updatedProject);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server Error during project update' });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json({ message: 'Project removed' });
  } catch (err) {
    res.status(500).json({ error: 'Server Error' });
  }
};