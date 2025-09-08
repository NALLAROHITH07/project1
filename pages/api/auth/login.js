import { connectToDatabase } from '../../../utils/db';
import User from '../../../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookie from 'cookie';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-this';

export default async function handler(req,res){
  if(req.method !== 'POST') return res.status(405).end();
  const { email, password } = req.body;
  await connectToDatabase();
  try{
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if(!ok) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.setHeader('Set-Cookie', cookie.serialize('token', token, {
      httpOnly: true,
      path: '/',
      maxAge: 7*24*60*60,
      sameSite: 'lax'
    }));
    return res.status(200).json({ ok: true });
  }catch(err){ console.error(err); return res.status(500).json({ error: 'Server error' }); }
}
