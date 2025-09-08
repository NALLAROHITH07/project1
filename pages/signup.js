import { useState } from 'react';
import Router from 'next/router';

export default function Signup(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [confirm,setConfirm]=useState('');
  const [role,setRole]=useState('employee');
  const [err,setErr]=useState('');

  async function submit(e){
    e.preventDefault();
    setErr('');
    if(password !== confirm){ setErr('Passwords do not match'); return; }
    const res = await fetch('/api/auth/signup',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ email, password, role }) });
    const data = await res.json();
    if(res.ok) Router.push('/login'); else setErr(data.error || 'Signup failed');
  }

  return (
    <div className="container">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow p-6">

    <div className="flex items-center space-x-4 mb-6">
      <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 to-teal-400 flex items-center justify-center text-white font-bold">CI</div>
      <div>
        <div className="text-xl font-bold">Catalyst Info Labs</div>
        <div className="text-sm text-gray-500">Accelerate Innovation with AI-Powered Product Development</div>
      </div>
    </div>

        <h1 className="text-2xl mb-4">Signup</h1>
        <form onSubmit={submit} className="space-y-3">
          <input value={email} onChange={e=>setEmail(e.target.value)} type="email" required placeholder="Email" className="w-full p-2 border rounded" />
          <input value={password} onChange={e=>setPassword(e.target.value)} type="password" required placeholder="Password" className="w-full p-2 border rounded" />
          <input value={confirm} onChange={e=>setConfirm(e.target.value)} type="password" required placeholder="Confirm Password" className="w-full p-2 border rounded" />
          <select value={role} onChange={e=>setRole(e.target.value)} className="w-full p-2 border rounded">
            <option value="employee">employee</option>
            <option value="admin">admin</option>
          </select>
          <button className="w-full px-4 py-2 bg-blue-600 text-white rounded">Sign up</button>
          {err && <p className="text-red-600 mt-2">{err}</p>}
          <p className="text-sm mt-2">Already have an account? <a href="/login" className="text-blue-600">Login</a></p>
        </form>
      </div>
    </div>
  );
}
