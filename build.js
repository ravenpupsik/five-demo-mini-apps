import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const read=n=>readFileSync('public/'+n,'utf8')
const js=['art.js','data.js','core.js','forms.js','app.js'].map(read).join('\n;\n')
const html=read('shell.html').replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>js)
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',html.replace('</head>','<script src="https://telegram.org/js/telegram-web-app.js?65"></script></head>'))
if(process.argv.includes('--preview')){
  writeFileSync('../Demo.html',html)
  mkdirSync('../Demos',{recursive:true})
  for(const brand of ['rempoint','bazaar','goodok','garant','remteam']){
    writeFileSync('../Demos/'+brand+'.html',html.replace('<body>', '<body data-default="'+brand+'">'))
  }
}
