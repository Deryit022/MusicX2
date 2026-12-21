import { NextRequest, NextResponse } from "next/server";
const headers={"User-Agent":"MusicX/2.0 (music discovery app)"};
async function json(url:string){const r=await fetch(url,{headers, next:{revalidate:300}});if(!r.ok)throw new Error("provider");return r.json()}
export async function GET(req:NextRequest){
 const q=req.nextUrl.searchParams.get("q")?.trim(); if(!q)return NextResponse.json({results:[]});
 const results:any[]=[];
 const jobs=[
  (async()=>{try{const hosts=await json("https://api.audius.co");const host=hosts.data?.[0];if(!host)return;const d=await json(host+"/v1/tracks/search?query="+encodeURIComponent(q)+"&limit=12&app_name=MusicX");for(const t of d.data||[])results.push({id:"aud-"+t.id,title:t.title,artist:t.user?.name||"Audius artist",provider:"Audius",image:t.artwork?.["480x480"]||t.user?.profile_picture?.["150x150"],audio:host+"/v1/tracks/"+t.id+"/stream?app_name=MusicX",playable:true})}catch{}})(),
  (async()=>{try{const d=await json("https://archive.org/advancedsearch.php?q="+encodeURIComponent('title:('+q+') OR creator:('+q+')')+"&fl[]=identifier,title,creator&rows=12&page=1&output=json");for(const x of d.response?.docs||[]){const m=await json("https://archive.org/metadata/"+encodeURIComponent(x.identifier));const f=(m.files||[]).find((z:any)=>z.name&&/\.(mp3|ogg|m4a)$/i.test(z.name)&&!z.name.includes("_files.xml"));if(f)results.push({id:"ia-"+x.identifier,title:x.title||x.identifier,artist:x.creator||"Internet Archive",provider:"Internet Archive",audio:"https://archive.org/download/"+encodeURIComponent(x.identifier)+"/"+encodeURIComponent(f.name),link:"https://archive.org/details/"+x.identifier,playable:true})}}catch{}})(),
  (async()=>{try{const d=await json("https://itunes.apple.com/search?term="+encodeURIComponent(q)+"&entity=song&limit=12&country=ID");for(const t of d.results||[])results.push({id:"it-"+t.trackId,title:t.trackName,artist:t.artistName,provider:"iTunes",image:t.artworkUrl100?.replace("100x100","300x300"),link:t.trackViewUrl,playable:false})}catch{}})()
 ];
 await Promise.all(jobs);return NextResponse.json({results:results.slice(0,36)});
}