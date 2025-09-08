import jwt from 'jsonwebtoken';
import { connectToDatabase } from '../../../utils/db';
import User from '../../../models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-this';

export default async function handler(req,res){
  const token = req.cookies?.token || (req.headers?.cookie && req.headers.cookie.split('token=')?.[1]);
  if(!token) return res.status(401).json({ error: 'Not authenticated' });
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    await connectToDatabase();
    const user = await User.findById(payload.userId).select('-passwordHash');
    if(!user) return res.status(404).json({ error: 'User not found' });
    return res.status(200).json({ user: { id: user._id.toString(), email: user.email, role: user.role } });
  }catch(err){ console.error(err); return res.status(401).json({ error: 'Invalid token' }); }
}
