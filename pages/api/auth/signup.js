import { connectToDatabase } from '../../../utils/db';
import User from '../../../models/User';
import bcrypt from 'bcryptjs';

export default async function handler(req,res){
  if(req.method !== 'POST') return res.status(405).end();
  await connectToDatabase();
  const { email, password, role } = req.body;
  if(!email || !password || !role) return res.status(400).json({ error: 'Missing fields' });
  try{
    const existing = await User.findOne({ email });
    if(existing) return res.status(400).json({ error: 'Email already in use' });
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const user = new User({ email, passwordHash, role });
    await user.save();
    return res.status(201).json({ ok: true });
  } catch(err){
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
