import mongoose from 'mongoose';

const pipelineStepSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0, index: true }
  },
  { timestamps: true }
);

export const PipelineStep = mongoose.model('PipelineStep', pipelineStepSchema);
