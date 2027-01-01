/* ===== Category lands: one barren plot of earth per category. Each saved session plants the next spot,
   spiralling out from the middle, and the ground around it turns green. Uses entries, cats and Grove. ===== */
let landCat=localStorage.getItem('dl-land')||localStorage.getItem('dl-lastcat')||'',landZoom=false,landShown=null,landReplay=null;
const spiral=k=>{let x=0,y=0,dx=1,dy=0,len=1,step=0,turn=0;for(let i=0;i<k;i++){x+=dx;y+=dy;if(++step===len){step=0;[dx,dy]=[-dy,dx];if(++turn%2===0)len++}}return[x,y]};
function drawLand(){
  const names=Object.keys(cats).filter(Boolean);if(!names.length)return;
  if(!names.includes(landCat))landCat=names[0];
  const all=Grove.compute(entries,dkey(new Date())).trees,mine=all.filter(t=>t.e.cat===landCat);
  const shown=landReplay===null?mine:mine.slice(0,landReplay);
  const skip=Grove.SKIP.includes(landCat),live=timing&&!skip&&$('#tcat').value===landCat&&landReplay===null;
  const n=Math.max(8,Math.ceil(Math.sqrt(mine.length+1))+1),W=80,H=40,D=34,top=110,width=n*W+40,height=n*H+top+D+30,cx=width/2,mid=Math.floor((n-1)/2);
  const at=(i,j)=>[cx+(i-j)*W/2,top+(i+j)*H/2];
  const spot=k=>{const[x,y]=spiral(k);return[mid+x,mid+y]};
  const planted=new Map(shown.map((t,k)=>[spot(k).join(),{t,k}]));
  const next=spot(shown.length).join();
  const L=at(0,n),R=at(n,0),B=at(n,n),T=at(0,0);
  let ground=`<polygon points="${L} ${B} ${B[0]},${B[1]+D} ${L[0]},${L[1]+D}" fill="#5A3A22"/><polygon points="${B} ${R} ${R[0]},${R[1]+D} ${B[0]},${B[1]+D}" fill="#3F2716"/>`,plants='';
  for(let s=0;s<=2*n-2;s++)for(let i=0;i<n;i++){const j=s-i;if(j<0||j>=n)continue;
    const[x,y]=at(i,j),key=i+','+j,p=planted.get(key),h=Grove.hash(key),odd=(i+j)%2;
    ground+=`<polygon points="${x},${y} ${x+W/2},${y+H/2} ${x},${y+H} ${x-W/2},${y+H/2}" fill="${p?(odd?'#5B9E42':'#66AA4A'):(odd?'#9A7650':'#A4815A')}"/>`;
    if(!p){ // cracks and pebbles on bare earth
      if(h%4===0)ground+=`<path d="M${x-18} ${y+18}l10 4 5 -5 11 7 8 -2M${x-8} ${y+22}l-3 7" fill="none" stroke="#6E5033" stroke-width="1.6"/>`;
      else if(h%7===1)ground+=`<ellipse cx="${x+10}" cy="${y+22}" rx="6" ry="3.5" fill="#7D6A55"/><ellipse cx="${x+2}" cy="${y+26}" rx="3" ry="2" fill="#C3AD8C"/>`;
    }
    const draw=(svg,k,attr)=>`<g ${attr} transform="translate(${x-50*k},${y+H/2+3-112*k}) scale(${k})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`;
    if(p){
      if(p.k===shown.length-1)ground+=`<ellipse cx="${x}" cy="${y+H/2}" rx="32" ry="16" fill="none" stroke="#FFE27A" stroke-width="3"/>`;
      plants+=draw(Grove.svg(p.t.s),[.7,.82,.95,1.12][p.t.tier],`data-i="${p.k}" style="cursor:pointer"`);
    }else if(key===next&&!skip&&landReplay===null){
      ground+=`<ellipse cx="${x}" cy="${y+H/2}" rx="28" ry="14" fill="#6E4A2C" stroke="#FFE27A" stroke-width="2" stroke-dasharray="6 5"/>`;
      if(live)plants+=draw(Grove.growing((Date.now()-t0)/60000),.9,'');
    }
  }
  $('#landTabs').innerHTML=names.map(c=>`<button type="button" class="${c===landCat?'on':''}" data-c="${esc(c)}" style="--c:${col(c)}"><i></i>${esc(c)} <small>${all.filter(t=>t.e.cat===c).length}</small></button>`).join('');
  const tabs=$('#landTabs'),on=tabs.querySelector('.on');
  if(landCat+landZoom!==landShown&&on)tabs.scrollLeft+=on.getBoundingClientRect().left-tabs.getBoundingClientRect().left-(tabs.clientWidth-on.offsetWidth)/2;
  const box=$('#landBox'),key=landCat+landZoom,keep=[box.scrollLeft,box.scrollTop];
  box.classList.toggle('zoom',landZoom);
  box.innerHTML=`<svg viewBox="0 0 ${width} ${height}" style="width:${landZoom?Math.max(100,n*12)+'%':'100%'}" role="img" aria-label="${esc(landCat)} land, ${shown.length} plants">${ground}${plants}</svg>`;
  if(key!==landShown){box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;box.scrollTop=(box.scrollHeight-box.clientHeight)/2;landShown=key}
  else{box.scrollLeft=keep[0];box.scrollTop=keep[1]}
  const mins=mine.reduce((a,t)=>a+t.mins,0);
  $('#landStats').textContent=skip?`${landCat} does not grow plants, so this land stays barren.`:
    mine.length?`${mine.length} plants from ${fmt(mins)}. The gold ring marks the newest; the dashed spot is next.`:`Barren for now. A ${Grove.MIN}-minute ${landCat} session plants the first one in the dashed spot.`;
  $('#landReplay').disabled=mine.length<2;$('#landZoom').textContent=landZoom?'Whole land':'Zoom in';
  $('#landBox').onclick=ev=>{const g=ev.target.closest('[data-i]');if(!g)return;const t=mine[g.dataset.i];
    $('#landStats').textContent=`Plant ${+g.dataset.i+1}: ${t.s.name}, "${t.e.title}", ${fmt(t.e.mins)} on ${t.e.date} at ${t.e.start}`};
}
let replayT=null;
const stopReplay=()=>{clearInterval(replayT);landReplay=null};
function pickLand(c){stopReplay();landCat=c;localStorage.setItem('dl-land',c);drawLand()}
$('#landTabs').onclick=e=>{const b=e.target.closest('[data-c]');if(b)pickLand(b.dataset.c)};
$('#landZoom').onclick=()=>{landZoom=!landZoom;drawLand()};
$('#landReplay').onclick=()=>{ // watch the land fill up from bare, oldest plant first
  stopReplay();const total=Grove.compute(entries,dkey(new Date())).trees.filter(t=>t.e.cat===landCat).length,by=Math.max(1,Math.ceil(total/50));
  landReplay=0;drawLand();
  replayT=setInterval(()=>{landReplay+=by;if(landReplay>=total)stopReplay();drawLand()},120);
};
