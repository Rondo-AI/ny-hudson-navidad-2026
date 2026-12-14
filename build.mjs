import {readFileSync,writeFileSync} from 'node:fs'
import {randomBytes,createCipheriv,createDecipheriv} from 'node:crypto'
const key=Buffer.from(readFileSync(process.argv[2],'utf8').trim(),'base64url')
if(key.length!==32)throw Error('Clave incorrecta')
if(process.argv[3]==='--extract'){
 const data=Buffer.from(readFileSync('index.html','utf8').split('id="data">')[1].split('<')[0],'base64')
 const d=createDecipheriv('aes-256-gcm',key,data.subarray(0,12))
 d.setAuthTag(data.subarray(-16))
 await new Promise(resolve=>process.stdout.write(Buffer.concat([d.update(data.subarray(12,-16)),d.final()]),resolve))
 process.exit(0)
}
const iv=randomBytes(12)
const c=createCipheriv('aes-256-gcm',key,iv)
const data=Buffer.concat([iv,c.update(readFileSync(process.argv[3])),c.final(),c.getAuthTag()])
writeFileSync('index.html',`<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<title>Navidad · Nueva York y Hudson Valley</title>
<style>body{margin:0;background:#faf7ee;color:#123e34;font:17px/1.5 system-ui}main{max-width:28rem;margin:20vh auto;padding:24px}h1{font:2rem Georgia}iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style>
<main><h1>Navidad en Nueva York</h1><p>Abre el enlace completo que compartió la familia para consultar la guía.</p></main>
<script type="application/octet-stream" id="data">${data.toString('base64')}</script>
<script>
async function openGuide(){
 const secret=new URLSearchParams(location.hash.slice(1)).get('k')
 if(!secret)return
 const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',bytes(secret.replaceAll('-','+').replaceAll('_','/')),'AES-GCM',false,['decrypt'])
 const data=bytes(document.getElementById('data').textContent)
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
 const frame=document.createElement('iframe')
 frame.title='Guía del viaje'
 frame.src=URL.createObjectURL(new Blob([plain],{type:'text/html;charset=utf-8'}))
 document.body.replaceChildren(frame)
}
window.onhashchange=()=>location.reload()
openGuide().catch(()=>document.querySelector('p').textContent='No se pudo abrir la guía. Comprueba que el enlace esté completo.')
</script></html>`)
