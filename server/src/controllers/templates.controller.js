import Template from '../models/Template.js';

export async function listTemplates(req, res) {
  const items = await Template.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
  res.json(items);
}

export async function getTemplate(req, res) {
  const item = await Template.findOne({ _id: req.params.id, createdBy: req.user.id });
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
}

export async function createTemplate(req, res) {
  const { title, content, category, tags, industry, defaultLineItems } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'title and content required' });
  const item = await Template.create({ title, content, category, tags, industry, defaultLineItems, createdBy: req.user.id });
  res.status(201).json(item);
}

export async function updateTemplate(req, res) {
  const { title, content, category, tags, industry, defaultLineItems } = req.body;
  const item = await Template.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.user.id },
    { $set: { title, content, category, tags, industry, defaultLineItems } },
    { new: true }
  );
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
}

export async function deleteTemplate(req, res) {
  const result = await Template.deleteOne({ _id: req.params.id, createdBy: req.user.id });
  if (result.deletedCount === 0) return res.status(404).json({ message: 'Not found' });
  res.json({ success: true });
}
