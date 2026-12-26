const paths = [
'M3 21V5l12-3v19M15 9h6v12M7 8h3M7 12h3M7 16h3M2 21h20',
'M3 10l2-7h14l2 7M3 10q3 5 6 0 3 5 6 0 3 5 6 0M5 13v8h14v-8M10 21v-5h4v5',
'M12 2L2 7v10l10 5 10-5V7L12 2M2 7l10 5 10-5M12 12v10M7 5l10 5',
'M5 3h14v18l-3-2-4 2-4-2-3 2V3M9 8h6M9 12h6',
'M3 11l9-8 9 8v10h-6v-7H9v7H3Z',
'M3 7V5l15-3v5M3 7h18v14H3ZM21 12h-6v4h6',
'M12 2l9 4v6q0 6-9 10-9-4-9-10V6ZM8 12l3 3 5-6',
'M12 2a4 4 0 1 1 0 8 4 4 0 1 1 0-8M4 21a8 8 0 0 1 16 0'
]
function icon(i){return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="'+paths[i]+'"/></svg>'}
const el=s=>document.querySelector(s)
const escapeText=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";")
const brl=cents=>(cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const now=()=>new Date().toLocaleString('pt-BR')
function unitCode(id){
 const qr=qrcode(0,'M')
 qr.addData('RF-UNIDADE-'+id)
 qr.make()
 return qr.createSvgTag(7,4)
}
const dialog=el('dialog')
function modal(html){
 el('form').innerHTML=html
 if(!dialog.open)dialog.showModal()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b) Opal.top.$dispatch(b.dataset.act)
})
el('form').onsubmit=e=>{
 e.preventDefault()
 const values=Array.from(new FormData(e.target).values(),v=>v.trim())
 Opal.top.$submit(values)
}
window.backPanel=()=>{
 if(dialog.open){dialog.close();return true}
 if(Opal.top.$current()!==0){Opal.top.$dispatch('tab:0');return true}
 return false
}
