import React, { useState } from 'react';
import API from '../api';

export default function Login(){
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [err,setErr] = useState(null);

  async function submit(e){
    e.preventDefault();
    try{
      const res = await API.post('/auth/login',{ email,password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      // redirect based on role
      if(res.data.user.role === 'ADMIN') window.location.href = '/admin';
      else if(res.data.user.role === 'OWNER') window.location.href = '/owner';
      else window.location.href = '/';
    }catch(err){ setErr(err.response?.data?.message || 'Login failed'); }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth:420 }}>
      <h2>Login</h2>
      {err && <div style={{ color:'red' }}>{err}</div>}
      <div>
        <label>Email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} required />
      </div>
      <div>
        <label>Password</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
      </div>
      <button type="submit">Login</button>
    </form>
  );
}
