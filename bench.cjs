const { chromium } = require("playwright"), {pathToFileURL}=require("url"),assert=require("node:assert/strict");
(async()=>{let b=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
try{
const p=await b.newPage({offline:true,viewport:{width:1440,height:900}});
p.on("pageerror",console.error);p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,280))});
const url=pathToFileURL((process.argv[2]||"dist")+"/index.html").href;
const click=id=>p.locator('[data-do="'+id+'"]:visible').first().click({timeout:4500});
const snap=async name=>{await p.waitForTimeout(450);await p.screenshot({path:name+".png"})};
await p.goto(url+"#gearbox");
for(let id of ['gearbox','ac']){
 if(id==="ac")await click("machine:ac");
 await p.waitForSelector("#spread",{timeout:6000});await snap("bench-"+id);
 await click("tab:parts");console.log(id,await p.locator(".partrow").count());assert.equal(await p.locator(".partrow").count(),id==="ac"?111:186);
 await click("part:detail_"+(id==="ac"?101:107));await click("solo");await snap("solo-"+id);await click("solo");await click("clear");
 await click("tab:guide");await click("play");await p.waitForTimeout(220);await click("play");await click("explode");await p.waitForFunction(()=>document.querySelector("#spread").value==="100",null,{timeout:8000});await snap("expanded-"+id);
 await p.setViewportSize({width:360,height:740});await snap("small-"+id);await p.setViewportSize({width:1440,height:900});
}
}finally{await b.close()}})()
