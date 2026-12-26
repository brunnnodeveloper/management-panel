const fs = require('fs')
const builder = require('opal-compiler').Builder.create()
fs.mkdirSync('out/assets',{recursive:true})
fs.copyFileSync('THIRD_PARTY.txt','out/assets/licenses.txt')
for(const file of ['index.html','style.css']) fs.copyFileSync(file,'out/assets/'+file)
const read = path => fs.readFileSync(path,'utf8')
fs.writeFileSync('out/assets/app.js',[
 read('node_modules/opal-runtime/src/opal.js'),
 read('node_modules/qrcode-generator/dist/qrcode.js'),
 read('bridge.js'),builder.build('panel.rb').toString()
].join('\n;\n'))

// Compile the English browser demo separately to keep its data out of the APK.
const translations = require('./english.json')
const translate = str => Object.keys(translations).sort((a,b)=>b.length-a.length)
  .reduce((s,key)=>s.replaceAll(key, translations[key]),str)
const dir='docs/demo/'
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync('out/en.rb',translate(read('panel.rb')).replaceAll('"rf1"','"mp-demo-en-v1"'))
fs.writeFileSync(dir+'app.js',[
 read('node_modules/opal-runtime/src/opal.js'),
 read('node_modules/qrcode-generator/dist/qrcode.js'),
 read('bridge.js').replaceAll('pt-BR','en-US'),
 require('opal-compiler').Builder.create().build('out/en.rb').toString()
].join('\n;\n'))
fs.writeFileSync(dir+'index.html',read('index.html').replace('pt-BR','en'))
fs.copyFileSync('style.css',dir+'style.css')
