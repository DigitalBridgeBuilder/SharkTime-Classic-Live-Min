'use client';
import { useEffect, useState } from 'react';

function SpotCard({s}){
  const badge = s.status==='good'?'good':s.status==='caution'?'caution':'bad';
  return (
    <div className="card">
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        <h3>{s.name}</h3>
        <div className={'badge ' + badge}>{s.status==='good'?'Safe':s.status==='caution'?'Caution':'Unsafe'}</div>
      </div>
      <div className="kv">
        <div>Tide window</div><div>{s.tideWindow||'—'}</div>
        <div>Swell</div><div>{s.swellFt} ft • {s.swellPeriod||9}s</div>
        <div>Wind</div><div>{s.windMph} mph {s.windDir||''}</div>
        <div>Lightning</div><div>{s.lightningMiles} miles</div>
      </div>
      <div className="why">{s.why||''}</div>
    </div>
  );
}

export default function Home(){
  const [view,setView]=useState('home');
  const [near,setNear]=useState([]);
  const [forecast,setForecast]=useState([]);
  const [notice,setNotice]=useState('');

  useEffect(()=>{ loadNear(); },[]);

  async function loadNear(){
    let url='/api/nearme';
    try{
      const pos = await new Promise((res,rej)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(res,rej,{timeout:6000}):rej('no'));
      url = `/api/nearme?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`;
    }catch(e){ setNotice('Location blocked. Using default coast.'); }
    const r= await fetch(url); const d = await r.json();
    setNear(d);
  }
  async function loadForecast(dt){
    const r= await fetch('/api/forecast?dt='+encodeURIComponent(dt||new Date().toISOString()));
    const d= await r.json(); setForecast(d);
  }

  return (<>
    <header className="app">
      <h1>SharkTime • Brian Kimball</h1>
      <div className="pill">Mode: {view==='home'?'Near Me • Now':'Near Me • Forecast'}</div>
    </header>

    <main className="container">
      <nav className="tabs">
        <button className={'tab '+(view==='home'?'active':'')} onClick={()=>{setView('home');loadNear();}}>Near Me</button>
        <button className={'tab '+(view==='forecast'?'active':'')} onClick={()=>{setView('forecast');loadForecast();}}>Forecast</button>
      </nav>

      {view==='home' && <section>
        {notice && <div className="notice">{notice}</div>}
        <div className="topbar">
          <div className="pillfilter">Green only</div>
          <button className="btn" onClick={loadNear}>Use My Location</button>
        </div>
        <div className="section-title">Top spot near you</div>
        <div className="list">{near.map((s,i)=>(<SpotCard key={i} s={s}/>))}</div>
      </section>}

      {view==='forecast' && <section>
        <div className="topbar">
          <input type="datetime-local" onChange={e=>loadForecast(e.target.value)} />
          <button className="btn" onClick={()=>loadForecast()}>Show</button>
        </div>
        <div className="section-title">Best spot for selected time</div>
        <div className="list">{forecast.map((s,i)=>(<SpotCard key={i} s={s}/>))}</div>
      </section>}
    </main>
  </>);
}
