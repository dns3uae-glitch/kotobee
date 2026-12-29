// سجل اللاعب: الحفظ في ثلاث خانات، النقاط والسلاسل والنجوم والرتب والتطويرات والأوسمة وتحدي اليوم
(function(){
'use strict';
const K=window.K,$=i=>document.getElementById(i),NL=8;
const SET=['q','snd','sens','hard','inv','vib','film','slot','gd'];
const base=()=>({v:3,best:Array(NL).fill(0),star:Array(NL).fill(0),pts:Array(NL).fill(0),tm:Array(NL).fill(0),open:1,seen:0,wind:0,morale:0,prep:0,books:0,sw:0,raid:0,xp:0,up:{hp:0,sp:0,sh:0,mv:0,sl:0},bd:{},mid:null,mids:{},fails:Array(NL).fill(0),end:0,endP:0,day:{},st:{k:0,sv:0,sk:0,pr:0,rp:0,t:0},at:0});
const S=K.S={q:'low',snd:true,sens:1,hard:false,inv:false,vib:true,film:true,slot:0,gd:true};const M=K.M={S,NL};
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const okN=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
// قراءة آمنة: أي قيمة ناقصة أو تالفة تعود إلى الأصل
const okM=v=>v&&typeof v==='object'&&Number.isInteger(v.ch)&&v.ch>=0&&v.ch<NL&&Number.isInteger(v.ph)&&v.ph>=0&&v.ph<=[12,5,4,2,1,2,1,7][v.ch]&&okN(v.sc,-1)>=0&&okN(v.t,-1)>=0;
const clean=d=>{const b=base();if(!d||typeof d!=='object')return b;for(const k in b){const v=d[k];if(v===undefined||v===null)continue;if(Array.isArray(b[k])){if(Array.isArray(v))b[k]=b[k].map((z,i)=>Math.max(0,okN(v[i],0)))}else if(typeof b[k]==='number')b[k]=Math.max(0,okN(v,b[k]));else if(k==='mid'){if(okM(v))b.mid=v}else if(k==='mids'){for(const q in v)if(okM(v[q])&&v[q].ch===+q)b.mids[q]=v[q]}else if(typeof v==='object'){for(const q in v)if(typeof v[q]==='number'||typeof v[q]==='string'||v[q]===true)b[k][q]=v[q]}}b.open=Math.min(NL,Math.max(1,b.open));for(const k in b.up)b.up[k]=Math.min(3,okN(b.up[k],0)|0);if(b.mid&&!b.mids[b.mid.ch])b.mids[b.mid.ch]=b.mid;return b};
M.load=low=>{S.q=low?'low':'high';const o=rd('kfk1507')||{};for(const k of SET)if(o[k]!==undefined&&typeof o[k]===typeof S[k])S[k]=o[k];S.slot=Math.min(2,Math.max(0,S.slot|0));let d=rd('kfk1507s'+S.slot);
 // ترقية سجل النسخة السابقة: أضيفت مرحلة بعد الثانية ومرحلة أخيرة
 if(!d&&Array.isArray(o.best)&&S.slot===0){const m=[0,1,3,4,5,6];d=base();o.best.forEach((v,i)=>{if(m[i]!==undefined)d.best[m[i]]=v});const up=n=>n>=3?n+1:n;d.open=up(o.open||1);d.seen=up(o.seen||0);d.wind=o.wind||0;d.morale=o.morale||0;d.books=o.books||0;for(let i=0;i<d.seen;i++)d.star[i]=1}
 Object.assign(S,clean(d))};
M.save=()=>{const s={},d={};for(const k of SET)s[k]=S[k];for(const k in base())d[k]=S[k];d.at=S.at=Date.now();M.ok=wr('kfk1507',s)&&wr('kfk1507s'+S.slot,d);return M.ok};
M.slot=n=>{M.save();S.slot=n;Object.assign(S,clean(rd('kfk1507s'+n)));M.save()};
M.wipe=n=>{if(n===S.slot){Object.assign(S,base());M.save()}else try{localStorage.removeItem('kfk1507s'+n)}catch(e){}};
M.code=()=>{const d={};for(const k in base())d[k]=S[k];const j=JSON.stringify(d);let h=7;for(const c of j)h=(h*31+c.charCodeAt(0))>>>0;return'KFK3.'+btoa(unescape(encodeURIComponent(j)))+'.'+h.toString(36)};
M.uncode=t=>{try{const m=/KFK3\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)/.exec(t.replace(/\s/g,''));if(!m)return false;const j=decodeURIComponent(escape(atob(m[1])));let h=7;for(const c of j)h=(h*31+c.charCodeAt(0))>>>0;if(h.toString(36)!==m[2])return false;Object.assign(S,clean(JSON.parse(j)));M.save();return true}catch(e){return false}};
/* صيغة العدد */
M.cnt=(n,a,b,c,d)=>n===1?a:n===2?b:n%100>=3&&n%100<=10?n+' '+c:n+' '+d;
/* الرتب */
const RK=[[0,'ناشئ'],[5000,'بحّار'],[15000,'رامي رمح'],[30000,'حارس السور'],[52000,'فارس'],[82000,'نوخذة'],[125000,'حامي الباب'],[190000,'سيف خورفكان'],[300000,'أسطورة الساحل']];M.RK=RK;
M.rank=x=>{let i=0;while(i<RK.length-1&&x>=RK[i+1][0])i++;return i};
M.free=()=>M.rank(S.xp)+S.star.reduce((a,b)=>a+(b>=3?1:0),0)-Object.values(S.up).reduce((a,b)=>a+b,0);
const UP=[['hp','التحمّل','صحة أعلى في كل المراحل'],['sp','الرمح','ضربة أقوى وحجارة أثقل'],['sh','الترس','صدّ أمتن وفرصة أوسع للصد المتقن'],['mv','الخفّة','حركة أسرع ومراوغة أقرب'],['sl','السنبوق والخيل','شراع وعدو يعودان أسرع، وبدن أصلب']];M.UP=UP;
/* الأوسمة */
const BD=[['first','أول الخبر','أوصلت الخبر إلى خورفكان'],['dry','ألواح جافة','أكملت سباق السنبوق دون أي خرق'],['fire','سهم من نار','أحرقت 5 مراكب مطاردة'],['fix','نجّار البحر','أصلحت 10 خروق أو حرائق'],['all8','لم يبقَ أحد','أخرجت العائلات الثماني كلها'],['drum','نبض المدينة','أيقظت الطبول الثلاثة'],['trap','ليلة بلا نوم','أكملت كل التحصينات'],['gate','الباب لا يُكسر','أنهيت معركة الباب والباب فوق 80%'],['duel','مبارز','هزمت القبطان'],['parry','يد الترس','20 صداً متقناً'],['rock','غضب الجبل','أصبت 3 جنود بصخرة واحدة'],['guns','صمت المدافع','أسكتّ مدافع الجبل'],['rider','فارس الوادي','أنقذت 14 في عودة الفرسان'],['ghost','ظل في الليل','خرجت من المدينة دون أن تُكشف'],['book','حافظ الكتب','أنقذت المخطوطات الخمس'],['storm','ابن العاصفة','بلغت هرمز'],['combo','سلسلة من عشرة','عشر ضربات متتالية'],['k100','مئة مواجهة','هزمت 100 جندي'],['wave10','المرابط','صمدت 10 موجات في الرباط'],['star','نجوم الخليج','جمعت 24 نجمة']];M.BD=BD;
M.badge=k=>{if(S.bd[k])return;S.bd[k]=1;const b=BD.find(b=>b[0]===k);if(b){toast('وسام جديد: '+b[1],b[2]);K.A.sfx('good')}M.save()};
let tt=0;const toast=(a,b)=>{const e=$('toast');if(!e)return;e.innerHTML='';const x=document.createElement('b');x.textContent=a;e.append(x,b||'');e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3600)};M.toast=toast;
/* النقاط أثناء اللعب */
const G_=()=>K.G;const pops=[];
M.reset=(sc=0)=>{Object.assign(G_(),{score:sc,combo:0,cbt:0,mxc:0,log:{}});hudS()};
const hudS=()=>{const G=G_();$('sc').textContent=String(G.score||0);const m=M.mul();$('cb').textContent=G.combo>1?`سلسلة ${G.combo} ×${m}`:'';$('cb').classList.toggle('on',G.combo>1)};
M.mul=()=>{const c=G_().combo;return c>=12?4:c>=7?3:c>=3?2:1};
M.pt=(n,why,o={})=>{const G=G_();if(G.state!=='play'&&!o.force)return 0;if(o.chain){G.combo++;G.cbt=5;G.mxc=Math.max(G.mxc,G.combo);if(G.combo>=10)M.badge('combo')}const v=Math.round(n*(o.flat?1:M.mul())*(S.hard?1.25:1));G.score+=v;const L=G.log[why]||(G.log[why]=[0,0]);L[0]++;L[1]+=v;hudS();if(!o.q){const e=document.createElement('div');e.className='pop'+(v>=300?' big':'');e.textContent='+'+v+' '+why;$('pops').append(e);pops.push(e);if(pops.length>4){const q=pops.shift();q.remove()}setTimeout(()=>{e.remove();const i=pops.indexOf(e);if(i>=0)pops.splice(i,1)},1500)}return v};
M.break=()=>{const G=G_();if(G.combo){G.combo=0;G.cbt=0;hudS()}};
M.tick=dt=>{const G=G_();if(G.combo>0){G.cbt-=dt;$('cbar').style.width=Math.max(0,G.cbt/5*100)+'%';if(G.cbt<=0){G.combo=0;hudS()}}else $('cbar').style.width='0';S.st.t+=dt};
M.stars=n=>'<span class="st">'+[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')+'</span>';
/* تحدي اليوم */
M.today=()=>{const d=new Date,k=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();let s=k%2147483647;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<5;i++)r();const T=[['ليل دامس','تدور المعركة ليلاً',{night:1}],['بلا ترس','لا ترس معك اليوم',{nosh:1}],['موجات سريعة','تتقارب الموجات',{fast:1}],['رماة','نصف المهاجمين رماة سهام',{bows:1}],['سماء من نار','قذائف أكثر على الساحة',{rain:1}],['ضربة ثقيلة','ضررك مضاعف وصحتك نصف',{glass:1}]];const a=r()*6|0,b=(a+1+(r()*5|0))%6;return{k,t:[T[a],T[b]],mod:{...T[a][2],...T[b][2]},goal:Math.round((5+r()*3))}};
/* شاشة السجل */
const fmt=s=>{s=Math.round(s);const h=s/3600|0,m=(s%3600)/60|0;return h?h+' س '+m+' د':m+' د'};
let tab='up';
M.screen=()=>{const r=M.rank(S.xp),n=RK[r+1],pc=n?(S.xp-RK[r][0])/(n[0]-RK[r][0])*100:100,ts=S.star.reduce((a,b)=>a+b,0);
 $('rk').innerHTML=`<b>${RK[r][1]}</b><span>${S.xp} نقطة خبرة${n?'، والرتبة التالية «'+n[1]+'» عند '+n[0]:''}</span><div class="bar"><i style="width:${pc}%"></i></div><div class="stt"><span><b>${ts}</b>نجمة من 24</span><span><b>${S.best.reduce((a,b)=>a+b,0)}</b>شخصاً أنقذتهم</span><span><b>${S.st.k}</b>جندياً هزمت</span><span><b>${fmt(S.st.t)}</b>مدة اللعب</span></div>`;
 for(const b of document.querySelectorAll('#tabs button'))b.classList.toggle('sel',b.dataset.t===tab);const f=M.free();
 if(tab==='up')$('pane').innerHTML=`<p>${f>0?'لديك '+M.cnt(f,'نقطة تطوير واحدة','نقطتا تطوير','نقاط تطوير','نقطة تطوير')+'. اختر ما تقوّيه.':'كل رتبة جديدة وكل مرحلة بثلاث نجوم تمنحك نقطة تطوير.'}</p>`+UP.map(u=>`<div class="set"><span><b>${u[1]}</b> ${'●'.repeat(S.up[u[0]])+'○'.repeat(3-S.up[u[0]])}<small>${u[2]}</small></span><button class="btn" data-u="${u[0]}" ${f>0&&S.up[u[0]]<3?'':'disabled'}>${S.up[u[0]]<3?'طوّر':'مكتمل'}</button></div>`).join('');
 else if(tab==='bd')$('pane').innerHTML='<div class="bds">'+BD.map(b=>`<div class="${S.bd[b[0]]?'on':''}"><b>${b[1]}</b><small>${b[2]}</small></div>`).join('')+'</div>';
 else{$('pane').innerHTML='<p>تُحفظ اللعبة وحدها عند كل نقطة حفظ داخل المرحلة وعند نهايتها. لديك ثلاث خانات منفصلة.</p>'+[0,1,2].map(i=>{const d=i===S.slot?S:clean(rd('kfk1507s'+i)),e=!d.at&&i!==S.slot;return`<div class="set"><span><b>الخانة ${i+1}${i===S.slot?'، المستخدمة الآن':''}</b><small>${e?'فارغة':RK[M.rank(d.xp)][1]+'، '+M.cnt(d.star.reduce((a,b)=>a+b,0),'نجمة واحدة','نجمتان','نجوم','نجمة')+'، '+(d.at?new Date(d.at).toLocaleDateString('ar-AE-u-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}):'لم تُحفظ بعد')}</small></span><span class="two">${i===S.slot?'':`<button class="btn" data-s="${i}">استخدمها</button>`}${e?'':`<button class="btn g" data-w="${i}">امسح</button>`}</span></div>`}).join('')+`<h3>نقل اللعبة إلى جهاز آخر</h3><p>انسخ الرمز واحتفظ به، ثم الصقه في الجهاز الثاني.</p><textarea id="code" rows="3" spellcheck="false" dir="ltr" aria-label="رمز الحفظ"></textarea><div class="row"><button class="btn" id="cget">أنشئ الرمز</button><button class="btn g" id="cput">استعد من الرمز</button></div><p id="cmsg" role="status"></p>`}};
M.bind=()=>{$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;K.A.sfx('tap');M.screen()}});
 $('pane').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;K.A.sfx('tap');if(b.dataset.u){if(M.free()>0&&S.up[b.dataset.u]<3){S.up[b.dataset.u]++;M.save();K.A.sfx('good');M.screen()}}else if(b.dataset.s){M.slot(+b.dataset.s);M.screen()}else if(b.dataset.w){if(b.dataset.c){M.wipe(+b.dataset.w);M.screen()}else{b.dataset.c=1;b.textContent='اضغط للتأكيد';b.classList.add('p');setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='امسح';b.classList.remove('p')}},3500)}}
  else if(b.id==='cget'){const t=$('code');t.value=M.code();t.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.value).then(()=>{$('cmsg')&&($('cmsg').textContent='نُسخ الرمز.')}).catch(()=>{});$('cmsg').textContent=ok?'نُسخ الرمز.':'حدد الرمز وانسخه.'}
  else if(b.id==='cput'){const ok=M.uncode($('code').value);if(ok)M.screen();$('cmsg').textContent=ok?'استُعيدت اللعبة في الخانة '+(S.slot+1)+'.':'الرمز غير صحيح أو ناقص. لم يتغير شيء.'}})};
})();
