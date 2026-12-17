import {readFileSync,writeFileSync,rmSync,mkdirSync} from 'node:fs'
import {randomBytes,createCipheriv,publicEncrypt} from 'node:crypto'
export function seal(){
  const {publicKey,...access}=JSON.parse(readFileSync('access.json','utf8'))
  const read=path=>readFileSync('dist/'+path,'utf8')
  const index=read('index.html')
  const js=read(index.match(/src="\/(assets\/[^"]+\.js)"/)[1])
  const css=read(index.match(/href="\/(assets\/[^"]+\.css)"/)[1])
  const diary=read('diary.html')
  const files=Object.fromEntries(['diary-store.js','diary-projects.js','diary-projects.css'].map(name=>[name,read(name)]))
  const key=randomBytes(32),nonce=randomBytes(12)
  const cipher=createCipheriv('aes-256-gcm',key,nonce)
  const body=Buffer.concat([cipher.update(JSON.stringify({js,css,diary,files})),cipher.final(),cipher.getAuthTag()])
  const packet={...access,key:publicEncrypt({key:publicKey,oaepHash:'sha256'},key).toString('base64'),nonce:nonce.toString('base64'),body:body.toString('base64')}
  const html=readFileSync('signin.html','utf8').replace('__PACKET__',JSON.stringify(packet))
  rmSync('dist',{recursive:true})
  mkdirSync('dist')
  // Replace earlier public bundles retained by the static host.
  mkdirSync('dist/assets')
  for(const name of ['diary-projects.js','diary-store.js','assets/index-B7iPx3M0.js','assets/index-TbbNuOPy.js']){
    writeFileSync('dist/'+name,'/* Sign in through the main page. */')
  }
  writeFileSync('dist/index.html',html)
  writeFileSync('dist/diary.html','<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/#diary"><a href="/#diary">Войти в ежедневник</a>')
}
