const $=i=>document.getElementById(i),load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const url=u=>/^(https:\/\/|foto\/)/.test(u||"")?esc(u):"";
const nomi="Gennaio Febbraio Marzo Aprile Maggio Giugno Luglio Agosto Settembre Ottobre Novembre Dicembre".split(" "),ora=new Date().getMonth();
const righe=t=>String(t||"").split("\n").map(x=>x.trim()).filter(Boolean).map(x=>x.split("|").map(y=>y.trim()));
const SEZ=[["home","Casa"],["notizie","Notizie"],["video","Video"],["ricette","Ricette"],["orto","Orto"],["campagna","Campagna"],["album","Album"],["segreti","Segreti"],["chi","Chi siamo"]];
let D=DEFAULT,S,R=[],nascoste=[],pref=load("preferite",[]),lista=load("spesa",{}),diario=load("diario",[]),tema="Tutti";
const img=(u,e,alt)=>url(u)?`<img class="cover" src="${url(u)}" alt="${esc(alt)}" loading="lazy">`:`<div class="cover vuota">${e}</div>`;
const card=(t,x,pic="")=>`<article class="card">${pic}<h3>${esc(t)}</h3><p style="white-space:pre-line">${esc(x)}</p></article>`;
const tutte=(id,a,vuoto)=>$(id).innerHTML=a.join("")||`<p>${vuoto}</p>`;
const persone=()=>Math.min(20,Math.max(1,+$("persone").value||4)),num=(q,u,n)=>(u?Math.round(q*10)/10:Math.ceil(q*2)/2).toLocaleString("it")+(u?" "+u:"")+" "+n;
const ricetta=(r,k,f)=>`<article class="card"><button class="stella" data-f="${k}" aria-label="Preferita" aria-pressed="${pref.includes(r.n)}">${pref.includes(r.n)?"★":"☆"}</button>${img(r.foto,{Pasta:"🍝",Pane:"🥖",Dolci:"🥧",Piatti:"🍲"}[r.c]||"🍽️",r.n)}<h3>${esc(r.n)}</h3><ul>${r.i.map(([q,u,n])=>`<li>${esc(num(q*f/4,u,n))}</li>`).join("")}</ul><div class="row"><button class="btn" data-c="${k}">In cucina</button><button class="btn alt" data-s="${k}">${lista[r.n]?"✓ Nella lista":"Aggiungi alla spesa"}</button></div></article>`;
function cucina(){const q=$("q").value.toLowerCase(),c=$("cat").value,f=persone();
 tutte("lista",R.map((r,k)=>(!c||r.c==c)&&(!$("solo").checked||pref.includes(r.n))&&(r.n+r.i.join()).toLowerCase().includes(q)?ricetta(r,k,f):"").filter(Boolean),"Nessuna ricetta trovata.");
 tutte("ultime",R.slice(0,3).map((r,k)=>ricetta(r,k,4)),"Presto nuove ricette.");
 const tot={};R.forEach(r=>lista[r.n]&&r.i.forEach(([q,u,n])=>{const x=u+"|"+n;tot[x]=(tot[x]||0)+q*lista[r.n]/4}));
 tutte("spesa",Object.entries(tot).map(([x,q])=>{const[u,n]=x.split("|");return`<li>${esc(num(q,u,n))}</li>`}),"La lista è vuota.")}
function video(){$("temi").innerHTML=["Tutti","Orto","Cucina","Campagna"].map(x=>`<button class="btn ${x==tema?"":"alt"}" data-t="${x}" aria-pressed="${x==tema}">${x}</button>`).join("");
 tutte("vid",D.video.filter(v=>tema=="Tutti"||v.tema==tema).map(v=>`<article class="card">${img(v.foto,"🎬",v.titolo)}<h3>${esc(v.titolo)}</h3>${url(v.link)?`<a class="btn" href="${url(v.link)}" target="_blank" rel="noopener">▶ Guarda su TikTok</a>`:'<p class="note">In arrivo</p>'}</article>`),"Presto nuovi video.")}
const mesi=s=>String(s||"").split(/[, ]+/).map(Number).filter(n=>n>0&&n<13),elenco=s=>mesi(s).map(n=>nomi[n-1].slice(0,3).toLowerCase()).join(", ");
function semine(){const m=+$("m").value;tutte("semine",D.orto.filter(o=>mesi(o.semina).includes(m)).map(o=>`<article class="card"><h3>${esc(o.emoji)} ${esc(o.nome)}</h3><p>Semina: ${elenco(o.semina)}<br>Raccolta: ${elenco(o.raccolta)}</p></article>`),"Questo mese le semine riposano: si prepara il terreno.")}
const note=()=>$("note").innerHTML=diario.map((d,i)=>`<li>${esc(d[0])} · ${esc(d[1])} <button type="button" class="btn alt" data-x="${i}">Elimina</button></li>`).join("");
function disegna(){S={...DEFAULT.impostazioni[0],...D.impostazioni[0]};
 nascoste=String(S.nascondi||"").toLowerCase().split(",").map(x=>x.trim());
 $("menu").innerHTML=SEZ.filter(([h,n])=>h=="home"||!nascoste.includes(n.toLowerCase())).map(([h,n])=>`<a href="#${h}">${n}</a>`).join("");
 $("avviso").textContent=S.avviso;$("slogan").textContent=S.slogan;$("pulsante").textContent=S.pulsante;
 $("pola").innerHTML=[S.copertina1,S.copertina2].filter(url).map(u=>`<img src="${url(u)}" alt="La nostra campagna">`).join("");
 applicaTema($("prova").value||S.tema,S.animazioni!="No");
 const ff=D.foto.filter(f=>url(f.foto)).map(f=>`<img src="${url(f.foto)}" alt="" loading="lazy">`).join("");$("nastro").innerHTML=ff?`<div>${ff}${ff}</div>`:"";
 $("tavola").hidden=!url(S.tavolaFoto);$("tavola").innerHTML=url(S.tavolaFoto)?`<img src="${url(S.tavolaFoto)}" alt="${esc(S.tavolaTitolo)}"><div><h2>${esc(S.tavolaTitolo)}</h2><p>${esc(S.tavolaTesto)}</p><a class="btn" href="#ricette">Vai alle ricette</a></div>`:"";
 R=D.ricette.map(r=>({n:r.titolo||"",c:r.categoria,foto:r.foto,i:righe(r.ingredienti).map(a=>[Number(String(a[0]).replace(",","."))||0,a[1]||"",a[2]||""]),p:righe(r.passi).map(a=>[a[0],Math.max(0,parseInt(a[1])||0)])}));
 const nws=D.notizie.map(n=>card(n.titolo,n.testo,n.foto?img(n.foto,"📰",n.titolo):""));
 tutte("news",nws,"Ancora nessuna notizia.");$("news3").innerHTML=nws.slice(0,3).join("");$("h-news").hidden=!nws.length||nascoste.includes("notizie");
 $("h-mese").textContent="Nell'orto a "+nomi[ora].toLowerCase();
 const da=k=>D.orto.filter(o=>mesi(o[k]).includes(ora+1)).map(o=>o.nome).join(", ");
 $("mese").innerHTML=card("🌱 Semina",da("semina")||"Il terreno riposa.")+card("🧺 Raccolto",da("raccolta")||"Poco dall'orto in questo mese.");
 const g=Math.floor(Date.now()/864e5);$("oggi").textContent=D.consigli.length?"«"+D.consigli[g%D.consigli.length].testo+"»":"";
 tutte("vita",D.campagna.map(c=>card(c.titolo,c.testo,img(c.foto,"🌾",c.titolo))),"Presto nuovi racconti.");
 tutte("segr",D.segreti.map(c=>card(c.titolo,c.testo,c.foto?img(c.foto,"🫙",c.titolo):"")),"");
 tutte("gal",D.foto.filter(f=>url(f.foto)).map(f=>`<button data-z="${url(f.foto)}" data-d="${esc(f.didascalia)}"><img src="${url(f.foto)}" alt="${esc(f.didascalia)}" loading="lazy"></button>`),"Presto nuove foto.");
 $("chi").innerHTML=`<img src="logo.png" alt="Logo di Casa Citera" style="display:block;width:min(100%,340px);margin:auto"><p style="white-space:pre-line">${esc(S.chisiamo)}</p>${S.email?`<p>Email: ${esc(S.email)}</p>`:""}`;
 $("link").innerHTML=(url(S.tiktok)?`<a href="${url(S.tiktok)}" target="_blank" rel="noopener">Seguici su TikTok</a>`:"")+(SUPABASE_URL?'<a href="admin.html">Accesso staff</a>':"");
 cucina();video();semine();note();vai()}
let cur,n=0,sec=0,timer;
const orologio=()=>$("tempo").textContent=cur.p[n][1]?`${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}`:"";
function mostra(){clearInterval(timer);const[t,m]=cur.p[n];sec=m*60;$("titolo").textContent=cur.n;$("passo").textContent=`Passo ${n+1} di ${cur.p.length}`;$("testo").textContent=t;orologio();$("avvia").hidden=!m;$("avvia").textContent="Avvia timer";$("prima").disabled=!n;$("dopo").disabled=n==cur.p.length-1}
$("avvia").onclick=()=>{clearInterval(timer);const fine=Date.now()+sec*1000;$("avvia").textContent="Timer avviato";timer=setInterval(()=>{sec=Math.max(0,Math.round((fine-Date.now())/1000));orologio();if(!sec){clearInterval(timer);$("tempo").textContent="Pronto! 🔔"}},500)};
$("prima").onclick=()=>{n--;mostra()};$("dopo").onclick=()=>{n++;mostra()};
const chiudi=()=>{clearInterval(timer);$("cuoco").hidden=$("zoom").hidden=true};$("chiudi").onclick=chiudi;$("zoom").onclick=chiudi;addEventListener("keydown",e=>e.key=="Escape"&&chiudi());
addEventListener("click",e=>{const b=e.target.closest("[data-f],[data-s],[data-c],[data-t],[data-z],[data-x]");if(!b)return;const{f,s,c,t,z,x,d}=b.dataset;
 if(t){tema=t;return video()}
 if(z){$("zimg").src=z;$("zimg").alt=$("zdid").textContent=d;$("zoom").hidden=false;return}
 if(x){diario.splice(x,1);save("diario",diario);return note()}
 if(c){cur=R[c];if(!cur.p.length)return;n=0;$("cuoco").hidden=false;mostra();return $("chiudi").focus()}
 if(f){const k=R[f].n;pref=pref.includes(k)?pref.filter(y=>y!=k):[...pref,k];save("preferite",pref)}
 if(s){const k=R[s].n;lista[k]?delete lista[k]:lista[k]=b.closest("#lista")?persone():4;save("spesa",lista)}
 cucina()});
["q","cat","persone","solo"].forEach(i=>$(i).addEventListener("input",cucina));
$("svuota").onclick=()=>{lista={};save("spesa",lista);cucina()};
$("copia").onclick=async()=>{try{await navigator.clipboard.writeText($("spesa").innerText);$("esito").textContent="Copiata"}catch{$("esito").textContent="Seleziona il testo e copialo a mano."}};
$("diario").onsubmit=e=>{e.preventDefault();const t=$("nota").value.trim();if(!t)return;diario.unshift([new Date().toLocaleDateString("it"),t]);save("diario",diario);$("nota").value="";note()};
nomi.forEach((x,i)=>$("m").add(new Option(x,i+1)));$("m").value=ora+1;$("m").onchange=semine;
function vai(){let h=location.hash.slice(1);const s=SEZ.find(x=>x[0]==h);if(!s||(h!="home"&&nascoste.includes(s[1].toLowerCase())))h="home";chiudi();
 document.querySelectorAll("[data-p]").forEach(e=>e.hidden=e.dataset.p!=h);
 document.querySelectorAll("#menu a").forEach(a=>a.hash=="#"+h?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"))}
addEventListener("hashchange",()=>{vai();scrollTo(0,0)});
if(!SUPABASE_URL){$("prova").hidden=false;$("prova").add(new Option("🎨 Prova un tema",""));Object.keys(TEMI).forEach(t=>$("prova").add(new Option(t)));$("prova").onchange=()=>applicaTema($("prova").value||S.tema,S.animazioni!="No")}
disegna();
// contenuti dalla dashboard
if(SUPABASE_URL){const sc=document.createElement("script");sc.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
 sc.onload=async()=>{try{const db=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const{data,error}=await db.from("contenuti").select("*").eq("visibile",true).order("ordine").order("id",{ascending:false});
  if(error||!data.some(x=>x.tipo=="impostazioni"))return;
  D=Object.fromEntries(Object.keys(DEFAULT).map(t=>[t,data.filter(x=>x.tipo==t).map(x=>x.dati)]));disegna()}catch{}};
 document.body.append(sc)}
