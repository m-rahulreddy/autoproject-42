import mongoose from 'mongoose';

const SignatureSchema = new mongoose.Schema(
  {
    proposalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Proposal', required: true },
    approverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dataURL: { type: String, required: true },
    signedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Signature', SignatureSchema);
