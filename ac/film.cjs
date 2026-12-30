const {chromium}=require("playwright"),{pathToFileURL}=require("url"),fs=require("fs")
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
p.on('pageerror',console.error)
await p.addInitScript(()=>{let cb=new Map(),tick=1;window.requestAnimationFrame=f=>{cb.set(++tick,f);return tick};window.cancelAnimationFrame=n=>cb.delete(n);window.advance=t=>{let a=Array.from(cb.values());cb.clear();for(const f of a)f(t)}})
await p.goto(pathToFileURL(__dirname+'/ac.html').href)
await p.waitForTimeout(350)
fs.mkdirSync(__dirname+'/frames',{recursive:true})
let frame=0
const act=id=>p.evaluate(id=>document.getElementById(id).click(),id)
const snap=async(n=1,action='')=>{
 for(let i=0;i<n;i++){
 await p.evaluate(({t,i,n,action})=>{
 if(action){let input=document.querySelector('#spread');let f=(1-Math.cos(i*Math.PI/(n-1)))*.5;input.value=1000*(action==='open'?f:1-f);input.dispatchEvent(new Event('input'))}
 window.advance(t)
 },{t:100+1000*frame/15,i,n,action})
 await p.screenshot({path:__dirname+'/frames/'+String(frame).padStart(4,'0')+'.jpg',type:'jpeg',quality:95})
 frame++;if(frame%15===0)console.log('captured',frame)
 }}
const hold=n=>{for(let i=0;i<n;i++){const f=j=>__dirname+'/frames/'+String(j).padStart(4,'0')+'.jpg';fs.copyFileSync(f(frame-1),f(frame));frame++}}
await snap();hold(9);await act('run');await snap(36);await act('indoor');await snap();hold(8);await snap(46,'open');hold(14);await act('outdoor');await snap();hold(8);await snap(60,'open');hold(18);await act('compressor');await act('run');await snap(18);await snap(42,'open');hold(15);await act('cycle');await snap(48);
console.log('Finished',frame)
}finally{await b.close()}
})()
