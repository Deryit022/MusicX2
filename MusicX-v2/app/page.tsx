'use client';
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Play, Pause, Heart, Radio, Music2, ListMusic, ExternalLink, SkipBack, SkipForward, Shuffle, Repeat } from "lucide-react";

type Track = { id:string; title:string; artist:string; provider:string; image?:string; audio?:string; link?:string; duration?:number; playable:boolean };
const key = "musicx-v2-state";
export default function Home(){
 const [query,setQuery]=useState(""); const [items,setItems]=useState<Track[]>([]); const [loading,setLoading]=useState(false);
 const [current,setCurrent]=useState<Track|null>(null); const [playing,setPlaying]=useState(false);
 const [favorites,setFavorites]=useState<Track[]>([]); const [history,setHistory]=useState<Track[]>([]);
 const [tab,setTab]=useState<"discover"|"favorites"|"radio">("discover"); const [error,setError]=useState("");
 const audio=useRef<HTMLAudioElement>(null);
 useEffect(()=>{try{const s=JSON.parse(localStorage.getItem(key)||"{}");setFavorites(s.favorites||[]);setHistory(s.history||[])}catch{}},[]);
 useEffect(()=>{localStorage.setItem(key,JSON.stringify({favorites,history:history.slice(0,40)}))},[favorites,history]);
 async function search(e?:React.FormEvent){e?.preventDefault(); if(!query.trim())return;setLoading(true);setError("");setTab("discover");
  try{const r=await fetch("/api/search?q="+encodeURIComponent(query));const d=await r.json();setItems(d.results||[]);if(!d.results?.length)setError("Belum ada hasil. Coba kata kunci lain.");}
  catch{setError("Pencarian gagal. Cek koneksi lalu coba lagi.");}finally{setLoading(false)}
 }
 function play(t:Track){if(!t.playable||!t.audio){if(t.link)window.open(t.link,"_blank","noopener,noreferrer");return;}setCurrent(t);setPlaying(true);setHistory(h=>[t,...h.filter(x=>x.id!==t.id)].slice(0,40));}
 useEffect(()=>{if(audio.current){if(playing)audio.current.play().catch(()=>setPlaying(false));else audio.current.pause()}},[playing,current]);
 function toggleFav(t:Track){setFavorites(f=>f.some(x=>x.id===t.id)?f.filter(x=>x.id!==t.id):[t,...f])}
 const shown=tab==="favorites"?favorites:tab==="radio"?items.filter(x=>x.provider==="Radio Browser"):items;
 const isFav=(t:Track)=>favorites.some(x=>x.id===t.id);
 return <main>
  <header><div className="brand"><span className="brandIcon"><Music2 size={21}/></span><span>music<span className="accent">x</span></span><small>DISCOVER YOUR SOUND</small></div><div className="topNote">No account · Your library stays on this device</div></header>
  <section className="hero"><div className="eyebrow">A LITTLE MORE MUSIC, A LITTLE LESS NOISE</div><h1>Find your next<br/><em>favorite sound.</em></h1><p>Search across independent music, archives, and radio in one place.</p>
   <form onSubmit={search} className="search"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search songs, artists, or moods…"/><button disabled={loading}>{loading?"Searching…":"Search"}</button></form>
   <div className="providers"><span>AUDIUS</span><span>INTERNET ARCHIVE</span><span>ITUNES</span><span>RADIO BROWSER</span></div>
  </section>
  <nav><button className={tab==="discover"?"active":""} onClick={()=>setTab("discover")}><Music2 size={16}/> Discover</button><button className={tab==="favorites"?"active":""} onClick={()=>setTab("favorites")}><Heart size={16}/> Favorites <b>{favorites.length}</b></button><button className={tab==="radio"?"active":""} onClick={()=>{setTab("radio");if(!items.some(x=>x.provider==="Radio Browser"))searchRadio()}}><Radio size={16}/> Radio</button></nav>
  <section className="results"><div className="sectionHead"><div><div className="eyebrow">YOUR LISTENING SPACE</div><h2>{tab==="favorites"?"Saved favorites":tab==="radio"?"Live radio":"Explore music"}</h2></div><span className="count">{shown.length} RESULTS</span></div>
   {error&&<p className="notice">{error}</p>}
   {!shown.length&&!loading&&<div className="empty"><ListMusic size={30}/><b>{tab==="favorites"?"Nothing saved yet":"Your next discovery starts here"}</b><span>{tab==="favorites"?"Tap the heart on a track to save it.":"Search a title or artist to bring in results."}</span></div>}
   <div className="list">{shown.map((t,i)=><article className="track" key={t.id}><div className="cover">{t.image?<img src={t.image} alt=""/>:<Music2 size={22}/>}<button className="coverPlay" onClick={()=>play(t)} aria-label="Play"><Play size={15} fill="currentColor"/></button></div><div className="trackText"><b>{t.title}</b><span>{t.artist}</span><small>{t.provider} · {t.playable?"Playable here":"Open provider"}</small></div><button className={"heart "+(isFav(t)?"liked":"")} onClick={()=>toggleFav(t)} aria-label="Favorite"><Heart size={18} fill={isFav(t)?"currentColor":"none"}/></button>{!t.playable&&t.link&&<a className="external" href={t.link} target="_blank" rel="noreferrer" title="Open provider"><ExternalLink size={17}/></a>}<button className="playSmall" onClick={()=>play(t)}><Play size={15}/></button></article>)}</div>
  </section>
  <footer><span>MusicX v2.0</span><span>Sources are provided by independent services. Availability and rights depend on each provider.</span></footer>
  <div className="player"><div className="now">{current?.image?<img src={current.image} alt=""/>:<div className="miniCover"><Music2 size={18}/></div>}<div><b>{current?.title||"Choose something to play"}</b><span>{current?.artist||"Your listening session starts here"}</span></div></div><div className="controls"><button disabled={!current} onClick={()=>setPlaying(false)}><SkipBack size={17}/></button><button className="mainPlay" disabled={!current} onClick={()=>setPlaying(!playing)}>{playing?<Pause size={18}/>:<Play size={18} fill="currentColor"/>}</button><button disabled={!current} onClick={()=>setPlaying(false)}><SkipForward size={17}/></button></div><div className="providerNow">{current?.provider||"MUSICX PLAYER"}</div></div>
  <audio ref={audio} src={current?.audio||""} onEnded={()=>setPlaying(false)} onError={()=>setPlaying(false)}/>
 </main>;
 async function searchRadio(){try{const r=await fetch("/api/radio");const d=await r.json();setItems(d.results||[])}catch{}}
}