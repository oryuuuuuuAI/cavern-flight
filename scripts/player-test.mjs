import { open } from './browser.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const app=await open({width:960,interactive:true})
const { page }=app
try{
  const read=()=>page.locator('output').textContent()
  const jump=async(title,at)=>{
    const chapter=page.getByRole('button',{name:title,exact:true})
    await chapter.click()
    assert.equal(await read(),at)
    assert.equal(await chapter.getAttribute('aria-current'),'true')
  }
  const screenshot=async(name)=>{
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=window.innerWidth))
    await page.screenshot({path:'out/'+name+'.jpg',type:'jpeg',quality:90,fullPage:true})
  }
  await mkdir('out',{recursive:true})
  assert.equal(await read(),'0:00.0')
  assert.equal(await page.locator('nav button').count(),10)
  await screenshot('player-desktop')
  await jump('花畑','1:12.0')
  await page.getByRole('button',{name:'再生',exact:true}).click()
  await page.waitForFunction(()=>Number(document.querySelector('input').value)>72.10)
  await page.getByRole('button',{name:'一時停止'}).click()
  await jump('前線基地','1:30.0')
  await page.keyboard.press('ArrowRight')
  assert.equal(await read(),'1:31.0')
  await page.keyboard.press('Shift+ArrowLeft')
  assert.ok(Math.abs(Number(await page.locator('input').inputValue())-(91-1/60))<.00001)
  await page.locator('input').fill('139')
  assert.equal(await read(),'2:19.0')
  assert.equal(await page.locator('input').inputValue(),'139')
  await page.keyboard.press('Space')
  await page.waitForFunction(()=>Number(document.querySelector('input').value)<30)
  await page.locator('canvas').click()
  assert.equal(await page.locator('#play').getAttribute('aria-label'),'再生')
  await page.getByRole('button',{name:'全画面表示'}).click()
  await page.waitForFunction(()=>document.fullscreenElement===document.querySelector('#player'))
  await page.evaluate(()=>document.exitFullscreen())
  await page.setViewportSize({width:375,height:812})
  await jump('六層','1:45.0')
  await page.locator('input').fill('106')
  await screenshot('player-mobile')
  await page.locator('#quality').selectOption('640')
  await page.waitForURL(/width=640/)
  await page.waitForSelector('#loading',{state:'hidden'})
  assert.equal(await read(),'1:46.0')
  assert.equal(await page.locator('canvas').getAttribute('width'),'640')
  await jump('オース','0:00.0')
  app.assertOK()
  console.log('Player OK (desktop, mobile, seek, playback, fullscreen and quality)')
} finally {await app.close()}
