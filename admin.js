const $=i=>document.getElementById(i),db=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
let t,tutti=[],attuale=null,tm;
const say=x=>{$("msg").textContent=x;clearTimeout(tm);tm=setTimeout(()=>$("msg").textContent="",6000)};
// [campo, etichetta, tipo, opzioni]
const C={
impostazioni:["Tema, testi e homepage",[["tema","Tema del sito","scelta",["Automatico","Primavera","Estate","Autunno","Inverno","Natale","Pasqua"]],["tavolaFoto","Foto in evidenza (Dalla nostra tavola)","foto"],["tavolaTitolo","Titolo della foto in evidenza"],["tavolaTesto","Testo della foto in evidenza","area"],["slogan","Slogan"],["pulsante","Testo del pulsante in homepage"],["avviso","Avviso in alto (vuoto per toglierlo)"],["copertina1","Prima foto di copertina","foto"],["copertina2","Seconda foto di copertina","foto"],["tiktok","Link del canale TikTok (https://…)"],["email","Email di contatto"],["chisiamo","Chi siamo","area"],["animazioni","Neve, fiori e foglie che cadono","scelta",["Sì","No"]],["nascondi","Sezioni da nascondere, separate da virgola (es. Notizie, Video)"]]],
ricette:["Ricette",[["titolo","Titolo"],["categoria","Categoria","scelta",["Pasta","Pane","Dolci","Piatti"]],["foto","Foto","foto"],["ingredienti","Ingredienti per 4 persone, uno per riga: quantità | unità | nome","area"],["passi","Passaggi, uno per riga: testo | minuti di timer","area"]]],
notizie:["Notizie",[["titolo","Titolo"],["testo","Testo","area"],["foto","Foto","foto"]]],
video:["Video TikTok",[["titolo","Titolo"],["tema","Tema","scelta",["Orto","Cucina","Campagna"]],["link","Link del video (https://…)"],["foto","Copertina","foto"]]],
foto:["Album foto",[["foto","Foto","foto"],["didascalia","Didascalia"]]],
campagna:["Vita in campagna",[["titolo","Titolo"],["testo","Testo","area"],["foto","Foto","foto"]]],
segreti:["Segreti di una volta",[["titolo","Titolo"],["testo","Testo","area"],["foto","Foto","foto"]]],
consigli:["Consigli della nonna",[["testo","Consiglio","area"]]],
orto:["Calendario dell'orto",[["nome","Verdura"],["emoji","Simbolo"],["semina","Mesi di semina (numeri, es. 3,4,5)"],["raccolta","Mesi di raccolta (numeri)"]]]};
const ICONE={Automatico:"✨",Primavera:"🌸",Estate:"☀️",Autunno:"🍂",Inverno:"❄️",Natale:"🎄",Pasqua:"🐣"};
const el=(tag,p={})=>Object.assign(document.createElement(tag),p);
async function stato(){const{data:{session}}=await db.auth.getSession();let ok=false;
 if(session){const r=await db.rpc("is_staff");ok=r.data===true;if(!ok)say(r.error?"Database non pronto: esegui schema.sql su Supabase.":"Account non abilitato come staff.")}
 $("login").hidden=ok;$("area").hidden=!ok;if(ok){await carica();apri(t||"impostazioni")}}
async function carica(){const{data,error}=await db.from("contenuti").select("*").order("ordine").order("id",{ascending:false});if(error)return say("Errore: "+error.message);tutti=data}
function apri(k){t=k;$("form").hidden=true;$("titolo").textContent=C[k][0];
 $("tab").replaceChildren(...Object.keys(C).map(x=>el("button",{className:"btn"+(x==k?"":" alt"),textContent:C[x][0],onclick:()=>apri(x)})));
 const vuoto=!tutti.some(x=>x.tipo=="impostazioni");$("inizio").hidden=!vuoto;
 const righe=tutti.filter(x=>x.tipo==k);$("nuovo").hidden=vuoto||k=="impostazioni";$("voci").replaceChildren();
 if(vuoto)return;if(k=="impostazioni")return modulo(righe[0]);
 righe.forEach((r,i)=>{const d=r.dati,v=el("div",{className:"card voce"});if(d.foto)v.append(el("img",{src:d.foto,alt:""}));
  v.append(el("b",{textContent:(d.titolo||d.nome||d.didascalia||d.testo||"Senza titolo")+(r.visibile?"":" (nascosto)")}));
  const b=(x,f,c="btn alt")=>v.append(el("button",{className:c,textContent:x,onclick:f}));
  if(i)b("↑",()=>sposta(righe,i));
  b(r.visibile?"Nascondi":"Mostra",()=>esegui(db.from("contenuti").update({visibile:!r.visibile}).eq("id",r.id)));
  b("Modifica",()=>modulo(r));
  b("Elimina",()=>confirm("Eliminare definitivamente?")&&esegui(db.from("contenuti").delete().eq("id",r.id)),"btn");$("voci").append(v)})}
async function esegui(q){const{error}=await q;if(error)return say("Non riuscito: "+error.message);await carica();apri(t);say("Fatto!")}
async function sposta(righe,i){const a=[...righe];[a[i-1],a[i]]=[a[i],a[i-1]];
 for(const[n,r]of a.entries()){const{error}=await db.from("contenuti").update({ordine:n}).eq("id",r.id);if(error)return say("Non riuscito: "+error.message)}
 await carica();apri(t)}
function modulo(r){attuale=r;const f=$("form"),d=r?.dati||{};f.replaceChildren();f.hidden=false;
 for(const[k,et,tipo,opz]of C[t][1]){const l=el("label",{textContent:et});let i;
  if(tipo=="area")i=el("textarea");else if(tipo=="scelta"){i=el("select");opz.forEach(o=>i.add(new Option(o)))}else i=el("input");
  i.name=k;
  if(tipo=="foto"){i.type="hidden";i.value=d[k]||"";const a=el("img",{className:"ante",alt:"Anteprima",src:d[k]||"",hidden:!d[k]}),u=el("input",{type:"file",accept:"image/jpeg,image/png,image/webp"});u.dataset.per=k;
   const via=el("button",{type:"button",className:"btn alt",textContent:"Togli foto",onclick:()=>{i.value="";u.value="";a.hidden=true}});l.append(i,a,u,via)}
  else{if(d[k]!=null)i.value=d[k];l.append(i)}f.append(l)}
 f.append(el("button",{className:"btn",textContent:"Salva"}));
 if(t=="impostazioni"){const box=el("div",{className:"row"}),sel=f.elements.tema;
  sel.parentElement.hidden=true;
  for(const o of sel.options)box.append(el("button",{type:"button",className:"btn"+(o.value==sel.value?"":" alt"),textContent:ICONE[o.value]+" "+o.value,onclick:()=>{sel.value=o.value;f.requestSubmit()}}));
  f.prepend(el("h3",{textContent:"Scegli il tema: si salva con un tocco"}),box)}
 if(t!="impostazioni"){f.append(" ",el("button",{type:"button",className:"btn alt",textContent:"Annulla",onclick:()=>f.hidden=true}));f.scrollIntoView()}}
// riduce le foto prima di caricarle e toglie i dati di posizione
async function carica_foto(file){const b=await createImageBitmap(file),s=Math.min(1,1600/Math.max(b.width,b.height)),c=el("canvas",{width:b.width*s,height:b.height*s});
 c.getContext("2d").drawImage(b,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.84));
 const nome=Date.now()+"-"+Math.random().toString(36).slice(2,7)+".jpg",up=await db.storage.from("foto").upload(nome,blob,{contentType:"image/jpeg"});if(up.error)throw up.error;
 return db.storage.from("foto").getPublicUrl(nome).data.publicUrl}
$("form").onsubmit=async e=>{e.preventDefault();const f=$("form"),btn=f.querySelector("button.btn:not([type])");btn.disabled=true;say("Salvataggio…");
 try{const d=Object.fromEntries(new FormData(f));
  for(const u of f.querySelectorAll("[type=file]"))if(u.files[0])d[u.dataset.per]=await carica_foto(u.files[0]);
  const primo=C[t][1][0][0];if(t!="impostazioni"&&!d[primo]?.trim())throw Error("Compila il primo campo.");
  for(const k of["link","tiktok"])if(d[k]&&!d[k].startsWith("https://"))throw Error("Il link deve iniziare con https://");
  if(t=="ricette"&&!d.ingredienti.split("\n").filter(x=>x.trim()).every(x=>{const a=x.split("|");return a.length==3&&Number(a[0].trim().replace(",","."))>0&&a[2].trim()}))throw Error("Ogni ingrediente va scritto così: 400 | g | farina");
  const q=attuale?db.from("contenuti").update({dati:d}).eq("id",attuale.id):db.from("contenuti").insert({tipo:t,dati:d,ordine:-Math.floor(Date.now()/1000)});
  const{error}=await q;if(error)throw error;await carica();apri(t);say("Salvato!")
 }catch(err){say("Non salvato. "+err.message)}btn.disabled=false};
$("nuovo").onclick=()=>modulo(null);
$("importa").onclick=async()=>{$("importa").disabled=true;
 const righe=Object.entries(DEFAULT).flatMap(([tipo,a])=>a.map((dati,ordine)=>({tipo,dati,ordine})));
 await esegui(db.from("contenuti").insert(righe));$("importa").disabled=false};
$("login").onsubmit=async e=>{e.preventDefault();const{error}=await db.auth.signInWithPassword({email:$("email").value,password:$("pw").value});error?say("Accesso non riuscito: controlla email e password."):stato()};
$("esci").onclick=async()=>{await db.auth.signOut();stato()};
stato();
