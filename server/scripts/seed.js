import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import User from '../src/models/User.js';
import Client from '../src/models/Client.js';
import Template from '../src/models/Template.js';
import Proposal from '../src/models/Proposal.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mean-proposals';

async function upsertUser({ username, email, role, password }) {
  let user = await User.findOne({ email });
  if (!user) {
    const passwordHash = await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS) || 10);
    user = await User.create({ username, email, role, passwordHash });
  }
  return user;
}

async function run() {
  await mongoose.connect(uri);
  console.log('Seeding database:', uri);

  const creator = await upsertUser({ username: 'Creator Demo', email: 'creator@example.com', role: 'creator', password: 'pass1234' });
  const approver = await upsertUser({ username: 'Approver Demo', email: 'approver@example.com', role: 'approver', password: 'pass1234' });

  const acme = await Client.findOneAndUpdate(
    { email: 'ceo@acme.com', createdBy: creator._id },
    { $set: { name: 'ACME Corp', email: 'ceo@acme.com', company: 'ACME', phone: '+1-555-1000', industry: 'SaaS', notes: 'VIP client', createdBy: creator._id } },
    { upsert: true, new: true }
  );
  const health = await Client.findOneAndUpdate(
    { email: 'cto@healthplus.com', createdBy: creator._id },
    { $set: { name: 'HealthPlus', email: 'cto@healthplus.com', company: 'HealthPlus', phone: '+1-555-2000', industry: 'Healthcare', notes: 'Pilot project', createdBy: creator._id } },
    { upsert: true, new: true }
  );

  const webTemplate = await Template.findOneAndUpdate(
    { title: 'Enterprise Website Proposal', createdBy: creator._id },
    { $set: {
      content: 'Dear {{client.name}},\n\nWe propose to build an enterprise-grade website for {{client.company}}.\nDate: {{today}}\n\nScope:\n- Design & Development\n- QA & Deployment',
      category: 'Enterprise',
      tags: ['web','enterprise'],
      industry: 'SaaS',
      defaultLineItems: [
        { description: 'Design & UX', amount: 3000 },
        { description: 'Frontend Development', amount: 5000 },
        { description: 'Backend Services', amount: 6000 }
      ],
      createdBy: creator._id
    } },
    { upsert: true, new: true }
  );

  const appTemplate = await Template.findOneAndUpdate(
    { title: 'Mobile App Proposal', createdBy: creator._id },
    { $set: {
      content: 'Hello {{client.name}},\n\nWe propose to develop a cross-platform mobile app for {{client.company}} (Industry: {{client.industry}}).\nDate: {{today}}',
      category: 'SMB',
      tags: ['mobile','app'],
      industry: 'Healthcare',
      defaultLineItems: [
        { description: 'App Design', amount: 2500 },
        { description: 'App Development', amount: 8000 }
      ],
      createdBy: creator._id
    } },
    { upsert: true, new: true }
  );

  // Create or update a draft proposal for ACME using webTemplate defaults
  const defaultLineItems = (webTemplate.defaultLineItems || []).map(li => ({ description: li.description, amount: li.amount }));
  const price = defaultLineItems.reduce((a, b) => a + (Number(b.amount) || 0), 0);
  const draft = await Proposal.findOneAndUpdate(
    { creatorId: creator._id, title: 'ACME Enterprise Website' },
    { $set: {
      creatorId: creator._id,
      clientId: acme._id,
      templateId: webTemplate._id,
      title: 'ACME Enterprise Website',
      content: webTemplate.content.replace(/\{\{client.name\}\}/g, acme.name).replace(/\{\{client.company\}\}/g, acme.company).replace(/\{\{client.industry\}\}/g, acme.industry||'').replace(/\{\{today\}\}/g, new Date().toLocaleDateString()),
      lineItems: defaultLineItems,
      price,
      status: 'draft'
    } },
    { upsert: true, new: true }
  );

  // Also create one submitted proposal for HealthPlus so approver has an item
  const hpItems = (appTemplate.defaultLineItems || []).map(li => ({ description: li.description, amount: li.amount }));
  const hpPrice = hpItems.reduce((a, b) => a + (Number(b.amount) || 0), 0);
  await Proposal.findOneAndUpdate(
    { creatorId: creator._id, title: 'HealthPlus Mobile App' },
    { $set: {
      creatorId: creator._id,
      clientId: health._id,
      templateId: appTemplate._id,
      title: 'HealthPlus Mobile App',
      content: appTemplate.content.replace(/\{\{client.name\}\}/g, health.name).replace(/\{\{client.company\}\}/g, health.company).replace(/\{\{client.industry\}\}/g, health.industry||'').replace(/\{\{today\}\}/g, new Date().toLocaleDateString()),
      lineItems: hpItems,
      price: hpPrice,
      status: 'submitted',
      submittedAt: new Date()
    } },
    { upsert: true, new: true }
  );

  console.log('Seed complete.\nUsers:\n - creator@example.com / pass1234\n - approver@example.com / pass1234');
  await mongoose.disconnect();
}

run().catch(async (e) => { console.error(e); await mongoose.disconnect(); process.exit(1); });
