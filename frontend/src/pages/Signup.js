import React, { useState } from 'react';
import API from '../api';

export default function Signup(){
  const [form,setForm] = useState({ name:'', email:'', address:'', password:'' });
  const [err,setErr] = useState(null);
  const [ok,setOk] = useState(null);

  async function submit(e){
    e.preventDefault();
    try{
      await API.post('/auth/signup', form);
      setOk('Signup successful — please login');
    }catch(err){ setErr(err.response?.data?.errors?.map(e=>e.msg).join(', ') || err.response?.data?.message || 'Signup failed'); }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth:600 }}>
      <h2>Sign up</h2>
      {err && <div style={{ color:'red' }}>{err}</div>}
      {ok && <div style={{ color:'green' }}>{ok}</div>}
      <div>
        <label>Name</label>
        <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
      </div>
      <div>
        <label>Email</label>
        <input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required />
      </div>
      <div>
        <label>Address</label>
        <textarea value={form.address} onChange={e=>setForm({...form,address:e.target.value})} />
      </div>
      <div>
        <label>Password</label>
        <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required />
      </div>
      <button type="submit">Sign up</button>
    </form>
  );
}
