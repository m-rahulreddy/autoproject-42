import Proposal from '../models/Proposal.js';
import Signature from '../models/Signature.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

// Creator: list own proposals
export async function listProposals(req, res) {
  const q = { creatorId: req.user.id };
  const items = await Proposal.find(q).sort({ createdAt: -1 }).populate('clientId templateId approverId', 'name title username role');
  res.json(items);
}

export async function getProposal(req, res) {
  const item = await Proposal.findOne({ _id: req.params.id, creatorId: req.user.id })
    .populate('clientId templateId approverId', 'name title username role');
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
}

export async function createProposal(req, res) {
  const { clientId, templateId, title, content, lineItems = [], price } = req.body;
  if (!clientId || !title || !content || price == null) return res.status(400).json({ message: 'clientId, title, content, price required' });
  const item = await Proposal.create({ creatorId: req.user.id, clientId, templateId, title, content, lineItems, price, status: 'draft' });
  res.status(201).json(item);
}

export async function updateProposal(req, res) {
  const { title, content, lineItems, price } = req.body;
  const item = await Proposal.findOne({ _id: req.params.id, creatorId: req.user.id });
  if (!item) return res.status(404).json({ message: 'Not found' });
  if (item.status !== 'draft') return res.status(400).json({ message: 'Only drafts can be edited' });
  item.title = title ?? item.title;
  item.content = content ?? item.content;
  if (lineItems) item.lineItems = lineItems;
  if (price != null) item.price = price;
  await item.save();
  res.json(item);
}

export async function deleteProposal(req, res) {
  const item = await Proposal.findOne({ _id: req.params.id, creatorId: req.user.id });
  if (!item) return res.status(404).json({ message: 'Not found' });
  if (item.status !== 'draft') return res.status(400).json({ message: 'Only drafts can be deleted' });
  await item.deleteOne();
  res.json({ success: true });
}

export async function submitProposal(req, res) {
  const item = await Proposal.findOne({ _id: req.params.id, creatorId: req.user.id });
  if (!item) return res.status(404).json({ message: 'Not found' });
  if (item.status !== 'draft') return res.status(400).json({ message: 'Only drafts can be submitted' });
  item.status = 'submitted';
  item.submittedAt = new Date();
  await item.save();

  // Notify all approvers about new submission
  const approvers = await User.find({ role: 'approver' }).select('_id');
  const notes = approvers.map(a => ({
    toUserId: a._id,
    message: `New proposal submitted: ${item.title}`,
    meta: { proposalId: item._id, creatorId: req.user.id, submittedAt: item.submittedAt }
  }));
  if (notes.length) await Notification.insertMany(notes);
  res.json(item);
}

// Approver: queue, approve, reject
export async function approvalQueue(req, res) {
  const items = await Proposal.find({ status: 'submitted' }).sort({ updatedAt: 1 }).populate('clientId creatorId', 'name username');
  res.json(items);
}

export async function approverView(req, res) {
  const item = await Proposal.findOne({ _id: req.params.id })
    .populate('clientId creatorId templateId approverId', 'name username title role email');
  if (!item) return res.status(404).json({ message: 'Not found' });
  // Approver may view submitted items or items they approved/rejected
  if (!(item.status === 'submitted' || String(item.approverId) === String(req.user.id))) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  res.json(item);
}
export async function approveProposal(req, res) {
  const { dataURL, feedback } = req.body;
  const item = await Proposal.findOne({ _id: req.params.id, status: 'submitted' });
  if (!item) return res.status(404).json({ message: 'Not found or not in submitted state' });

  const signature = await Signature.create({ proposalId: item._id, approverId: req.user.id, dataURL });
  item.status = 'approved';
  item.approverId = req.user.id;
  item.feedback = feedback;
  item.signatureId = signature._id;
  item.signedAt = new Date();
  await item.save();
  // Notify creator about approval
  await Notification.create({
    toUserId: item.creatorId,
    message: `Proposal approved: ${item.title}`,
    meta: { proposalId: item._id, approverId: req.user.id, signedAt: item.signedAt, feedback }
  });
  res.json({ proposal: item, signatureId: signature._id });
}

export async function rejectProposal(req, res) {
  const { feedback } = req.body;
  const item = await Proposal.findOne({ _id: req.params.id, status: 'submitted' });
  if (!item) return res.status(404).json({ message: 'Not found or not in submitted state' });
  item.status = 'rejected';
  item.approverId = req.user.id;
  item.feedback = feedback;
  await item.save();
  // Notify creator about rejection
  await Notification.create({
    toUserId: item.creatorId,
    message: `Proposal rejected: ${item.title}`,
    meta: { proposalId: item._id, approverId: req.user.id, feedback }
  });
  res.json(item);
}
