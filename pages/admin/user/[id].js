import React from 'react';
import Navbar from '../../../components/Navbar';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';

export default function UserReports({ user, targetUser }) {
  const router = useRouter();
  const { id } = router.query;
  const [reports, setReports] = React.useState([]);
  const [msg, setMsg] = React.useState('');
  const [date, setDate] = React.useState('');
  const [preset, setPreset] = React.useState('');

  React.useEffect(()=>{
    if(!id) return;
    // initial fetch: last 7 days
    fetchByPreset('1week');
  },[id]);

  async function fetchByPreset(p){
    setMsg('');
    setPreset(p);
    const url = '/api/reports/query?preset='+p + '&userId='+id;
    const res = await fetch(url);
    const data = await res.json();
    if(res.ok) setReports(data.reports); else setMsg(data.error || 'Failed');
  }

  async function fetchByDate(){
    setMsg('');
    if(!date) return setMsg('Pick a date');
    const url = '/api/reports/query?date='+date + '&userId='+id;
    const res = await fetch(url);
    const data = await res.json();
    if(res.ok) setReports(data.reports); else setMsg(data.error || 'Failed');
  }

  function exportXLS(){
    const url = '/api/reports/export' + (date ? '?date='+date + '&userId='+id : '?userId='+id);
    window.location = url;
  }

  return (
    <div>
      <Navbar user={user} />
      <div className="container">
        <button className="mb-4 px-3 py-1 bg-gray-200 rounded" onClick={()=>router.push('/admin')}>← Back to users</button>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Reports for {targetUser?.email || 'User'}</h1>
          <div>
            <button onClick={exportXLS} className="px-3 py-1 bg-indigo-600 text-white rounded">Export XLS</button>
          </div>
        </div>

        <div className="mb-4 flex items-center space-x-3">
          <label className="font-medium">Quick:</label>
          <select value={preset} onChange={e=>fetchByPreset(e.target.value)} className="p-2 border rounded">
            <option value="">-- select --</option>
            <option value="yesterday">yesterday</option>
            <option value="1week">past 1 week</option>
            <option value="1month">past 1 month</option>
          </select>

          <div className="ml-4">
            <label className="block">Or pick date</label>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="p-2 border rounded" />
            <button onClick={fetchByDate} className="ml-2 px-3 py-1 bg-blue-600 text-white rounded">Load</button>
          </div>
        </div>

        <div>
          {msg && <p className="text-red-600">{msg}</p>}
          {reports.length === 0 && <p>No reports yet.</p>}
          {reports.map(rep => (
            <motion.div key={rep._id} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:0.25}} className="border p-3 mb-3 bg-gradient-to-r from-white to-slate-50 rounded shadow">
              <div className="flex justify-between items-center">
                <strong className="text-lg">{rep.date} — {rep.day}</strong>
                <span className="text-sm text-gray-500">Entries: {rep.rows.length}</span>
              </div>
              <table className="table mt-2">
                <tbody>
                {rep.rows.map((r,i)=> (
                  <tr key={i} className={i%2===0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-3 py-2 w-28">{r.startTime}</td>
                    <td className="px-3 py-2 w-28">{r.endTime}</td>
                    <td className="px-3 py-2">{r.note}</td>
                  </tr>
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

export async function getServerSideProps({ req, params }) {
  const cookies = req.headers.cookie || '';
  try {
    const res = await fetch(process.env.NEXT_PUBLIC_BASE_URL ? `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/me` : `http://localhost:${process.env.PORT||3000}/api/auth/me`, {
      headers: { cookie: cookies }
    });
    if (res.status !== 200) {
      return { redirect: { destination: '/login', permanent: false } };
    }
    const data = await res.json();
    if(data.user.role !== 'admin') return { redirect: { destination: '/enter-report', permanent: false } };
    const id = params.id;
    const base = process.env.NEXT_PUBLIC_BASE_URL ? process.env.NEXT_PUBLIC_BASE_URL : `http://localhost:${process.env.PORT||3000}`;
    const ures = await fetch(`${base}/api/users`, { headers: { cookie: cookies } });
    const udata = await ures.json();
    const targetUser = udata.users.find(x=>x.id === id) || null;
    return { props: { user: data.user, targetUser } };
  } catch (err) {
    return { redirect: { destination: '/login', permanent: false } };
  }
}
