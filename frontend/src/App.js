import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export default function App(){
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  function logout(){ localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/login'; }
  return (
    <div style={{ padding: 20 }}>
      <header style={{ display:'flex', gap:12, marginBottom:20 }}>
        <Link to="/">Stores</Link>
        {!user && <Link to="/login">Login</Link>}
        {!user && <Link to="/signup">Sign up</Link>}
        {user && user.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
        {user && user.role === 'OWNER' && <Link to="/owner">Owner</Link>}
        {user && <button onClick={logout}>Logout</button>}
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
