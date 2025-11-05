import Notification from '../models/Notification.js';

export async function listMy(req, res){
  const items = await Notification.find({ toUserId: req.user.id }).sort({ createdAt: -1 }).limit(50);
  res.json(items);
}

export async function unreadCount(req, res){
  const count = await Notification.countDocuments({ toUserId: req.user.id, read: false });
  res.json({ count });
}

export async function markRead(req, res){
  await Notification.updateMany({ toUserId: req.user.id, read: false }, { $set: { read: true } });
  res.json({ success: true });
}
