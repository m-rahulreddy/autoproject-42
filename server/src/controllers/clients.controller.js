import Client from '../models/Client.js';

export async function listClients(req, res) {
  const items = await Client.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
  res.json(items);
}

export async function getClient(req, res) {
  const item = await Client.findOne({ _id: req.params.id, createdBy: req.user.id });
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
}

export async function createClient(req, res) {
  const { name, email, company, phone, notes, industry } = req.body;
  if (!name || !email) return res.status(400).json({ message: 'name and email required' });
  const item = await Client.create({ name, email, company, phone, notes, industry, createdBy: req.user.id });
  res.status(201).json(item);
}

export async function updateClient(req, res) {
  const { name, email, company, phone, notes, industry } = req.body;
  const item = await Client.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.user.id },
    { $set: { name, email, company, phone, notes, industry } },
    { new: true }
  );
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
}

export async function deleteClient(req, res) {
  const result = await Client.deleteOne({ _id: req.params.id, createdBy: req.user.id });
  if (result.deletedCount === 0) return res.status(404).json({ message: 'Not found' });
  res.json({ success: true });
}
