import {chromium} from 'playwright-core'
import binary from '@sparticuz/chromium'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:await binary.executablePath(),headless:true,args:[...binary.args,'--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const url=pathToFileURL(process.cwd()+'/deliver/Cavern-Explorer.html').href
const p=await browser.newPage({viewport:{width:640,height:400}})
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())})
const wait=async(n)=>p.waitForFunction(i=>(cavernStatus.ready&&cavernStatus.station===i)||cavernStatus.error,n,{timeout:120000})
const go=async(n)=>{await p.click('#journal');await p.locator('[data-station="'+n+'"]').click();await wait(n)}
const status=()=>p.evaluate(()=>({index:cavernStatus.station,ready:cavernStatus.ready,error:cavernStatus.error,route:cavernStatus.route,player:cavernStatus.player,stamps:cavernStatus.stamps,render:cavernStatus.render}))
await p.goto(url);await wait(0);await p.click('#start');await p.screenshot({path:'deliver/final-market.png'})
for(let i=0;i<10;i++){
 if(i)await go(i)
 await p.click('#reset')
 const s=await status()
 if(s.error)throw new Error(s.error)
 await p.keyboard.down('Shift');await p.keyboard.down('w')
 try{await p.waitForFunction(i=>cavernStatus.stamps.includes(i),i,{timeout:35000})}finally{await p.keyboard.up('w');await p.keyboard.up('Shift')}
 console.log('collected',i,JSON.stringify(await status()))
 if([2,5,9].includes(i)){await p.click('#reset');await p.screenshot({path:'deliver/final-station-'+i+'.png'})}
}
await go(0);await p.reload();await wait(0);console.log('reload',await status())
if((await status()).stamps.length!==10)throw Error('persistence failed')
console.log('errors',errs)
await p.close()
const m=await browser.newPage({viewport:{width:412,height:892},isMobile:true,hasTouch:true,deviceScaleFactor:1})
await m.goto(url);await m.waitForFunction(()=>cavernStatus.ready||cavernStatus.error,{},{timeout:120000});await m.tap('#start')
const client=await m.context().newCDPSession(m),b=await m.locator('#stick').boundingBox()
const x=b.x+b.width/2,y=b.y+b.height/2
const before=await m.evaluate(()=>cavernStatus.player)
await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-40}]})
await m.waitForTimeout(1700)
await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
const after=await m.evaluate(()=>cavernStatus.player);console.log('mobile-move',before,after)
if(Math.hypot(after[0]-before[0],after[2]-before[2])<.3)throw Error('touch movement failed')
await m.screenshot({path:'deliver/final-mobile.png'})
await browser.close()
