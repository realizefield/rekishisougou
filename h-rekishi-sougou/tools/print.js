/* A4表裏プリント（1単元＝1枚。表＝テキスト、裏＝確認テスト、答えは下に上下逆さ）を作る。
   使い方：node tools/print.js 16 [17 …]（番号なしで prints/ の全単元）→ pdf/uNN-print.pdf
   環境：playwright-core（NODE_PATH）、google-chrome、BIZ UDゴシック（FONTS フォルダ）
   原稿は prints/pNN.js：
     figs  … 表の上にならべる画像。"map:0" と書くと units の地図の1つめを使う（figh:高さmm）。
              {view,lab:[[地名,経度,緯度,dx,dy,'start|middle|end',点を打つなら1]]} と書くと自由な地図
     noTl  … 年表からはぶく行の番号(0から)、tb … 使うまとめ表の番号(なしなら [])
     secs  … 本文 {h:見出し, p:[段落], pt:"ここが大事"}。[[語句]] は赤字（全部漢字なら、はじめの1回だけふりがなが付く）
     words … 語群から選ぶ問題 {bank:[語群], it:[[説明,答え]]}
     fig   … 図の問題 {h, it:[[項目,答え]]} に、次のどれか1つを付ける
              svg:自由な図 ／ map:{view:[西,北,東,南], pts:[[記号,経度,緯度]], lab:[[地名,経度,緯度]]} ／ chain:["流れの文〔A〕", …]
     exam  … 試験形式の自作4択 {q, talk:[[話す人,文]], c:[4つ], a:正解の番号(0から), e:短い理由}
   表のまとめ表・年表は units/uNN.js のものを使う。 */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),FONTS=process.env.FONTS||'/home/user/fonts';
const rd=d=>fs.readdirSync(root+'/'+d).filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(root+'/'+d+'/'+f,'utf8')).join('\n');
eval((fs.readFileSync(root+'/data.js','utf8')+'\n'+rd('units')+'\nconst PRINTS={};\n'+rd('prints')).replace(/^const /gm,'var ')+';global.U=UNITS;global.T=TERMS;global.P=PRINTS');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
let seen=new Set();
const key=x=>{const [t,k]=x.split('='),o=T[k||t];if(/^[一-龠々]+$/.test(t)&&o&&/^[ぁ-んー]+$/.test(o.r||'')&&!seen.has(t)){seen.add(t);return `<ruby>${t}<rt>${o.r}</rt></ruby>`}return t};
const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[\[(.+?)\]\]/g,(m,x)=>`<span class="rs">${key(x)}</span>`).replace(/\(\((.+?)\)\)/g,(m,x)=>x.split('=')[0]).replace(/\{([^:{}]+):([^{}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>').replace(/\n/g,'<br>');
const K='アイウエ';
/* 地図（海岸線のデータは app.html のものを使う） */
const app=fs.readFileSync(root+'/app.html','utf8'),LAND=JSON.parse(app.match(/const LAND=(\[.*?\]\]\]);/s)[1]);
function mapSvg(view,pts,lab){const [l,t,rr,b]=view,W=300,my=la=>Math.log(Math.tan(Math.PI/4+la*Math.PI/360))*180/Math.PI,k=W/(rr-l),X=o=>(o-l)*k,Y=a=>(my(t)-my(a))*k,H=Math.round(Y(b));
  const txt=(x,y,s,an,fs,c)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${an}" font-size="${fs}" font-weight="700" fill="${c}" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(s)}</text>`;
  return `<svg class="map" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#e3eff8"/>${LAND.map(g=>`<polygon fill="#f3ead2" stroke="#a89a78" stroke-width=".7" points="${g.map(([o,a])=>X(o).toFixed(1)+','+Y(a).toFixed(1)).join(' ')}"/>`).join('')}${lab.map(([n,o,a,dx,dy,an,dot])=>(dot?`<circle cx="${X(o)}" cy="${Y(a)}" r="3" fill="#d6273a"/>`:'')+txt(X(o)+(dx||0),Y(a)+(dy||0),n,an||'middle',dot?10.5:11.5,dot?'#222':'#777')).join('')}${pts.map(([n,o,a])=>`<circle cx="${X(o)}" cy="${Y(a)}" r="9.5" fill="#2b3f73" stroke="#fff" stroke-width="1.5"/><text x="${X(o)}" y="${Y(a)+4.6}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${n}</text>`).join('')}</svg>`}
const unitMap=m=>mapSvg(m.view,[],m.pts.map(p=>[p.n,p.lon,p.lat,p.a?0:(p.dx||9)*.55,p.a?0:(p.dy==null?5:p.dy)*.55,p.a?'middle':p.anchor||(p.dx<0?'end':'start'),!p.a]));
const right=f=>f.map?mapSvg(f.map.view,f.map.pts,f.map.lab||[]):f.chain?`<div class="chain">${f.chain.map(x=>`<div>${fmt(x)}</div>`).join('<i>↓</i>')}</div>`:f.svg;
const css=`@font-face{font-family:BIZ;src:url(file://${FONTS}/BIZUDGothic-Regular.ttf)}@font-face{font-family:BIZ;src:url(file://${FONTS}/BIZUDGothic-Bold.ttf);font-weight:700}
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:BIZ;color:#222}
.pg{width:210mm;height:297mm;padding:9mm 13mm;overflow:hidden;page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.fit{font-size:11pt;line-height:1.65;height:279mm;display:flex;flex-direction:column;overflow:hidden}
.hd{display:flex;align-items:center;gap:4mm;background:#2b3f73;color:#fff;border-radius:2.5mm;padding:2mm 5mm;font-size:10pt;flex:none}.hd b{font-size:15pt;line-height:1.25}.hd i{font-style:normal;margin-left:auto;white-space:nowrap}.hd span{white-space:nowrap}
.steps{display:flex;flex-wrap:wrap;align-items:center;gap:1mm;margin:2mm 0;font-size:.78em;font-weight:700;line-height:1.5}.steps span{background:#eef1f9;color:#2b3f73;border-radius:1.2mm;padding:.2mm 1.5mm}
.figs{display:flex;gap:4mm;justify-content:center;margin:0 0 2mm}.figs img{height:43mm;width:auto;border:1px solid #ddd;border-radius:2mm}
.fm svg{height:var(--h);border:1px solid #ddd;border-radius:2mm;display:block}.map{border:1px solid #ccc;border-radius:2mm}.chain{text-align:center;font-size:.92em;line-height:1.4}.chain div{border:1.3px solid #2b3f73;border-radius:1.5mm;background:#eef1f9;padding:.15em .5em;font-weight:700}.chain i{font-style:normal;display:block;line-height:1.05;font-size:.8em;color:#2b3f73}
.rs{color:#e0263a;font-weight:700}rt{font-size:.5em;font-weight:400;color:#555}
.cols{columns:2;column-gap:7mm;flex:1;column-fill:auto;min-height:0}.c{margin:0 0 .7em}
h3{break-after:avoid;font-size:1.1em;color:#2b3f73;border-bottom:1.5px solid #2b3f73;margin:0 0 .3em;line-height:1.45}.c p{margin:0 0 .25em;text-indent:1em;break-inside:avoid}
.pt{border-radius:1.5mm;padding:.25em .7em;margin:.35em 0;break-inside:avoid;background:#e6f4ec;border-left:3.5px solid #2f7d5b;line-height:1.5}.pt::before{content:"ここが大事！";font-weight:700;color:#2f7d5b;font-size:.85em;display:block}
table{width:100%;border-collapse:collapse;font-size:.86em;line-height:1.45}.tw{break-inside:avoid;margin:0 0 .8em}td,th{border:1px solid #bbb;padding:.2em .5em;text-align:left;vertical-align:middle;min-width:4.4em}th{background:#eef1f9;color:#2b3f73}.tw td:first-child{white-space:nowrap}.tl td{min-width:0}.tl td:first-child{font-weight:700;color:#2b3f73;white-space:nowrap;text-align:right;width:5.6em}
.nm{display:flex;gap:6mm;font-size:10pt;margin:2.5mm 0 0;justify-content:flex-end;flex:none}.nm span{border-bottom:1px solid #555;padding-right:36mm}.nm span+span{padding-right:20mm}
.g{margin:.7em 0 0}.g h3{border:0;color:#222;margin:0 0 .3em}.g h3 em{font-style:normal;background:#2b3f73;color:#fff;border-radius:1mm;padding:0 .5em;margin-right:.5em}
.bank{border:1.3px solid #2b3f73;border-radius:2mm;padding:.2em .8em;display:flex;flex-wrap:wrap;gap:0 1.5em;justify-content:center}
.it{display:grid;grid-template-columns:1fr 1fr;gap:0 7mm}.it>div,.fq .l>div{border-bottom:1px dotted #bbb;padding:.4em 0 .3em;display:flex;flex-direction:column;justify-content:space-between}u{text-decoration:none;color:#777;font-size:.88em;text-align:right;padding-right:36mm;padding-top:.35em}
.qq{display:flex;gap:.4em}.qq i{font-style:normal;flex:none}
.fq{display:grid;grid-template-columns:1fr 72mm;gap:7mm;align-items:center}.fq td b{white-space:nowrap}.fq svg{width:72mm;display:block;font-family:BIZ}.fq .l>div{flex-direction:row;padding:.45em 0}.fq u{padding-top:0;padding-right:30mm}
.n{margin:0 0 .6em}.n p{margin:0}.talk{border:1px solid #bbb;border-radius:1.5mm;padding:.2em .8em;margin:.25em 0 .25em 2.2em;display:grid;grid-template-columns:auto 1fr;gap:0 .8em;line-height:1.55}.talk b{color:#2b3f73}
.ch{display:grid;grid-template-columns:1fr 1fr;gap:0 5mm;padding-left:2.2em}.ch.lg{grid-template-columns:1fr}
.an{margin-top:auto;flex:none;transform:rotate(180deg);border-top:1px dashed #999;font-size:7.8pt;line-height:1.7;color:#444;padding-top:1mm}.an>span{display:inline-block;margin-right:3.5mm}
.bk{line-height:1.5}.bk .g{margin-top:.5em}.bk .n{margin-bottom:.4em}.bk .nm{margin-top:1.5mm}.bk .an{line-height:1.55}.bk .it>div{padding:.3em 0 .2em}.bk .it u{padding-top:.15em}
.ft{position:absolute;bottom:3.5mm;right:13mm;font-size:7.5pt;color:#999}`;
function pages(u,d){seen=new Set();let n=0,k=0;const ans=[];const hd=t=>`<div class="hd"><span>単元${u.no}</span><b>${fmt(u.title)}</b><i>${t}</i></div>`,ft=`<div class="ft">江原予備校　歴史総合 単元${u.no}</div>`;
  const front=`<section class="pg"><div class="fit" data-min="9">${hd('テキスト')}<div class="steps">${u.flowSteps.map(s=>`<span>${esc(s)}</span>`).join('→')}</div>
   ${(d.figs||[]).length?`<div class="figs">${d.figs.map(f=>f.view?`<div class="fm" style="--h:${d.figh||43}mm">${mapSvg(f.view,[],f.lab)}</div>`:f.startsWith('map:')?`<div class="fm" style="--h:${d.figh||43}mm">${unitMap(u.maps[+f.slice(4)])}</div>`:`<img style="height:${d.figh||43}mm" src="file://${root}/${f}">`).join('')}</div>`:''}<div class="cols">${d.secs.map(s=>`<div class="c"><h3>${esc(s.h)}</h3>${s.p.map(p=>`<p>${fmt(p)}</p>`).join('')}${s.pt?`<div class="pt">${fmt(s.pt)}</div>`:''}</div>`).join('')}
   <div class="tw"><h3>年表</h3><table class="tl">${u.timeline.filter((e,i)=>!(d.noTl||[]).includes(i)).map(e=>`<tr><td>${esc(e.y)}</td><td>${fmt(e.t)}</td></tr>`).join('')}</table></div>
   ${(d.tb||[0]).map(i=>u.tables[i]).map(t=>`<div class="tw"><h3>${esc(t.title)}</h3><table><tr>${t.head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${t.rows.map(r=>`<tr>${r.map(c=>`<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</table></div>`).join('')}</div></div>${ft}</section>`;
  const row=(q,a)=>{ans.push(`(${++n}) ${esc(a)}`);return `<div><span class="qq"><i>(${n})</i><span>${fmt(q)}</span></span><u>答え</u></div>`};
  for(const [,a] of d.words.it)if(!d.words.bank.includes(a))throw Error(`単元${u.no} 語群にない答え：${a}`);
  let b=`<div class="g"><h3><em>${++k}</em>あてはまる語句を、下の語群から選んで書きなさい。</h3><div class="bank">${d.words.bank.map(x=>`<span>${fmt(x)}</span>`).join('')}</div><div class="it">${d.words.it.map(x=>row(...x)).join('')}</div></div>`;
  if(d.fig)b+=`<div class="g"><h3><em>${++k}</em>${fmt(d.fig.h)}</h3><div class="fq"><div class="l">${d.fig.it.map(x=>row(...x)).join('')}</div>${right(d.fig)}</div></div>`;
  b+=`<div class="g"><h3><em>${++k}</em>試験形式の問題です。ア〜エから1つ選びなさい。</h3>${d.exam.map(q=>{if(new Set(q.c).size!==4||!(q.a>=0&&q.a<4))throw Error(`単元${u.no} 選択肢：${q.q}`);ans.push(`(${++n}) ${K[q.a]}（${esc(q.e)}）`);
    return `<div class="n"><p class="qq"><i>(${n})</i><span>${fmt(q.q)}</span></p>${q.talk?`<div class="talk">${q.talk.map(([w,t])=>`<b>${esc(w)}</b><span>${fmt(t)}</span>`).join('')}</div>`:''}<div class="ch ${q.c.some(c=>c.length>21)?'lg':''}">${q.c.map((c,j)=>`<span>${K[j]}　${fmt(c)}</span>`).join('')}</div></div>`}).join('')}</div>`;
  return front+`<section class="pg"><div class="fit bk" data-min="9">${hd('確認テスト')}<div class="nm"><span>名前</span><span>／${n}問</span></div>${b}<div class="an"><b>答え</b>　${ans.map(a=>`<span>${a}</span>`).join('')}</div></div>${ft}</section>`}
(async()=>{const {chromium}=require('playwright-core');const want=process.argv.slice(2).map(Number);
  const br=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});const p=await br.newPage();fs.mkdirSync(root+'/pdf',{recursive:true});
  for(const u of U.filter(u=>P[u.no]&&(!want.length||want.includes(u.no)))){const id='u'+String(u.no).padStart(2,'0'),f=`/tmp/print_${id}.html`;
    fs.writeFileSync(f,`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>歴史総合 単元${u.no} ${u.title}</title><style>${css}</style></head><body>${pages(u,P[u.no])}</body></html>`);
    await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);
    const res=await p.evaluate(()=>[...document.querySelectorAll('.fit')].map(e=>{const c=e.querySelector('.cols');const over=()=>e.scrollHeight>e.clientHeight+1||(c&&c.scrollWidth>c.clientWidth+1);let z=parseFloat(getComputedStyle(e).fontSize)*.75;while(over()&&z>+e.dataset.min){z-=.1;e.style.fontSize=z+'pt'}return z.toFixed(1)+'pt'+(over()?' はみ出し！':'')}));
    await p.pdf({path:`${root}/pdf/${id}-print.pdf`,preferCSSPageSize:true,printBackground:true});console.log(id,res.join(' / '))}
  await br.close()})();
