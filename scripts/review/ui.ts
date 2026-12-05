// Static UI. The script is served as a separate file so the CSP can forbid inline scripts.
export const HTML = `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><title>Loom review (private)</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<style>
body{font:15px system-ui,sans-serif;margin:0;display:grid;grid-template-columns:minmax(380px,1fr) 1.2fr;height:100vh}
#l{overflow:auto;border-inline-end:1px solid #8884}#r{overflow:auto;padding:1rem}
header{position:sticky;top:0;background:Canvas;padding:.5rem;display:flex;gap:.4rem;flex-wrap:wrap;border-bottom:1px solid #8884}
.row{padding:.5rem .75rem;border-bottom:1px solid #8882;cursor:pointer}.row:hover,.row.sel{background:#8882}
.s{font-size:12px;padding:1px 6px;border-radius:9px;background:#8883}.approved{background:#2a7a3c55}.needs_work{background:#c7731f66}
pre{white-space:pre-wrap;font:13px ui-monospace,monospace}textarea{width:100%;min-height:5rem}
</style></head><body>
<div id="l"><header><input id="q" placeholder="Search" type="search"><select id="st"><option value="">all statuses</option><option>unread</option><option>approved</option><option>needs_work</option></select><select id="tag"><option value="">all tags</option></select><select id="se"><option value="">all series</option></select><span id="n"></span></header><div id="list"></div></div>
<div id="r"><p>Select a post.</p></div>
<script src="/app.js"></script></body></html>`;

export const JS = `
const $=(i)=>document.getElementById(i);let items=[],state={},sel=null;
const api=async(p,o)=>{const r=await fetch(p,o);if(!r.ok)throw new Error(await r.text());return r.json()};
const title=(it)=>(it.langs.en||it.langs.he).title;
const st=(it)=>(state[it.key]||{status:'unread'}).status;
function el(t,props,...kids){const e=document.createElement(t);Object.assign(e,props||{});for(const k of kids)e.append(k);return e}
function render(){
  const q=$('q').value.toLowerCase(),fs=$('st').value,ft=$('tag').value,fe=$('se').value;
  const rows=items.filter(it=>(!fs||st(it)===fs)&&(!ft||it.tags.includes(ft))&&(!fe||it.series===fe)&&(!q||(it.slug+' '+Object.values(it.langs).map(l=>l.title).join(' ')).toLowerCase().includes(q)));
  $('n').textContent=rows.length+'/'+items.length;const list=$('list');list.replaceChildren();
  for(const it of rows){const d=el('div',{className:'row'+(sel===it.key?' sel':'')},el('b',{},title(it)),' ',el('span',{className:'s '+st(it)},st(it)),el('div',{},it.date+' · '+it.tags.join(', ')+(it.series?' · '+it.series:'')+' · '+Object.entries(it.langs).map(([k,l])=>k+' '+l.minutes+'m'+(l.draft?' draft':'')).join(' ')));d.onclick=()=>open(it);list.append(d)}
}
async function open(it){
  sel=it.key;render();const r=$('r');r.replaceChildren(el('h2',{},title(it)));
  const rv=state[it.key]||{status:'unread',note:''};
  const bar=el('div');for(const s of ['unread','approved','needs_work']){const b=el('button',{textContent:s,disabled:rv.status===s});b.onclick=async()=>{state[it.key]=await api('/api/review',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:it.key,status:s})});open(it);};bar.append(b,' ')}
  const note=el('textarea',{value:rv.note||'',maxLength:2000,placeholder:'Note'});const save=el('button',{textContent:'Save note'});
  save.onclick=async()=>{state[it.key]=await api('/api/review',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({key:it.key,note:note.value})});render()};
  const lang=Object.keys(it.langs)[0];const body=el('pre',{textContent:'…'});
  const tabs=el('div');for(const l of Object.keys(it.langs)){const b=el('button',{textContent:l});b.onclick=async()=>{body.textContent=(await api('/api/body?key='+encodeURIComponent(it.key)+'&lang='+l)).text};tabs.append(b,' ')}
  r.append(bar,note,save,tabs,body);body.textContent=(await api('/api/body?key='+encodeURIComponent(it.key)+'&lang='+lang)).text;
}
(async()=>{const d=await api('/api/items');items=d.items;state=d.state;
  for(const [id,vals] of [['tag',[...new Set(items.flatMap(i=>i.tags))]],['se',[...new Set(items.map(i=>i.series).filter(Boolean))]]])for(const v of vals.sort())$(id).append(el('option',{textContent:v}));
  for(const i of ['q','st','tag','se'])$(i).oninput=render;render()})();
`;
