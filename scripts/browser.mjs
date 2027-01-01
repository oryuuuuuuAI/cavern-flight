import { chromium } from 'playwright-core'
import { build } from 'vite'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

export function browserPath() {
  const options=[process.env.CHROME,chromium.executablePath(),'/usr/bin/chromium','/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    process.env.PROGRAMFILES && join(process.env.PROGRAMFILES,'Google/Chrome/Application/chrome.exe')]
  const path=options.find(p=>p&&existsSync(p))
  if (!path) throw Error('Chromium was not found. Set CHROME to its executable path.')
  return path
}

// Serve only the compiled app. Transfer uncompressed WebGL pixels over loopback,
// one acknowledged frame at a time, without keeping an image sequence on disk.
export async function open({width=640,start=0,end=139,onFrame,interactive=false,full=false}={}){
  await build({logLevel:'error',build:{emptyOutDir:true}})
  const id=randomUUID()
  const errors=[]
  let browser, page
  const server=createServer(async(req,res)=>{
    try{
      const route=req.url.split('?')[0]
      if(req.method==='POST' && route.startsWith('/__frame/') && onFrame){
        if(req.headers.origin!==url || req.headers['x-render']!==id || Number(req.headers['content-length'])!==width*width*9/4){
          res.writeHead(403).end();return
        }
        const parts=[]
        for await (const chunk of req)parts.push(chunk)
        await onFrame(Number(route.split('/').pop()),Buffer.concat(parts))
        res.writeHead(204).end(); return
      }
      if(req.method!=='GET'||!(route==='/'||/^\/assets\/[a-zA-Z0-9_.-]+\.(js|css)$/.test(route))){
        res.writeHead(404).end();return
      }
      const type=route==='/'?'text/html':route.endsWith('.js')?'text/javascript':'text/css'
      const body=await readFile('dist'+(route==='/'?'/index.html':route))
      res.writeHead(200,{'Content-Type':type+'; charset=UTF-8',
        'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'"
      }).end(body)
    }catch(e){
      errors.push(String(e))
      res.writeHead(500).end()
    }
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port
  const close=async()=>{
    await browser?.close()
    server.closeAllConnections()
    server.close()
  }
  const assertOK=()=>{if(errors.length)throw Error(errors.join('\n'))}
  try{
    const gpu=process.env.ABYSS_GPU==='1'
    browser=await chromium.launch({headless:true,executablePath:browserPath(),
      args:['--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-gpu-watchdog',
        '--enable-webgl','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=4096',
        ...gpu?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']]})
    page=await browser.newPage({viewport:{width:interactive?1360:width,height:interactive?900:width*9/16},
      extraHTTPHeaders:{'x-render':id}})
    page.on('pageerror',e=>{console.error(e);errors.push(e.stack||e.message)})
    page.on('crash',()=>errors.push('Browser renderer crashed'))
    page.on('console',m=>{
      if(m.type()==='error'){console.error(m.text());errors.push(m.text())}
      if(process.env.DEBUG_ABYSS && m.type()!=='error')console.log(m.text())
    })
    const opts=new URLSearchParams({width,start:full?0:start,end:full?139:end})
    if(!interactive)opts.set('capture','1')
    await page.goto(url+'/?'+opts)
    await page.waitForFunction(()=>window.abyss||document.querySelector('#loading').hidden||document.querySelector('#loading').textContent.includes('失敗'),null,{timeout:180000})
    assertOK()
    return {browser,page,url,assertOK,close,
      async still(t){
        const encoded=await page.evaluate(time=>window.abyss.still(time),t)
        assertOK()
        return Buffer.from(encoded,'base64')
      },
      async frame(i,t){
        await page.evaluate(([n,s])=>window.abyss.send(s,n),[i,t])
        assertOK()
      }
    }
  }catch(e){await close();throw e}
}
