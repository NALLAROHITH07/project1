import { connectToDatabase } from '../../../utils/db';
import Report from '../../../models/Report';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-this';

export default async function handler(req,res){
  if(req.method !== 'POST') return res.status(405).end();
  const token = req.cookies?.token;
  if(!token) return res.status(401).json({ error: 'Not authenticated' });
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    await connectToDatabase();
    const { date, day, rows } = req.body;
    if(!date || !rows) return res.status(400).json({ error: 'Missing data' });
    const doc = await Report.findOneAndUpdate(
      { userId: payload.userId, date },
      { userId: payload.userId, date, day, rows },
      { upsert: true, new: true }
    );
    return res.status(200).json({ ok:true, report: doc });
  }catch(err){ console.error(err); return res.status(500).json({ error: 'Server error' }); }
}
