/* VOICEVOX（四国めたん ノーマル id=2）で各カードの読み上げ音声を作る。
   使い方：VOICEVOXエンジンを localhost:50021 で起動して `node tools/gen-audio.js`
   すでにある音声で、文が変わっていないものは作り直さない（audio/manifest.json で管理）。 */
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const root=path.join(__dirname,'..');
const ud=fs.readdirSync(root+'/units').filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(root+'/units/'+f,'utf8')).join('\n');
eval((fs.readFileSync(root+'/data.js','utf8')+'\n'+ud).replace(/^const /gm,'var ')+';global.T=TERMS;global.U=UNITS');
const strip=s=>s.replace(/\{([^:{}]+):[^{}]+\}/g,"$1").replace(/\*\*/g,"");
/* 読みまちがいの直し（音声だけに使う。左から右へ、上から順に置きかえる） */
const YOMI=[[/綿製品 英、印 /,"綿製品 イギリスからインド "],[/アヘン 印、清 /,"アヘン インドからしん "],[/茶 清、英 /,"茶 しんからイギリス "],
  [/独・墺・伊/g,"ドイツ・オーストリア・イタリア"],[/英・仏・露/g,"イギリス・フランス・ロシア"],[/露・独・仏/g,"ロシア・ドイツ・フランス"],[/独・伊・日/g,"ドイツ・イタリア・日本"],[/英・仏は/g,"イギリス・フランスは"],[/英仏 対 清/g,"イギリスとフランス、対、しん"],
  [/。米は、/g,"。アメリカは、"],[/米の値段/g,"こめの値段"],[/米や/g,"こめや"],[/ 米 /g," こめ "],[/米騒動/g,"こめそうどう"],[/日米あわせて/g,"にちべい、あわせて"],
  [/扶清滅洋/g,"ふしんめつよう"],[/清仏/g,"しんふつ"],[/(^|[^日])清(?![潔算])/g,"$1しん"],
  [/公行/g,"こうこう"],[/林則徐/g,"りんそくじょ"],[/滅満興漢/g,"めつまんこうかん"],[/郷勇/g,"きょうゆう"],[/曽国藩/g,"そうこくはん"],[/李鴻章/g,"りこうしょう"],[/中体西用/g,"ちゅうたいせいよう"],[/天朝田畝制度/g,"てんちょうでんぽせいど"],
  [/漢人/g,"かんじん"],[/東学/g,"とうがく"],[/は義和団/g,"は、ぎわだん"],[/義和団/g,"ぎわだん"],[/明・/g,"みん・"],[/乾隆帝/g,"けんりゅうてい"],[/武昌/g,"ぶしょう"],[/光緒帝/g,"こうしょてい"],[/宣統帝/g,"せんとうてい"],[/戊戌/g,"ぼじゅつ"],[/西太后/g,"せいたいこう"],
  [/異国船打払令/g,"、いこくせんうちはらいれい"],[/箱館/g,"函館"],[/大連/g,"だいれん"],[/遼東半島/g,"りょうとうはんとう"],[/南満州/g,"みなみまんしゅう"],[/三国/g,"さんごく"],[/工女/g,"こうじょ"],[/総力戦/g,"そうりょくせん"],[/陸奥は/g,"むつは"],
  [/三・一/g,"さん、いち、"],[/五・四/g,"ごし"],[/五・一五/g,"ごいちご"],[/二・二六/g,"ににろく"],[/年平均/g,"ねんへいきん"],[/国中/g,"くにじゅう"],[/国王の妃/g,"国王のきさき"],[/たまふ/g,"たもう"],[/戦い続け/g,"たたかいつづけ"],[/親とはなれ/g,"親と離れ"],
  [/はいとうれい/g,"廃刀令"],[/ちょうへいれい/g,"徴兵令"],[/はーぐみっしじけん/g,"ハーグ密使事件"],[/まかーとにー/g,"マカートニー"],[/れざのふ/g,"レザノフ"],[/すらう゛/g,"スラブ"],[/ぱん、げるまん/g,"パン、ゲルマン"],[/べるりんのかべ/g,"ベルリンのかべ"],[/みっどうぇー/g,"ミッドウェー"],[/みゅんへん/g,"ミュンヘン"],[/はる、のーと/g,"ハル、ノート"]];
/* ↓ app.html の sayText / sentences と同じ処理 */
function sayText(x){return x.replace(/\[\[(.+?)\]\]/g,(m,a)=>{const [t,k]=a.split("=");const key=k||strip(t);return T[key]&&!k&&strip(t)===key?T[key].r:t})
   .replace(/\(\((.+?)\)\)/g,(m,a)=>a.split("=")[0]).replace(/\{([^:{}]+):([^{}]+)\}/g,"$2").replace(/\*\*/g,"").replace(/→/g,"、").replace(/[＝=]/g,"は、").replace(/[「」『』（）()]/g," ")}
function sentences(s){const out=[];const push=(txt,label)=>{(txt.match(/[^。！？]+[。！？]?/g)||[]).forEach((x,i)=>{if(x.trim())out.push({t:x.trim(),label:i===0?label:""})})};
  s.p.forEach(p=>push(p,""));if(s.point)push(s.point,"つながりポイント");if(s.exam)push(s.exam,"テストに出る");return out}
const SPK=2, API='http://127.0.0.1:50021';
const yomi=t=>YOMI.reduce((a,[r,b])=>a.replace(r,b),t);
const mfPath=root+'/audio/manifest.json';fs.mkdirSync(root+'/audio',{recursive:true});
const old=fs.existsSync(mfPath)?JSON.parse(fs.readFileSync(mfPath,'utf8')):{};
const mf={};const jobs=[];
U.forEach(u=>u.flow.forEach((s,si)=>{sentences(s).forEach((x,i)=>{const txt=yomi((x.label?x.label+"。":"")+sayText(x.t));const f=`u${u.no}_${si}_${i}.mp3`;mf[f]=txt;if(old[f]!==txt||!fs.existsSync(root+'/audio/'+f))jobs.push([f,txt])})}));
(async()=>{let n=0;const N=jobs.length;console.log('作る音声の数:',N);
  try{await fetch(API+'/version')}catch(e){console.log('VOICEVOXに接続できません。VOICEVOXを起動してから、もう一度実行してください。');process.exit(1)}
  try{execFileSync('ffmpeg',['-version'],{stdio:'ignore'})}catch(e){console.log('ffmpegが見つかりません。README の手順で入れてください。');process.exit(1)}
  const work=async()=>{while(jobs.length){const [f,txt]=jobs.shift();
    const q=await (await fetch(`${API}/audio_query?speaker=${SPK}&text=${encodeURIComponent(txt)}`,{method:'POST'})).json();
    q.speedScale=1.0;q.prePhonemeLength=0.05;q.postPhonemeLength=0.1;
    const w=Buffer.from(await (await fetch(`${API}/synthesis?speaker=${SPK}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)})).arrayBuffer());
    const tmp=path.join(os.tmpdir(),`vv_${process.pid}_${f}.wav`);fs.writeFileSync(tmp,w);
    execFileSync('ffmpeg',['-y','-loglevel','error','-i',tmp,'-ac','1','-ar','24000','-b:a','40k',root+'/audio/'+f]);fs.unlinkSync(tmp);
    if(++n%25===0)console.log(n,'/',N)}};
  await Promise.all([work(),work(),work()]);
  for(const f of fs.readdirSync(root+'/audio'))if(f.endsWith('.mp3')&&!mf[f])fs.unlinkSync(root+'/audio/'+f);
  fs.writeFileSync(mfPath,JSON.stringify(mf,null,0));console.log('done',Object.keys(mf).length);
})();
