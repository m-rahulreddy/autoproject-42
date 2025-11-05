import Proposal from '../models/Proposal.js';
import Client from '../models/Client.js';
import User from '../models/User.js';

export async function search(req, res){
  const q = (req.query.q || '').toString().trim();
  if(!q) return res.json({ proposals: [], clients: [], users: [] });
  const like = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  const role = req.user.role;
  const promises = [];
  if(role === 'creator'){
    promises.push(
      Proposal.find({ creatorId: req.user.id, $or: [{ title: like }, { status: like }] })
        .select('_id title status price submittedAt')
        .limit(10)
        .lean()
    );
    promises.push(
      Client.find({ createdBy: req.user.id, $or: [{ name: like }, { email: like }, { company: like }] })
        .select('_id name email company')
        .limit(10)
        .lean()
    );
    promises.push(Promise.resolve([]));
    const [proposals, clients] = await Promise.all(promises);
    return res.json({ proposals, clients, users: [] });
  } else if(role === 'approver'){
    promises.push(
      Proposal.find({ $or: [{ title: like }, { status: like }], status: 'submitted' })
        .select('_id title status price submittedAt creatorId')
        .populate('creatorId', 'username')
        .limit(10)
        .lean()
    );
    promises.push(Promise.resolve([]));
    promises.push(
      User.find({ role: 'creator', $or: [{ username: like }, { email: like }] })
        .select('_id username email')
        .limit(10)
        .lean()
    );
    const [proposals, _clients, users] = await Promise.all(promises);
    return res.json({ proposals, clients: [], users });
  }
  return res.json({ proposals: [], clients: [], users: [] });
}
