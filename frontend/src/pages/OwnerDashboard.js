import React, { useEffect, useState } from 'react';
import API from '../api';

export default function OwnerDashboard(){
  const [data,setData] = useState([]);
  useEffect(()=>{ API.get('/owner/dashboard').then(r=>setData(r.data)).catch(()=>{}); },[]);
  return (
    <div>
      <h2>Owner Dashboard</h2>
      {data.map(item=> (
        <div key={item.store.id} style={{ border:'1px solid #ccc', padding:8, marginBottom:8 }}>
          <h4>{item.store.name} — Avg: {item.avgRating ?? '—'}</h4>
          <ul>
            {item.ratings.map((r,idx)=> <li key={idx}>{r.user?.name ?? 'Unknown'} — {r.score}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}
