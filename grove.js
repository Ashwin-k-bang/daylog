/* ===== Daylog Grove: every saved session grows a tree.
   Nothing new is stored or synced: the whole grove is worked out from your entries,
   so all devices show the same one. All tree art is drawn here as SVG. ===== */
const Grove=(()=>{
  /* ---- rules: edit these ---- */
  const SKIP=['Timepass'];   // categories that do not grow trees
  const MIN=10;              // shortest session (minutes) that grows a tree
  const CAP=240;             // one session counts at most this much (a forgotten timer is not 80 hours of focus)
  const GOAL=240;            // daily goal in minutes
  const TIERS=[{min:MIN,name:'Bloom'},{min:25,name:'Young tree'},{min:50,name:'Great tree'},{min:90,name:'Ancient'}];
  /* name, tier, total hours needed to unlock, shape, colours dark/mid/light, extra colour */
  const SPECIES=[
    ['Marigold Puff',0,0,'flower','#B45309','#F59E0B','#FDE68A','#7C2D12'],
    ['Foxfire Caps',0,10,'shroom','#9A3412','#EA580C','#FDBA74','#FFF7ED'],
    ['Bluebell Drift',0,60,'bells','#3730A3','#6366F1','#C7D2FE','#EEF2FF'],
    ['Moonwort',0,200,'flower','#0E7490','#22D3EE','#ECFEFF','#FDE047'],
    ['Fern Sprig',1,0,'round','#166534','#22A04B','#86EFAC',''],
    ['Pine Lantern',1,5,'pine','#064E3B','#0F8A66','#6EE7B7','#FDE68A'],
    ['Peach Cloud',1,30,'round','#BE5A38','#FB923C','#FED7AA','#FFF1E6'],
    ['Dune Cactus',1,120,'cactus','#3F6212','#65A30D','#BEF264','#F472B6'],
    ['Amber Oak',2,0,'oak','#92400E','#D97706','#FCD34D',''],
    ['Rose Canopy',2,25,'oak','#9D174D','#EC4899','#FBCFE8','#FFF1F7'],
    ['Rain Willow',2,80,'willow','#115E59','#14B8A6','#99F6E4',''],
    ['Sunset Palm',2,150,'palm','#3F6212','#84CC16','#D9F99D','#F97316'],
    ['Emberwood',3,0,'tall','#7F1D1D','#DC2626','#FCA5A5','#FDE047'],
    ['Violet Elder',3,50,'willow','#4C1D95','#8B5CF6','#DDD6FE','#FDE68A'],
    ['Frost Spire',3,250,'pine','#1E3A8A','#3B82F6','#DBEAFE','#FFFFFF'],
    ['Sun Crown',3,450,'crystal','#B45309','#FBBF24','#FEF9C3','#FFFFFF'],
  ].map(([name,tier,need,shape,d,m,l,x])=>({name,tier,need,shape,d,m,l,x}));

  const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
  const tierOf=m=>TIERS.reduce((t,x,i)=>m>=x.min?i:t,0);

  /* ---- art ---- */
  const C=(x,y,r,f,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o?` opacity="${o}"`:''}/>`;
  const P=(d,f,s,w)=>`<path d="${d}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
  const trunk=(h,w)=>P(`M${50-w} 112Q${50-w/2} ${112-h/2} ${50-w/2} ${112-h}H${50+w/2}Q${50+w/2} ${112-h/2} ${50+w} 112Z`,'#7A4A2A')+P(`M50 ${112-h}Q52 ${112-h/2} ${50+w} 112H50Z`,'#5C3520');
  const clump=(s,x,y,r)=>C(x,y+r*.12,r,s.d)+C(x-r*.08,y-r*.08,r*.86,s.m)+C(x-r*.32,y-r*.34,r*.38,s.l,.75);
  const dots=(s,pts,r)=>pts.map(([x,y])=>C(x,y,r,s.x)).join('');
  const ART={
    round:s=>trunk(34,6)+clump(s,34,72,17)+clump(s,66,72,17)+clump(s,50,56,23)+(s.x?dots(s,[[40,52],[61,62],[33,74],[68,76],[52,70]],2.6):''),
    oak:s=>trunk(48,8)+P('M50 76L33 60M50 72L68 56','', '#6B3F22',4)+clump(s,27,58,18)+clump(s,73,56,19)+clump(s,39,40,21)+clump(s,63,36,20)+clump(s,51,58,18)+(s.x?dots(s,[[30,52],[46,32],[70,46],[58,58],[22,64],[64,28],[42,56]],2.4):''),
    pine:s=>trunk(22,6)+[[94,34],[74,29],[55,23],[37,17]].map(([y,w])=>P(`M50 ${y-30}Q${50+w*.5} ${y-8} ${50+w} ${y}Q50 ${y+9} ${50-w} ${y}Q${50-w*.5} ${y-8} 50 ${y-30}Z`,s.m)+P(`M50 ${y-30}Q${50+w*.5} ${y-8} ${50+w} ${y}Q${50+w*.5} ${y+5} 50 ${y+4.5}Z`,s.d)+P(`M50 ${y-25}Q${50-w*.3} ${y-12} ${50-w*.6} ${y-3}`,'',s.l,3)).join('')+dots(s,[[34,90],[64,72],[42,52],[57,34]],3)+C(50,8,4,s.x),
    willow:s=>trunk(52,8)+clump(s,50,46,27)+[16,25,34,43,57,66,75,84].map((x,i)=>{const y=46+Math.abs(50-x)*.25,e=92-(i%3)*8;return P(`M${x} ${y-12}Q${x+(x<50?-6:6)} ${y+12} ${x+(x<50?-2:2)} ${e}`,'',i%2?s.m:s.d,4.5)}).join('')+clump(s,50,36,20)+(s.x?dots(s,[[24,70],[76,66],[40,50],[62,30],[34,34]],2.6):''),
    tall:s=>trunk(52,9)+P('M41 112Q45 104 46 96M59 112Q55 104 54 96','','#5C3520',4)+clump(s,33,62,17)+clump(s,68,60,18)+clump(s,50,50,24)+clump(s,38,32,16)+clump(s,63,30,15)+clump(s,50,18,14)+dots(s,[[30,40],[72,42],[50,6],[44,58],[66,70],[24,60]],2.8),
    palm:s=>P('M46 112Q42 78 55 46','','#8A5A30',8)+P('M46 112Q42 78 55 46','','#B07B45',3)+[[14,58],[18,28],[40,14],[72,14],[92,32],[90,62]].map(([x,y],i)=>P(`M55 46Q${(55+x)/2} ${Math.min(y,46)-18} ${x} ${y}Q${(55+x)/2} ${Math.min(y,46)+2} 55 46Z`,i%2?s.m:s.d)+P(`M55 46Q${(55+x)/2} ${Math.min(y,46)-10} ${x} ${y}`,'',s.l,1.5)).join('')+dots(s,[[50,50],[59,52],[55,57]],5),
    cactus:s=>[['M50 112V42',18],['M50 82H30V62',11],['M50 70H70V48',11]].map(([d,w])=>P(d,'',s.d,w)+P(d,'',s.m,w-4)).join('')+P('M47 104V46','',s.l,2.5)+dots(s,[[50,32],[30,55],[70,41]],5.5)+C(50,32,2,'#FDE047'),
    flower:s=>[[30,90,.7],[70,94,.62],[50,70,1]].map(([x,y,k])=>P(`M50 112Q${x} ${y+20} ${x} ${y}`,'','#3F7D32',3)+P(`M${x} ${y+18}q-12 -8 -16 2q10 6 16 -2`,'#4D9A3B')+Array.from({length:8},(_,i)=>`<ellipse cx="${x}" cy="${y-11*k}" rx="${6*k}" ry="${12*k}" fill="${i%2?s.m:s.l}" transform="rotate(${i*45} ${x} ${y})"/>`).join('')+C(x,y,7*k,s.d)+C(x-2*k,y-2*k,2.5*k,s.x)).join(''),
    shroom:s=>[[28,96,.6],[74,100,.5],[50,80,1]].map(([x,y,k])=>P(`M${x-7*k} 112Q${x-4*k} ${y} ${x-5*k} ${y}H${x+5*k}Q${x+4*k} ${y} ${x+7*k} 112Z`,'#F5E6CF')+P(`M${x-27*k} ${y+2}Q${x-24*k} ${y-30*k} ${x} ${y-30*k}Q${x+24*k} ${y-30*k} ${x+27*k} ${y+2}Q${x} ${y+9*k} ${x-27*k} ${y+2}Z`,s.m)+P(`M${x-27*k} ${y+2}Q${x} ${y+9*k} ${x+27*k} ${y+2}Q${x} ${y-4*k} ${x-27*k} ${y+2}Z`,s.d)+C(x-11*k,y-16*k,4.5*k,s.x)+C(x+9*k,y-22*k,3*k,s.x)+C(x+14*k,y-8*k,3.5*k,s.x)).join(''),
    bells:s=>[[30,62,-1],[52,48,1],[70,70,1]].map(([x,y,f])=>P(`M50 112Q${x-f*14} ${y+14} ${x} ${y}q${f*10} -6 ${f*15} 8`,'','#3F7D32',3)+[[f*15,8],[f*3,-2]].map(([a,b])=>P(`M${x+a-8} ${y+b+14}Q${x+a-7} ${y+b} ${x+a} ${y+b}Q${x+a+7} ${y+b} ${x+a+8} ${y+b+14}l-4 -3-4 4-4 -4Z`,s.m)+C(x+a-3,y+b+6,2,s.l)).join('')).join('')+P('M50 112q-18 -6 -24 -22q18 2 24 22q6 -20 24 -24q-6 18 -24 24','#4D9A3B'),
    crystal:s=>trunk(46,9)+[[50,40,22,34],[28,56,14,22],[73,54,15,24],[37,28,11,18],[64,26,11,19],[50,70,12,16]].map(([x,y,w,h])=>P(`M${x} ${y-h}L${x+w} ${y}L${x} ${y+h*.6}L${x-w} ${y}Z`,s.m)+P(`M${x} ${y-h}L${x+w} ${y}L${x} ${y+h*.6}Z`,s.d)+P(`M${x} ${y-h}L${x-w*.45} ${y}L${x} ${y+h*.25}Z`,s.l)).join('')+dots(s,[[18,30],[84,28],[50,3],[86,74],[14,76]],1.8),
  };
  const SEEDLING=[ // growth stages shown while the timer runs
    C(50,106,6,'#A16207')+P('M50 101q1 -6 6 -8','','#65A30D',3),
    P('M50 112V92','','#4D7C0F',3.5)+P('M50 96q-18 2 -20 -14q17 -1 20 14q2 -18 21 -18q-2 18 -21 18','#84CC16'),
    trunk(30,4)+clump({d:'#166534',m:'#22A04B',l:'#86EFAC'},50,72,17),
  ];
  const wrap=(inner,cls,label)=>`<svg class="${cls||'tree'}" viewBox="0 0 100 120" role="img" aria-label="${label||'tree'}"><ellipse cx="50" cy="112" rx="25" ry="6" fill="#000" opacity=".22"/>${inner}</svg>`;
  const svg=(s,cls)=>wrap(ART[s.shape](s),cls,s.name);
  const growing=(min,cls)=>wrap(SEEDLING[min<3?0:min<MIN?1:2],cls,'growing tree');

  /* ---- engine: replay history in order ---- */
  const dayNum=k=>{const[y,m,d]=k.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5};
  function compute(entries,today){
    const list=entries.filter(e=>!e.del&&!SKIP.includes(e.cat)&&e.mins>=MIN).sort((a,b)=>(a.date+a.start+a.id).localeCompare(b.date+b.start+b.id));
    let total=0;const trees=[],byDay={};
    for(const e of list){
      const mins=Math.min(e.mins,CAP),tier=tierOf(mins);total+=mins;
      const pool=SPECIES.filter(s=>s.tier===tier&&s.need*60<=total);
      trees.push({e,mins,tier,s:pool[hash(e.id)%pool.length]});
      byDay[e.date]=(byDay[e.date]||0)+mins;
    }
    const days=Object.keys(byDay).sort();let best=0,run=0,prev=null;
    for(const k of days){const n=dayNum(k);run=prev!==null&&n===prev+1?run+1:1;prev=n;best=Math.max(best,run)}
    const streak=prev!==null&&dayNum(today)-prev<=1?run:0;   // today may still be empty without breaking it
    const goals=days.filter(k=>byDay[k]>=GOAL).length;
    const got=new Set(trees.map(t=>t.s.name));
    const B=(icon,name,how,have,need)=>({icon,name,how,have:Math.min(have,need),need,done:have>=need});
    const badges=[
      B('🌱','First root','Grow your first tree',trees.length,1),
      B('🔥','Warm streak','3 days in a row',best,3),
      B('⚡','Full week','7 days in a row',best,7),
      B('🏔️','Unbroken month','30 days in a row',best,30),
      B('🎯','Goal getter','Reach the daily goal once',goals,1),
      B('🏆','Goal habit','Reach the daily goal 25 times',goals,25),
      B('🌳','Small wood','Grow 100 trees',trees.length,100),
      B('🌲','Deep forest','Grow 500 trees',trees.length,500),
      B('⏳','Century','100 focus hours',Math.floor(total/60),100),
      B('👑','Five hundred','500 focus hours',Math.floor(total/60),500),
      B('🦉','Deep diver','10 sessions of 90 minutes or more',trees.filter(t=>t.tier===3).length,10),
      B('📚','Collector','Grow every kind of tree',got.size,SPECIES.length),
    ];
    const next=SPECIES.filter(s=>s.need*60>total).sort((a,b)=>a.need-b.need)[0]||null;
    return{trees,total,byDay,today:byDay[today]||0,streak,best,goals,badges,got,next};
  }
  return{compute,svg,growing,SPECIES,TIERS,SKIP,MIN,CAP,GOAL,hash};
})();
