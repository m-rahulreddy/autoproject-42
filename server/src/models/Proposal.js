import mongoose from 'mongoose';

const LineItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const ProposalSchema = new mongoose.Schema(
  {
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    approverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Template' },
    title: { type: String, required: true },
    content: { type: String, required: true },
    lineItems: { type: [LineItemSchema], default: [] },
    price: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['draft', 'submitted', 'approved', 'rejected'], default: 'draft' },
    submittedAt: { type: Date },
    feedback: { type: String },
    signedAt: { type: Date },
    signatureId: { type: mongoose.Schema.Types.ObjectId, ref: 'Signature' },
  },
  { timestamps: true }
);

export default mongoose.model('Proposal', ProposalSchema);
