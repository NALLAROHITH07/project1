import React from 'react';
import Navbar from '../components/Navbar';
import { motion } from 'framer-motion';

export default function Admin({ user }) {
  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [query, setQuery] = React.useState('');

  React.useEffect(()=>{
    fetchUsers('');
  },[]);

  async function fetchUsers(q){
    setLoading(true);
    const url = '/api/users' + (q ? '?search='+encodeURIComponent(q) : '');
    const res = await fetch(url);
    if(res.ok){
      const data = await res.json();
      setUsers(data.users);
    } else {
      setUsers([]);
    }
    setLoading(false);
  }

  function onSearch(e){
    const q = e.target.value;
    setQuery(q);
    fetchUsers(q);
  }

  return (
    <div>
      <Navbar user={user} />
      <div className="container">
        <h1 className="text-3xl font-bold mb-4">Users</h1>

        <div className="mb-6 flex items-center space-x-3">
          <input value={query} onChange={onSearch} placeholder="Search by email..." className="input w-full max-w-md" />
          <button onClick={()=>fetchUsers(query)} className="btn btn-primary">Search</button>
        </div>

        {loading && <p>Loading...</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {users.map(u => (
            <motion.div key={u.id}
              whileHover={{ scale: 1.03, y: -6 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="card-glass rounded-lg p-4 cursor-pointer card-glow"
              onClick={() => window.open(`/admin/user/${u.id}`, '_blank')}
            >
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-pink-500 via-red-500 to-yellow-400 flex items-center justify-center text-white text-xl font-bold shadow-glow">
                  {u.initials}
                </div>
                <div>
                  <div className="font-semibold truncate">{u.email}</div>
                  <div className="text-sm text-gray-500">Role: {u.role}</div>
                  <div className="text-sm text-gray-400">Joined: {new Date(u.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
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
    if(data.user.role !== 'admin') return { redirect: { destination: '/enter-report', permanent: false } };
    return { props: { user: data.user } };
  } catch (err) {
    return { redirect: { destination: '/login', permanent: false } };
  }
}
