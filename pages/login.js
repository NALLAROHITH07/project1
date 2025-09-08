import { useState } from 'react';
import Router from 'next/router';

export default function Login(){
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [err,setErr]=useState('');

  async function submit(e){
    e.preventDefault(); setErr('');
    const res = await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body: JSON.stringify({email,password})});
    const data = await res.json();
    if(res.ok){
      const me = await fetch('/api/auth/me');
      if(me.ok){ const md = await me.json(); if(md.user && md.user.role === 'admin') Router.push('/admin'); else Router.push('/enter-report'); }
      else Router.push('/enter-report');
    } else setErr(data.error || 'Login failed');
  }

  return (
    <div className="container">
      <div className="max-w-md mx-auto card-glass rounded-lg p-6 shadow-md">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-primary-600 to-accent text-white font-bold flex items-center justify-center shadow-glow">CI</div>
          <div>
            <div className="text-xl font-bold">Catalyst Info Labs</div>
            <div className="text-sm text-gray-600">Accelerate Innovation with AI-Powered Product Development</div>
          </div>
        </div>

        <h1 className="text-2xl font-semibold mb-4">Login</h1>
        <form onSubmit={submit} className="space-y-3">
          <input value={email} onChange={e=>setEmail(e.target.value)} type="email" required placeholder="Email" className="input" />
          <input value={password} onChange={e=>setPassword(e.target.value)} type="password" required placeholder="Password" className="input" />
          <button className="btn btn-primary w-full">Login</button>
          {err && <p className="text-red-600 mt-2">{err}</p>}
          <p className="text-sm mt-2">Don't have an account? <a href="/signup" className="text-primary-700 underline">Sign up</a></p>
        </form>
      </div>
    </div>
  );
}
