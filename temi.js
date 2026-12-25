// colori: sfondo, principale, accento, bordi, cielo | particelle | festone | augurio
const TEMI={
Primavera:{c:["#fbf8ec","#4a7f35","#c73872","#e4ecc4","linear-gradient(160deg,#c6ecf5,#ffe3ee 60%,#d8efb0)"],p:"🌸",f:"🌷🌼",a:"È primavera nell'orto"},
Estate:{c:["#fff6da","#1c7c8c","#d9481f","#ffe3a3","linear-gradient(160deg,#8fd8ee,#fff0a8 60%,#ffc978)"],p:"🌼",f:"🌻🍅",a:"Buona estate da Casa Citera"},
Autunno:{c:["#fbf0e1","#76622a","#b4461c","#efd5ae","linear-gradient(160deg,#f6c98a,#ffe7bd 60%,#d99a5b)"],p:"🍂",f:"🍁🌰",a:"I sapori dell'autunno"},
Inverno:{c:["#f1f7fa","#24617f","#9c3f6b","#d5e5ee","linear-gradient(160deg,#b5d9ee,#f4fbff 60%,#cfe0ea)"],p:"❄️",f:"❄️✨",a:"Il caldo di casa, d'inverno"},
Natale:{c:["#fff8ee","#155c3a","#b81f2d","#efdcb8","linear-gradient(160deg,#173f5f,#2f6f73 45%,#ffe3a8)"],p:"❄️",f:"🎄🔔⭐",a:"🎅 Buon Natale da Casa Citera!"},
Pasqua:{c:["#fdf9ef","#4d7d4a","#8d4fa8","#eadff0","linear-gradient(160deg,#d9ccf5,#fff0b8 60%,#cdeec4)"],p:"🌷",f:"🥚🐣",a:"🐣 Buona Pasqua da Casa Citera!"}};
function pasqua(y){const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1)}
function temaAutomatico(d=new Date()){const m=d.getMonth(),g=d.getDate(),diff=(d-pasqua(d.getFullYear()))/864e5;
 if((m==11&&g>=8)||(m==0&&g<=6))return"Natale";if(diff>=-14&&diff<2)return"Pasqua";
 return m<2||m==11?"Inverno":m<5?"Primavera":m<8?"Estate":"Autunno"}
function applicaTema(nome,anima){const t=TEMI[nome]||TEMI[temaAutomatico()],r=document.documentElement.style;
 ["--crema","--verde","--rosa","--riga","--cielo"].forEach((k,i)=>r.setProperty(k,t.c[i]));
 document.getElementById("augurio").textContent=t.a;
 const f=[...new Intl.Segmenter().segment(t.f)].map(x=>x.segment);
 document.getElementById("festone").innerHTML=Array.from({length:30},(_,i)=>`<span>${f[i%f.length]}</span>`).join("");
 document.querySelectorAll(".cade").forEach(e=>e.remove());
 if(anima)for(let i=0;i<16;i++)document.getElementById("hero").insertAdjacentHTML("beforeend",`<span class="cade" aria-hidden="true" style="left:${i*6.2}%;animation-duration:${9+i%5*2}s;animation-delay:-${i*1.7}s">${t.p}</span>`)}
