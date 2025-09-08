import React from 'react';
import Navbar from '../components/Navbar';
import { motion } from 'framer-motion';

export default function ViewReports({ user }) {
  const [preset,setPreset] = React.useState('');
  const [date,setDate] = React.useState('');
  const [reports,setReports] = React.useState([]);
  const [msg,setMsg] = React.useState('');

  async function fetchByPreset(p){
    setMsg('');
    const url = '/api/reports/query?preset='+p;
    const res2 = await fetch(url);
    const data = await res2.json();
    if(res2.ok) setReports(data.reports); else setMsg(data.error || 'Failed');
  }

  async function fetchByDate(){
    setMsg('');
    if(!date) return setMsg('Pick a date');
    const url = '/api/reports/query?date='+date;
    const res = await fetch(url);
    const data = await res.json();
    if(res.ok) setReports(data.reports); else setMsg(data.error || 'Failed');
  }

  async function exportXLS(){
    const url = '/api/reports/export' + (date ? '?date='+date : '');
    window.location = url;
  }

  return (
    <div>
      <Navbar user={user} />
      <div className="container">
        <h1 className="text-2xl font-semibold mb-4">View Reports</h1>
        <div className="mb-4">
          <label>Quick:</label>
          <select onChange={e=>{ setPreset(e.target.value); if(e.target.value) fetchByPreset(e.target.value); }} className="input ml-2 w-auto">
            <option value="">-- select --</option>
            <option value="yesterday">yesterday's report</option>
            <option value="1week">past 1 week</option>
            <option value="1month">past 1 month</option>
          </select>
        </div>

        <div className="mb-4">
          <label>Or pick date</label><br/>
          <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="input w-auto" />
          <button onClick={fetchByDate} className="ml-2 btn btn-primary">Load</button>
          <button onClick={exportXLS} className="ml-2 btn btn-outline">Export XLS</button>
        </div>

        <div>
          {msg && <p className="text-red-600">{msg}</p>}
          {reports.length === 0 && <p className="text-gray-600">No reports yet.</p>}
          {reports.map(rep => (
            <motion.div key={rep._id} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:0.25}} className="card-glass p-3 mb-3 rounded shadow">
              <strong>{rep.date} — {rep.day}</strong>
              <table className="table mt-2">
                <tbody>
                {rep.rows.map((r,i)=> (
                  <tr key={i}><td className="px-3 py-2">{r.startTime}</td><td className="px-3 py-2">{r.endTime}</td><td className="px-3 py-2">{r.note}</td></tr>
                ))}
                </tbody>
              </table>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export async function getServerSideProps({ req }) {
  const cookies = req.headers.cookie || '';
  try {
    const base = process.env.NEXT_PUBLIC_BASE_URL || `http://${req.headers.host}`;
    const res = await fetch(`${base}/api/auth/me`, {
      headers: { cookie: cookies }
    });
    if (res.status !== 200) {
      return { redirect: { destination: '/login', permanent: false } };
    }
    const data = await res.json();
    // prevent admin viewing via this route
    if(data.user.role === 'admin') return { redirect: { destination: '/admin', permanent: false } };
    return { props: { user: data.user } };
  } catch (err) {
    return { redirect: { destination: '/login', permanent: false } };
  }
}
