import { connectToDatabase } from '../../../utils/db';
import Report from '../../../models/Report';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-this';

export default async function handler(req,res){
  if(req.method !== 'GET') return res.status(405).end();
  const token = req.cookies?.token;
  if(!token) return res.status(401).json({ error: 'Not authenticated' });

  await connectToDatabase();
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    const { preset, date } = req.query;

    const queryUserId = req.query.userId;
    let userIdToQuery = payload.userId;
    if(queryUserId && payload.role === 'admin') userIdToQuery = queryUserId;

    if(preset){
      const now = new Date();
      if(preset === 'yesterday'){
        const start = new Date(now); start.setDate(start.getDate() - 1);
        const y = start.toISOString().slice(0,10);
        const rep = await Report.find({ userId: userIdToQuery, date: y });
        return res.status(200).json({ reports: rep });
      }
      if(preset === '1week'){
        const start = new Date(now); start.setDate(start.getDate() - 7);
        const startStr = start.toISOString().slice(0,10);
        const endStr = now.toISOString().slice(0,10);
        const rep = await Report.find({ userId: userIdToQuery, date: { $gte: startStr, $lte: endStr } }).sort({ date: -1 });
        return res.status(200).json({ reports: rep });
      }
      if(preset === '1month'){
        const start = new Date(now); start.setMonth(start.getMonth() - 1);
        const startStr = start.toISOString().slice(0,10);
        const endStr = now.toISOString().slice(0,10);
        const rep = await Report.find({ userId: userIdToQuery, date: { $gte: startStr, $lte: endStr } }).sort({ date: -1 });
        return res.status(200).json({ reports: rep });
      }
    }

    if(date){
      const rep = await Report.find({ userId: userIdToQuery, date }).sort({ date:-1 });
      return res.status(200).json({ reports: rep });
    }

    const rep = await Report.find({ userId: userIdToQuery }).sort({ date:-1 }).limit(10);
    return res.status(200).json({ reports: rep });
  }catch(err){ console.error(err); return res.status(500).json({ error: 'Server error' }); }
}
