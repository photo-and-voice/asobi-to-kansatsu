/* 遊びと観察 — サイト共通 */
const SB_URL = "https://wjjpuaqamdoffwxiaeok.supabase.co";
const SB_KEY = "sb_publishable_WOglL0dE9_3ZBSLIr9eXmQ_5MSoCzBs";
const CLOUD = "https://res.cloudinary.com/fpnote/image/upload/";

async function sbGet(path){
  const r = await fetch(SB_URL + "/rest/v1/" + path, {
    headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY }
  });
  if(!r.ok) throw new Error(await r.text());
  return r.json();
}

const esc = s => (s==null?"":String(s)).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nl2p = s => (s||"").split(/\n{2,}/).filter(Boolean)
  .map(p => "<p>" + esc(p).replace(/\n/g,"<br>") + "</p>").join("");
const jdate = s => s ? s.slice(0,10).replace(/-/g,".") : "";

/* 時刻は必ず日本時間。閲覧者の時計に従わせない。 */
const JST = { timeZone:"Asia/Tokyo", hour:"2-digit", minute:"2-digit", hour12:false };
const jtime = s => s ? new Date(s).toLocaleTimeString("ja-JP", JST) : "";
const dayOf = s => s ? new Date(s).toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"}) : "";
const minsOf = s => { if(!s) return null;
  const [h,m] = new Date(s).toLocaleTimeString("ja-JP",JST).split(":").map(Number);
  return h*60 + m; };

const thumb = (pid,w,h) => CLOUD + "w_"+w+",h_"+h+",c_fill,q_auto,f_auto/" + pid;
const wide  = (pid,w) => CLOUD + "w_"+w+",q_auto,f_auto/" + pid;   /* 切らない。比率はそのまま。 */
const square= (pid,w) => CLOUD + "c_fill,g_auto,ar_1,w_"+w+",q_auto,f_auto/" + pid;

/* 号の顔。判型ごとの切り位置は台帳の相対座標から。 */
function coverSrc(f, pid, forWide){
  const crop = forWide ? f.cover_crop_h : f.cover_crop_v;
  const ar = forWide ? "2.4" : "0.6";
  const W = forWide ? 1800 : 900;
  if(crop && crop.w > 0){
    const cl = v => Math.max(0, Math.min(1, v));
    return CLOUD + "c_crop,x_"+cl(crop.x).toFixed(4)+",y_"+cl(crop.y).toFixed(4)
      + ",w_"+cl(crop.w).toFixed(4)+",h_"+cl(crop.h).toFixed(4)
      + "/w_"+W+",q_auto,f_auto/" + pid;
  }
  return CLOUD + "c_fill,g_auto,ar_"+ar+",w_"+W+",q_auto,f_auto/" + pid;
}

const KANJI = ["","一","二","三","四","五","六","七","八","九","十",
  "十一","十二","十三","十四","十五","十六","十七","十八","十九","二十"];
const kanjiNo = n => (n && KANJI[n]) ? "第"+KANJI[n]+"号" : "";
const plainNo = n => n ? "第"+n+"号" : "";
const period = f => (f.ended_on && f.ended_on!==f.started_on)
  ? jdate(f.started_on) + "–" + jdate(f.ended_on).slice(-2) : jdate(f.started_on);

function hasKey(){
  try{ const s = JSON.parse(localStorage.getItem("asobi_session")); return !!(s && s.refresh_token); }
  catch(e){ return false; }
}

function header(current, base){
  const b = base || "";
  return `<header class="site-header">
    <a class="brand" href="${b}index.html"><img src="${b}assets/logo-lockup.png" alt="遊びと観察"></a>
    <nav class="nav">
      <a href="${b}kiji.html" class="${current==='kiji'?'on':''}">記事の一覧</a>
      <a href="${b}daicho.html" class="${current==='daicho'?'on':''}">遊びの記録</a>
      ${hasKey() ? `<a href="${b}write.html" class="${current==='write'?'on':''}">書く</a>` : ""}
    </nav>
  </header>`;
}

function footer(base){
  const b = base || "";
  return `<footer class="foot">
    <img src="${b}assets/logo-mark.png" alt="">
    <span>登山や散歩で遊んだ時の観察ノート。写真と文章と、時々動画で書いています。</span>
    <span class="links">
      <a href="${b}kiji.html">記事の一覧</a>
      <a href="${b}daicho.html">遊びの記録</a>
      <a href="https://note.com/yamato_mikan">note.com</a>
    </span>
  </footer>`;
}
