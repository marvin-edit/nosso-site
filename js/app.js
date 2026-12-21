const $=s=>document.querySelector(s),E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cats={noticias:'Notícias',viral:'Viral',popular:'Mais popular'};
let news=[],cat='all';
const card=n=>`<a class="card" href="${E(n.url)}" target="_blank" rel="noopener"><div class="ph ${n.cat}"></div><span class="tag">${cats[n.cat]}</span><h3>${E(n.title)}</h3><p>${E(n.summary)}</p></a>`;
function draw(){
  if(!news.length)return;
  const l=news[0];
  $('#lead').innerHTML=`<a href="${E(l.url)}" target="_blank" rel="noopener"><div class="ph big ${l.cat}"></div><h1>${E(l.title)}</h1><p>${E(l.summary)}</p></a>`;
  $('#side').innerHTML=news.slice(1,4).map(n=>`<li><span>${cats[n.cat]}</span><a href="${E(n.url)}" target="_blank" rel="noopener">${E(n.title)}</a></li>`).join('');
  $('#grid').innerHTML=news.filter(n=>cat==='all'||n.cat===cat).map(card).join('');
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat));
}
document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.c;draw()}));
fetch('/api/news').then(r=>r.json()).then(d=>{news=d;draw()});

let rels=[];
fetch('/api/releases').then(r=>r.json()).then(d=>{rels=d;
  $('#releases').innerHTML=d.map(x=>`<div class="rel"><h3>${E(x.title)}</h3><p>${E(x.desc)}</p><p class="pr">${x.kz} Kz · ${x.usd} USD</p><button data-id="${E(x.id)}">Comprar</button></div>`).join('')});
$('#releases').addEventListener('click',e=>{
  const id=e.target.dataset.id;if(!id)return;
  const x=rels.find(r=>r.id===id);
  $('#of').reset();$('#of [name=id]').value=id;$('#bt').textContent='Comprar: '+x.title;$('#res').textContent='';$('#go').hidden=false;$('#buy').showModal();
});
$('#cl').onclick=()=>$('#buy').close();
$('#of').addEventListener('submit',async e=>{
  e.preventDefault();$('#go').disabled=true;
  try{
    const r=await fetch('/api/order',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
    const d=await r.json();
    if(!r.ok)throw new Error(d.erro);
    $('#res').innerHTML=d.ao
      ?`Paga ${d.amount} Kz por Multicaixa Express para o número ${E(d.express)}. Referência: <b>${d.ref}</b>. Depois envia o comprovativo pelo <a href="/go/whatsapp" target="_blank" rel="noopener">WhatsApp</a>.`
      :`Pedido ${d.ref} registado (${d.amount} USD). Fala connosco no <a href="/go/whatsapp" target="_blank" rel="noopener">WhatsApp</a> para combinar o pagamento.`;
    $('#go').hidden=true;
  }catch(err){$('#res').textContent=err.message||'Não foi possível registar o pedido. Tenta outra vez.'}
  $('#go').disabled=false;
});

const box=$('#msgs');
try{$('#nick').value=localStorage.getItem('nick')||''}catch{}
function add(m){const p=document.createElement('p'),b=document.createElement('b');b.textContent=m.n+': ';p.append(b,m.t);box.append(p);box.scrollTop=box.scrollHeight;while(box.children.length>150)box.firstChild.remove()}
const es=new EventSource('/api/chat/stream');
es.onmessage=e=>add(JSON.parse(e.data));
es.addEventListener('hist',e=>JSON.parse(e.data).forEach(add));
$('#cf').addEventListener('submit',async e=>{
  e.preventDefault();
  const n=$('#nick').value,t=$('#txt').value;
  try{localStorage.setItem('nick',n)}catch{}
  $('#txt').value='';
  await fetch('/api/chat',{method:'POST',body:JSON.stringify({n,t})});
});
document.querySelectorAll('nav [data-c]').forEach(a=>a.addEventListener('click',()=>{cat=a.dataset.c;draw()}));
