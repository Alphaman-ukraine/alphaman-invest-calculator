export const scenarios=[{id:'pess',name:'Песимістичний',start:10,step:1,iv:24},{id:'base',name:'Базовий',start:18,step:2,iv:25},{id:'target',name:'Цільовий',start:25,step:3,iv:24},{id:'optimistic',name:'Оптимістичний',start:35,step:5,iv:24}];
export const packages=[{share:.4,investment:2250000},{share:.45,investment:3000000}];
export const payroll=net=>net/.77*1.22;
export function simulate(input={}){
 const s={start:18,step:2,iv:25,consult:48,cac:3750,...input};
 for(const key of ['start','step','iv','consult','cac'])s[key]=Number.isFinite(+s[key])?Math.max(0,+s[key]):0;
 s.start=Math.min(60,s.start);s.step=Math.min(10,s.step);s.iv=Math.min(192,s.iv);s.consult=Math.min(240,s.consult);
 const original=Array(110).fill(0),returns=Array(110).fill(0),repeat=Array(110).fill(0);
 for(let t=0;t<60;t++){const n=Math.min(60,s.start+s.step*t);[1,.95,.95,.35,.2].forEach((w,j)=>original[t+j]+=n*w);[[2,.6],[3,.15],[4,.2]].forEach(([j,w])=>{returns[t+j+12]+=n*w*.2;returns[t+j+24]+=n*w*.15;});}
 for(let t=0;t<60;t++)[1,.95,.95].forEach((w,j)=>repeat[t+j]+=returns[t]*w);
 let c=s.consult,v=s.iv,nurses=1,admin=0,carry=0,cum=0,supportBudget=700000;const rows=[];
 for(let t=0;t<60;t++){
  if(t){if(nurses===1&&v>=192-1e-8)nurses=2;const g=t<3?1.2:1.1;c=Math.min(240,c*g);v=Math.min(nurses*192,v*g);}
  const n=Math.min(60,s.start+s.step*t),kits=original[t]+repeat[t],endo=kits*14000,consultRevenue=c*1000,ivRevenue=v*2700,revenue=endo+consultRevenue+ivRevenue;
  const doctorBonus=Math.max(0,kits-20)*1000+c*200,nurseBonus=v*400,staff=payroll(20000+15000*nurses)+doctorBonus+nurseBonus,supply=kits*7000+v*600,marketing=n*s.cac,tax=revenue*.06,bank=revenue*.015;
  const pre=revenue-supply-staff-marketing-tax-bank-53000;
  admin=Math.max(admin,pre>=400000?50000:pre>=200000?payroll(30000):0);
  const profit=pre-admin,support=t<3?Math.min(Math.max(0,-profit),supportBudget):0;supportBudget-=support;carry+=profit+support;const distribution=Math.max(0,carry);carry-=distribution;cum+=distribution;
  rows.push({m:t+1,n,kits,repeat:kits-n,c,v,nurses,endo,consultRevenue,ivRevenue,revenue,supply,staff,rent:35000,service:18000,marketing,tax,bank,admin,cost:revenue-profit,profit,support,distribution,p40:distribution*.4,p45:distribution*.45,cum40:cum*.4,cum45:cum*.45,doctorNet:20000+doctorBonus*.77/1.22,nurseNet:15000+nurseBonus*.77/1.22/nurses,adminNet:admin*.77/1.22});
 }
 return {rows,s,payback:packages.map(p=>rows.find(r=>r['cum'+Math.round(p.share*100)]>=p.investment)?.m??null),support:700000-supportBudget};
}
