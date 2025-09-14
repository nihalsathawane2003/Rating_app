import React, { useEffect, useState } from 'react';
import API from '../api';

export default function StoreList(){
  const [stores,setStores] = useState([]);
  const [q,setQ] = useState('');
  const [msg,setMsg] = useState(null);

  async function load(){
    const res = await API.get('/user/stores', { params: { name: q } });
    setStores(res.data);
  }
  useEffect(()=>{ load(); },[]);

  async function rate(storeId, score){
    try{
      const res = await API.post(`/user/stores/${storeId}/rate`, { score });
      setMsg(res.data.message);
      await load();
    }catch(err){ setMsg(err.response?.data?.message || 'Error'); }
  }

  return (
    <div>
      <h2>Stores</h2>
      <div>
        <input placeholder="Search by name" value={q} onChange={e=>setQ(e.target.value)} />
        <button onClick={load}>Search</button>
      </div>
      {msg && <div>{msg}</div>}
      <table border={1} cellPadding={8} style={{ marginTop:12 }}>
        <thead>
          <tr><th>Name</th><th>Address</th><th>Overall Rating</th><th>My Rating</th><th>Action</th></tr>
        </thead>
        <tbody>
          {stores.map(s=> (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.address}</td>
              <td>{s.overallRating ?? '—'}</td>
              <td>{s.myRating ?? '—'}</td>
              <td>
                {[1,2,3,4,5].map(n=> (
                  <button key={n} onClick={()=>rate(s.id,n)} style={{ marginRight:6 }}>{n}</button>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
