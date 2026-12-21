import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=n=>readFileSync('public/'+n,'utf8')
import {profiles,hoursFor,estimate,batteryPrices} from './lib/profiles.js'
import {active} from './lib/active.js'
function render(id,online=false){
 const profile=profiles[id]
 if(!profile)throw Error('Unknown profile')
 const js=['const profile='+JSON.stringify(profile),hoursFor.toString(),estimate.toString(),batteryPrices.toString(),...['art.js','data.js','core.js','storefront.js','forms.js','app.js'].map(read)].join('\n;\n')
 const html=read('shell.html').replace('/*CSS*/',()=>read('style.css')+read('theme.css')).replace('/*JS*/',()=>js)
 return online?html.replace('</head>','<script src="https://telegram.org/js/telegram-web-app.js?65"></script></head>'):html
}
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',render(active,true))
if(process.argv.includes('--preview')){
 writeFileSync('../Demo.html',render(active))
 mkdirSync('../Demos',{recursive:true})
 for(const key of Object.keys(profiles))writeFileSync('../Demos/'+key+'.html',render(key))
}
