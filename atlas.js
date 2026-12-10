/*
MIT License
Copyright (c) 2026 Song–Yuan Lacquerware Atlas contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

适用范围：本图志的前端程序。照片、底图及第三方馆藏资料的权利归各自权利人。
本文件为 index.html 内嵌交互脚本的可编辑副本。使用时可替换页面末尾的内嵌脚本。
*/

const D=JSON.parse(document.querySelector('#payload').textContent), $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const elem=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e},svg=(tag,obj)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(obj))e.setAttribute(k,v);return e};
const all=D.data, meta=r=>D.meta[r[0]]||[], type=r=>D.types[r[0]], short=s=>s.split('\n')[0], uniq=x=>[...new Set(x)].filter(Boolean);
function options(id,vals){$(id).append(new Option('全部',''));for(const v of uniq(vals).sort((a,b)=>a.localeCompare(b,'zh')))$(id).append(new Option(v,v));}
let view=[0,0,360,164],hist=null,active=null,current='档案',selection=[],focusPoint=null;
function setview(v){view=v;$('map').setAttribute('data-zoomed',v[2]<360);$('map').setAttribute('viewBox',v.join(' '));draw()}
function btn(text,fn){let b=elem('button',text);b.onclick=fn;return b}
function point(lon,lat){return [180+Number(lon),84-Number(lat)]}
function mark(x,y,n,label,fn){let g=svg('g',{role:'button',tabindex:0,'aria-label':label});const rad=view[2]*(.008+Math.min(.01,Math.sqrt(n)*.0014));g.append(svg('circle',{cx:x,cy:y,r:rad,fill:'#833e31',stroke:'white','stroke-width':rad*.13}));let t=svg('text',{x,y:y+rad*.34,'text-anchor':'middle','font-size':rad*1.14,fill:'white'});t.textContent=n;g.append(t);let title=svg('title',{});title.textContent=label;g.append(title);g.onclick=fn;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}};$('marks').append(g)}
function showGroup(names){$('places').replaceChildren(elem('strong','选择机构　'),...names.map(n=>btn(n,()=>selectMuseum(n))))}
function draw(){$('map').setAttribute('data-zoomed',view[2]<360);const m=$('marks');m.replaceChildren();$('places').replaceChildren();$('maptitle').textContent=hist?'历史地点关联':'世界馆藏地图';if(hist){const a=point(hist[3],hist[2]),b=point(hist[6],hist[5]);m.append(svg('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#ad4c35','stroke-width':view[2]*.005,'stroke-dasharray':view[2]*.012+' '+view[2]*.007}));[[a,hist[1]],[b,hist[4]]].forEach(([xy,n])=>{m.append(svg('circle',{cx:xy[0],cy:xy[1],r:view[2]*.012,fill:'#803c32'}));let t=svg('text',{x:xy[0]+view[2]*.015,y:xy[1],'font-size':view[2]*.028});t.textContent=n;m.append(t)});$('note').textContent=hist[0]+' · '+hist[1]+' → '+hist[4]+'。'+hist[7]+' 连线仅示地点关系。';$('places').append(btn('返回世界馆藏地图',()=>{hist=null;setview([0,0,360,164])}));return}
const groups=new Map;let unknown=0;for(const r of selection){const l=D.loc[r[1]];if(!l){unknown++;continue}let [x,y]=point(l[2],l[1]),key=l[1]+'|'+l[2];if(!groups.has(key))groups.set(key,{x,y,n:0,names:new Set,city:l[0]});let g=groups.get(key);g.n++;g.names.add(r[1])}
for(const g of [...groups.values()].sort((a,b)=>b.n-a.n)){let names=[...g.names],fn=()=>names.length===1?selectMuseum(names[0]):showGroup(names);mark(g.x,g.y,g.n,g.city+' · '+names.join(' / '),fn)}
$('note').textContent='圆点数字为当前筛选结果的记录数。同一坐标合并显示，点选后可按机构查看。待定位 '+unknown+' 条。'}
function fact(c,name,val){let d=elem('dl');d.append(elem('dt',name),elem('dd',val||'未著录'));c.append(d)}
function chain(c,...nodes){let e=elem('div');e.className='nodes';nodes.forEach((n,i)=>{if(i)e.append(elem('small','—'));let s=elem('span',n||'待核');s.className='node';e.append(s)});c.append(e)}
function detail(){const r=active,c=$('content');c.replaceChildren();for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.textContent===current);
if(current==='档案'){for(const [k,i] of [['现藏机构',1],['著录年代',4],['制造地',8],['出土或传世原记录',12],['证据等级',14],['核验状态',15],['来源文件',16]])fact(c,k,r[i]);if(/^https?:\/\//i.test(r[17])){let a=elem('a','查看底表来源');a.href=r[17];a.target='_blank';a.rel='noopener';c.append(a)}for(const [k,v] of [['规范器型',type(r)],['外文原题',meta(r)[1]],['语种',meta(r)[2]],['外文释文或译注',meta(r)[3]]])if(v)fact(c,k,v);
for(const im of D.media[r[0]]||[]){let f=elem('figure'),i=elem('img');i.src=im[0];i.alt=im[1];f.append(i,elem('figcaption',[im[1],im[2]].filter(Boolean).join(' · ')));c.append(f)}if(!D.media[r[0]])c.append(elem('small','尚未匹配图片。'))}
else if(current==='漆匠关联'){fact(c,'署名或归属（按底表）',r[10]);if(!r[10]||/^(无|待|未)/.test(r[10]))return;c.append(elem('p','相同署名字段的器物。身份以原著录为准。'));for(const s of all.filter(s=>s[10]===r[10])){chain(c,r[10],s[0],s[9]||'街巷未录');c.append(btn(short(s[3]),()=>{active=s;current='档案';openItem(s)}))}}
else if(current==='历史流通'){fact(c,'底表关系类型',r[13]);const edges=D.edges[r[0]]||[];if(!edges.length)c.append(elem('p','尚无已配坐标和出处的历史关系。'));for(const e of edges){chain(c,e[1],e[0],e[4]);fact(c,'证据与精度',e[7]);c.append(btn('在地图上查看',()=>{hist=e;$('detail').close();let [x,y]=point(e[3],e[2]),[xx,yy]=point(e[6],e[5]);let width=Math.max(8,Math.abs(x-xx)*1.9,Math.abs(y-yy)*4);setview([(x+xx-width)/2,(y+yy-width*.46)/2,width,width*.46]);$('atlas').scrollIntoView()}))}}
else{chain(c,r[0],'铭文状态',r[6]);fact(c,'录文与释读记录',r[7]);for(const [k,i] of [['制造地',8],['街巷',9],['署名／归属',10],['款识',11],['来源',16]])if(r[i])chain(c,r[0],k,r[i])}}
function openItem(r){active=r;current='档案';$('code').textContent=r[0];$('name').textContent=short(r[3]);if(!$('detail').open)$('detail').showModal();detailed()}
for(const t of ['档案','漆匠关联','历史流通','铭文图谱'])$('tabs').append(btn(t,()=>{current=t;detailed()}));$('close').onclick=()=>$('detail').close();
for(const [id,v] of [['home',[0,0,360,164]],['east',[274,31,55,25]],['europe',[165,20,60,28]]])$(id).onclick=()=>setview(v);
for(const [id,f] of [['zoom',.65],['out',1.5]])$(id).onclick=()=>{let w=Math.min(360,Math.max(2,view[2]*f)),h=w*164/360;setview([view[0]+(view[2]-w)/2,view[1]+(view[3]-h)/2,w,h])};
const eraName={'宋代（未分南北）':'宋（南北宋未分）','元代':'元','宋元（合标）':'宋元（合并著录）','宋元（世纪标）':'宋元时段（按世纪著录）'};
const era=r=>eraName[r[5]]||r[5], region=r=>D.region[r[1]], origin=r=>({'杭州/临安':'杭州（临安）','江西吉安':'吉安','待考/未公布':'待考或未公布'})[r[8]]||r[8];
const originArea=r=>({'杭州/临安':'浙江','温州':'浙江','湖州':'浙江','衢州':'浙江','嘉兴':'浙江','潭州（长沙）':'湖南','常州':'江苏','江西吉安':'江西','公塘（待考）':'历史地名待定位','中国（未指明产区）':'国别著录','未著录':'资料未详','待考/未公布':'资料未详'})[r[8]]||'其他';
const ids=['q','country','province','museum','area','origin','era','kind','status','photo'];
function fill(id,vals){let old=$(id).value;$(id).replaceChildren();options(id,vals);if([...$(id).options].some(o=>o.value===old))$(id).value=old}
function cascade(){let subset=all.filter(r=>!$('country').value||region(r)[0]===$('country').value);fill('province',subset.map(r=>region(r)[1]));fill('museum',subset.filter(r=>!$('province').value||region(r)[1]===$('province').value).map(r=>r[1]));fill('origin',all.filter(r=>!$('area').value||originArea(r)===$('area').value).map(origin))}
function filtered(){let q=$('q').value.trim().toLowerCase();return all.filter(r=>{let vals=[...region(r),r[1],originArea(r),origin(r),era(r),type(r),r[6],D.media[r[0]]?'已有配图':'暂缺配图'];return(!q||[...r,...vals,...meta(r),...Object.values(D.extra[r[0]]||{})].join(' ').toLowerCase().includes(q))&&ids.slice(1).every((id,i)=>!$(id).value||$(id).value===vals[i])})}
function selectMuseum(n){let r=all.find(r=>r[1]===n);$('country').value=region(r)[0];cascade();$('province').value=region(r)[1];cascade();$('museum').value=n;refresh()}
function renderCards(){let list=$('list');list.replaceChildren();for(const r of selection.slice(0,limit)){let b=btn('',()=>openItem(r));b.className='record';let im=D.media[r[0]]?.[0];if(im){let i=elem('img');i.loading='lazy';i.src=im[0];i.alt=short(r[3]);b.append(i)}else{let placeholder=elem('div','暂无配图');placeholder.className='emptyPic';b.append(placeholder)}let v=elem('span');v.append(elem('em',era(r)+'　/　'+type(r)),document.createTextNode(short(r[3]).slice(0,75)),elem('small',r[1]+' · '+r[0]));b.append(v);list.append(b)}if(!selection.length)list.append(elem('p','没有符合条件的记录，可放宽筛选。'));$('more').style.display=selection.length>limit?'block':'none';$('count').textContent='当前 '+selection.length+' 条　/　已显示 '+Math.min(limit,selection.length)+' 条'}
function periodBars(){let counts=new Map;for(let r of selection){let k=era(r);counts.set(k,(counts.get(k)||0)+1)}let box=$('eraBars');box.replaceChildren();for(let k of ['北宋','南宋','宋（南北宋未分）','元','宋元（合并著录）','宋元时段（按世纪著录）']){if(!counts.has(k))continue;let n=counts.get(k),b=btn(k+' · '+n,()=>{$('era').value=k;refresh()});b.style.setProperty('--v',(100*n/selection.length)+'%');box.append(b)}}
function refresh(){hist=null;limit=24;selection=filtered();renderCards();draw();periodBars()}
function detailed(){detail();if(current!=='档案')return;const r=active,c=$('content');let top=elem('div');fact(top,'现藏地',region(r).join(' · ')+' · '+D.loc[r[1]][0]);fact(top,'分类年代',era(r));if(short(r[3])!==r[3])fact(top,'完整器名与附记',r[3]);for(let [k,v] of Object.entries(D.extra[r[0]]||{}))fact(top,k,v);c.prepend(top);let figs=[...c.querySelectorAll('figure')];figs.reverse().forEach(f=>{let i=f.querySelector('img'),cap=f.querySelector('figcaption').textContent;let b=btn('',()=>{$('large').src=i.src;$('large').alt=i.alt;$('credit').textContent=cap;$('zoomPhoto').showModal()});b.setAttribute('aria-label','放大器物图片');i.replaceWith(b);b.append(i);c.prepend(f)})}
let limit=24;
fill('country',all.map(r=>region(r)[0]));fill('area',all.map(originArea));fill('era',all.map(era));fill('kind',all.map(type));fill('status',all.map(r=>r[6]));fill('photo',['已有配图','暂缺配图']);cascade();
for(let id of ids)$(id).addEventListener('input',()=>{if(id==='country'){$('province').value='';$('museum').value=''}if(id==='province')$('museum').value='';if(id==='area')$('origin').value='';cascade();refresh()});
$('more').onclick=()=>{limit+=24;renderCards()};
$('reset').onclick=()=>{for(const id of ids)$(id).value='';cascade();hist=null;view=[0,0,360,164];$('map').setAttribute('viewBox',view.join(' '));refresh()};
const cover=all.find(r=>r[0]==='CN-SHBWG-01')||all[0];if(cover){const m=D.media[cover[0]]?.[0];if(m){const i=elem('img');i.src=m[0];i.alt=short(cover[3]);$('feature').append(i)}const desc=elem('span');desc.append(elem('small','图版选读'),elem('b',short(cover[3])),elem('div',era(cover)+' · '+cover[1]));$('feature').append(desc);$('feature').onclick=()=>openItem(cover)}
for(const [n,title] of [[all.length,'条馆藏记录'],[uniq(all.map(r=>r[1])).length,'家现藏机构'],[uniq(all.map(r=>region(r)[0])).length,'个现藏国家']]){let s=elem('span');s.append(elem('b',n),document.createTextNode(title));$('stats').append(s)}
refresh();

let drag=null;
$('map').addEventListener('pointerdown',e=>{if(view[2]>=360||e.target.closest('[role=button]'))return;let scale=$('map').getScreenCTM().a;drag=[e.clientX,e.clientY,...view,scale];$('map').setPointerCapture(e.pointerId)});
$('map').addEventListener('pointermove',e=>{if(!drag)return;let [x,y,left,top,w,h,scale]=drag;setview([left+(x-e.clientX)/scale,top+(y-e.clientY)/scale,w,h])});
for(let event of ['pointerup','pointercancel'])$('map').addEventListener(event,()=>drag=null);
