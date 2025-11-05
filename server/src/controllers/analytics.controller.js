import Proposal from '../models/Proposal.js';

export async function summary(req, res) {
  try {
    const match = {};
    if (req.user.role === 'creator') {
      match.creatorId = req.user.id;
    }
    // For approver, show overall; could scope to approverId if desired.

    const pipeline = [
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ];

    const byStatus = await Proposal.aggregate(pipeline);
    const counts = { draft: 0, submitted: 0, approved: 0, rejected: 0 };
    for (const row of byStatus) counts[row._id] = row.count;
    const total = counts.draft + counts.submitted + counts.approved + counts.rejected;

    res.json({ counts, total });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Failed to load analytics' });
  }
}
