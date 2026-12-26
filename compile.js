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
