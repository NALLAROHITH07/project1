import { connectToDatabase } from '../../../utils/db';
import Report from '../../../models/Report';
import jwt from 'jsonwebtoken';
import XLSX from 'xlsx';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-this';

export default async function handler(req,res){
  if(req.method !== 'GET') return res.status(405).end();
  const token = req.cookies?.token;
  if(!token) return res.status(401).json({ error: 'Not authenticated' });
  await connectToDatabase();
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    const { date, userId } = req.query;
    const queryUser = (userId && payload.role === 'admin') ? userId : payload.userId;
    const reports = await Report.find({ userId: queryUser, ...(date ? { date } : {}) }).sort({ date:-1 });
    const rows = [];
    reports.forEach(r=>{
      r.rows.forEach(hr=>{
        rows.push({ date: r.date, day: r.day, start: hr.startTime, end: hr.endTime, note: hr.note });
      });
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'reports');
    const buf = XLSX.write(wb, { type:'buffer', bookType:'xlsx' });
    res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reports.xlsx"');
    return res.send(buf);
  }catch(err){ console.error(err); return res.status(500).json({ error: 'Server error' }); }
}
