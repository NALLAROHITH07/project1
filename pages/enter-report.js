import React from 'react';
import Router from 'next/router';
import Navbar from '../components/Navbar';

function formatDate(d){ return d.toISOString().slice(0,10); }
function dayName(d){ return d.toLocaleDateString(undefined,{ weekday: 'long' }); }

export default function EnterReport({ user }) {
  const today = new Date();
  const [date,setDate] = React.useState(formatDate(today));
  const [day,setDay] = React.useState(dayName(today));
  const [rows,setRows] = React.useState(() => Array.from({length:9}).map(()=>({ startTime:'13:00', endTime:'14:00', note:'' })) );
  const [msg,setMsg] = React.useState('');

  function setRow(i, field, val){ const copy=[...rows]; copy[i] = {...copy[i], [field]: val}; setRows(copy); }

  async function submit(e){
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/reports/create',{
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ date, day, rows })
    });
    const data = await res.json();
    if(res.ok) setMsg('Saved successfully'); else setMsg(data.error || 'Save failed');
  }

  function reset(){
    setRows(Array.from({length:9}).map(()=>({ startTime:'13:00', endTime:'14:00', note:'' })) );
  }

  return (
    <div>
      <Navbar user={user} />
      <div className="container">
        <h1 className="text-2xl font-semibold mb-4">Enter Reports</h1>
        <form onSubmit={submit} className="card-glass rounded-lg p-4">
          <label className="block">Date</label>
          <input type="date" value={date} onChange={e=>{ setDate(e.target.value); setDay(dayName(new Date(e.target.value))); }} className="input mb-2" required />
          <label className="block">Day</label>
          <input value={day} readOnly className="input mb-4" />
          <table className="table mb-4"><thead><tr><th>Start</th><th>End</th><th className="wide">Work report</th></tr></thead><tbody>
            {rows.map((r,i)=>(
              <tr key={i}>
                <td className="small"><input type="time" value={r.startTime} onChange={e=>setRow(i,'startTime',e.target.value)} className="input" /></td>
                <td className="small"><input type="time" value={r.endTime} onChange={e=>setRow(i,'endTime',e.target.value)} className="input" /></td>
                <td className="wide"><textarea value={r.note} onChange={e=>setRow(i,'note',e.target.value)} rows={2} className="input" /></td>
              </tr>
            ))}
          </tbody></table>
          <div className="flex items-center space-x-2">
            <button type="submit" className="btn btn-primary">Submit</button>
            <button type="button" onClick={reset} className="btn btn-secondary">Reset</button>
            <button type="button" onClick={()=>Router.push('/view-reports')} className="btn btn-outline">View Reports</button>
            {msg && <span className="ml-4">{msg}</span>}
          </div>
        </form>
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
    // prevent admin from entering reports
    if(data.user.role === 'admin') return { redirect: { destination: '/admin', permanent: false } };
    return { props: { user: data.user } };
  } catch (err) {
    return { redirect: { destination: '/login', permanent: false } };
  }
}
