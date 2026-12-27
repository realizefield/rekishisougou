const fs=require('fs');
const ud=fs.existsSync(__dirname+"/units")?fs.readdirSync(__dirname+"/units").filter(f=>f.endsWith(".js")).sort().map(f=>fs.readFileSync(__dirname+"/units/"+f,"utf8")).join("\n"):"";
const d=fs.readFileSync(__dirname+"/data.js","utf8")+"\n"+ud+"\nUNITS.sort((a,b)=>a.no-b.no);\n",a=fs.readFileSync(__dirname+"/app.html","utf8");
const im=fs.existsSync(__dirname+"/images.js")?fs.readFileSync(__dirname+"/images.js","utf8"):"";
const au=fs.existsSync(__dirname+"/audio/manifest.json")?"const AUDIO="+JSON.stringify(Object.keys(JSON.parse(fs.readFileSync(__dirname+"/audio/manifest.json","utf8"))))+";\n":"";
/* A4表裏プリント（tools/print.js で作る）がある単元の番号 */
const pr="const PRINTED="+JSON.stringify(fs.existsSync(__dirname+"/pdf")?fs.readdirSync(__dirname+"/pdf").map(f=>(f.match(/^u(\d+)-print\.pdf$/)||[])[1]).filter(Boolean).map(Number).sort((a,b)=>a-b):[])+";\n";
fs.writeFileSync(__dirname+"/h-rekishi-sougou.html",a.replace('/*__DATA__*/',()=>im+"\n"+au+pr+d));
const tx=fs.readFileSync(__dirname+"/text-src.html","utf8");
fs.writeFileSync(__dirname+"/text.html",tx.replace('/*__DATA__*/',()=>d));
eval(d.replace(/^const /gm,'var ')+';global.T=TERMS;global.U=UNITS');
const strip=s=>s.replace(/\{([^:{}]+):[^{}]+\}/g,"$1");
const miss=new Set();
const strs=[];(function w(o){if(typeof o==="string")strs.push(o);else if(o&&typeof o==="object")Object.values(o).forEach(w)})(U);
(strs.join("\n").match(/\[\[(.+?)\]\]|\(\((.+?)\)\)/g)||[]).forEach(m=>{const x=m.slice(2,-2).split("=");const k=x[1]||strip(x[0]);if(!T[k])miss.add(k)});
U.forEach(u=>u.maps.forEach(m=>m.pts.forEach(p=>{if(p.k&&!T[p.k])miss.add('map:'+p.k)})));
console.log('missing',[...miss]);
U.forEach(u=>u.quiz.forEach(q=>{if(new Set(q.c).size!==4)console.log('dup',q.q)}));
console.log(U.map(u=>u.quiz.length), Object.keys(T).length);
