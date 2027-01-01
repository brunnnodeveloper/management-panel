const fs = require('fs')
const builder = require('opal-compiler').Builder.create()
fs.mkdirSync('out/assets',{recursive:true})
fs.copyFileSync('THIRD_PARTY.txt','out/assets/licenses.txt')
fs.copyFileSync('mobile.html','out/assets/index.html')
fs.copyFileSync('style.css','out/assets/style.css')
const read = path => fs.readFileSync(path,'utf8')
fs.writeFileSync('out/assets/app.js',[
 read('node_modules/opal-runtime/src/opal.js'),
 read('node_modules/qrcode-generator/dist/qrcode.js'),
 read('bridge.js'),builder.build('panel.rb').toString()
].join('\n;\n'))

const translations = require('./english.json')
const translate = str => Object.keys(translations).sort((a,b)=>b.length-a.length)
  .reduce((s,key)=>s.replaceAll(key, translations[key]),str)

const browserPanel = read('panel.rb')
  .replace('JSON.parse(localStorage.getItem("rf1") || "null") || []', 'demoRecords.read()')
  .replace("localStorage.setItem('rf1',JSON.stringify(#{@data}))", "demoRecords.write(#{@data})")
  .replace('Perfil local. Os dados ficam somente neste aparelho. Desinstalar apaga os registros.',
    'Os dados ficam neste navegador. Limpar os dados do site apaga os registros.')
  .replaceAll('`now()`', '`new Date().toISOString()`')
  .replace('h(o[5])', 'date_text(o[5])')
  .replace('row(h(a[1]),a[2])', 'row(h(a[1]),date_text(a[2]))')
  .replace(' · #{r[3]}")', ' · #{date_text(r[3])}")')
  .replace('"#{r[2]} · #{h(r[3])}"', '"#{date_text(r[2])} · #{h(r[3])}"')
  .replace('def cash(amount)', 'def date_text(value)\n  `demoRecords.date(#{value})`\nend\n\ndef cash(amount)')
  .replace('@tab = 0', '@tab = `demoRecords.tab`')

fs.writeFileSync('demo/runtime.js', [
  read('node_modules/opal-runtime/src/opal.js'),
  read('node_modules/qrcode-generator/dist/qrcode.js'),
  read('bridge.js').replaceAll("'pt-BR'", "document.documentElement.lang")
].join('\n;\n'))

for (const lang of ['pt-BR','en']) {
  const file = 'out/' + lang + '.rb'
  const source = lang === 'en'
    ? translate(browserPanel).replace(".to_s.tr('.',',')", ".to_s")
    : browserPanel
  fs.writeFileSync(file,source)
  fs.writeFileSync('demo/'+lang+'.js',require('opal-compiler').Builder.create().build(file).toString())
}
