import mongoose from 'mongoose';

const DefaultLineItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const TemplateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    category: { type: String, trim: true },
    tags: { type: [String], default: [] },
    industry: { type: String, trim: true },
    defaultLineItems: { type: [DefaultLineItemSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Template', TemplateSchema);
