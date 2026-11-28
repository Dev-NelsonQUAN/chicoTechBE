import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  title: string;
  location: string;
  category: string;
  status: string;
  details: string;
  specs: string[];
  images: string[];
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema(
  {
    title: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, required: true },
    status: { type: String, required: true },
    details: { type: String, required: true },
    specs: [{ type: String }],
    images: [{ type: String }],
  },
  { timestamps: true }
);

export const Project = mongoose.model<IProject>('Project', projectSchema);

// import { Schema, model } from 'mongoose';

// const ProjectSchema = new Schema({
//   title: { type: String, required: true },
//   location: { type: String, required: true },
//   category: { type: String, required: true },
//   status: { type: String, enum: ['Ongoing', 'Completed', 'Maintenance'], default: 'Ongoing' },
//   details: { type: String, required: true },
//   imageUrl: { type: String, required: true },
//   specs: [{ type: String }],
// }, { timestamps: true });

// export const Project = model('Project', ProjectSchema);