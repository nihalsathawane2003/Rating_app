import React, { useEffect, useState } from 'react';
import API from '../api';

export default function AdminDashboard(){
  const [counts,setCounts] = useState(null);
  const [stores,setStores] = useState([]);
  const [users,setUsers] = useState([]);

  async function load(){
    const d = await API.get('/admin/dashboard');
    setCounts(d.data);
    const s = await API.get('/admin/stores');
    setStores(s.data);
    const u = await API.get('/admin/users');
    setUsers(u.data);
  }
  useEffect(()=>{ load(); },[]);

  return (
    <div>
      <h2>Admin Dashboard</h2>
      {counts && <div>Total Users: {counts.totalUsers} | Total Stores: {counts.totalStores} | Total Ratings: {counts.totalRatings}</div>}
      <h3>Stores</h3>
      <table border={1} cellPadding={6}>
        <thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Rating</th></tr></thead>
        <tbody>
          {stores.map(s=> (<tr key={s.id}><td>{s.name}</td><td>{s.email}</td><td>{s.address}</td><td>{s.rating ?? '—'}</td></tr>))}
        </tbody>
      </table>

      <h3>Users</h3>
      <table border={1} cellPadding={6}>
        <thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Role</th></tr></thead>
        <tbody>
          {users.map(u=> (<tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.address}</td><td>{u.role}</td></tr>))}
        </tbody>
      </table>
    </div>
  );
}
