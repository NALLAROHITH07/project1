import { connectToDatabase } from '../../../utils/db';
import User from '../../../models/User';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-this';

export default async function handler(req,res){
  if(req.method !== 'GET') return res.status(405).end();
  const token = req.cookies?.token;
  if(!token) return res.status(401).json({ error: 'Not authenticated' });
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    if(payload.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    await connectToDatabase();
    const { search } = req.query;
    const q = search ? { email: { $regex: search, $options: 'i' } } : {};
    const users = await User.find(q).select('-passwordHash').lean();
    const mapped = users.map(u => {
      const name = u.email.split('@')[0];
      return { id: u._id.toString(), email: u.email, role: u.role, createdAt: u.createdAt, initials: name.slice(0,2).toUpperCase() };
    });
    return res.status(200).json({ users: mapped });
  }catch(err){ console.error(err); return res.status(500).json({ error: 'Server error' }); }
}
