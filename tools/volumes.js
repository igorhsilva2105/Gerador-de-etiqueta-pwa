/* Ferramenta: volumes */
MAG.tool({
  id:'volumes',icon:'📦',name:'Volumes Full (PDF)',desc:'Seleciona e imprime etiquetas de volumes.',actions:'volActions',badge:'volSizeBadge',init:'ensureVolumesLibs',
  badgeHtml:`        <span id="volSizeBadge" class="size-badge" style="display:none">100×150 mm</span>`,
  actionsHtml:`          <div id="volActions" class="flex items-center gap-2" style="display:none">
            <button id="volCfg" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-sm">Configurações</button>
            <button id="volAll" disabled class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-sm disabled:opacity-50 disabled:cursor-not-allowed">Selecionar todas</button>
            <button id="volMain" disabled class="px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-black text-sm disabled:opacity-50 disabled:cursor-not-allowed">Imprimir</button>
            <button id="volClear" class="px-4 py-2 rounded-xl bg-red-100 text-red-700 hover:bg-red-200 text-sm">Limpar</button>
          </div>`,
  panelHtml:`    <div id="tab-volumes" class="tab-panel hidden space-y-6">
      <section class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
        <h2 class="text-lg font-semibold">Etiquetas de Volume (Full)</h2>
        <p class="text-sm text-slate-600 mt-1">Converte o PDF de etiquetas dos volumes do Full em etiquetas térmicas individuais.</p>
        <p class="text-xs text-slate-500 mt-1">Ao subir o PDF, as etiquetas são preparadas automaticamente.</p>
        <div id="volDrop" class="mt-4 flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors text-center">
          <strong class="text-sm text-slate-700">Arraste aqui o PDF de etiquetas de volume</strong>
          <span class="text-xs text-slate-500 mt-1">ou clique para selecionar o arquivo</span>
          <input id="volFile" type="file" accept=".pdf,application/pdf" hidden>
        </div>
        <div id="volStatus" class="mt-4 p-3 rounded-lg bg-slate-100 text-sm text-slate-600">Nenhum arquivo selecionado.</div>
        <div id="volPreviews" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4"></div>
      </section>
    </div>`,
  modalsHtml:`  <div id="volCfgModal" class="config-modal">
    <div class="modal-backdrop"></div>
    <div class="config-container">
      <div class="config-header"><h3 class="text-lg font-semibold">Configurações — Volumes Full</h3></div>
      <div class="config-content">
        <div class="space-y-3">
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Modo de saída principal</legend>
              <select id="volOutputMode" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
                <option value="app">Imprimir direto da página do app</option>
                <option value="download">Baixar como PDF</option>
                <option value="blank">Imprimir via nova janela (about:blank)</option>
              </select>
            </fieldset>
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Dimensões da etiqueta</legend>
              <div class="flex gap-2">
                <label class="flex-1"><span class="text-sm text-slate-600">Largura (mm)</span>
                  <input type="number" id="volW" value="100" min="20" max="500" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
                <label class="flex-1"><span class="text-sm text-slate-600">Altura (mm)</span>
                  <input type="number" id="volH" value="150" min="20" max="500" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
              </div>
            </fieldset>
          </div>
          <div class="compact-field">
            <label class="block text-sm font-medium text-slate-700 mb-1">Layout PDF</label>
            <select id="volLayout" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
              <option value="3x1" selected>3 × 1 (fileira única — padrão Volumes Full)</option>
              <option value="auto">Automático</option>
              <option value="2x2">2 × 2</option>
              <option value="1x2">1 × 2</option>
              <option value="2x1">2 × 1</option>
              <option value="1x1">1 × 1</option>
            </select>
          </div>
        </div>
      </div>
      <div class="config-footer">
        <button id="volCfgCancel" class="px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-100 text-sm">Cancelar</button>
        <button id="volCfgSave" class="px-4 py-2 rounded-md bg-slate-800 text-white hover:bg-slate-900 text-sm">Salvar</button>
      </div>
    </div>
  </div>`
});

/* ============ VOLUMES ============ */
const volState={selected:null,labels:[],pdfjsModule:null,cfg:{outputMode:'blank'}};
async function loadVolPdfJsModule(){
  if(volState.pdfjsModule)return volState.pdfjsModule;
  const pdfjs=await import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";
  volState.pdfjsModule=pdfjs;return pdfjs;
}
window.ensureVolumesLibs=async function(){try{await loadVolPdfJsModule();}catch(e){console.warn('Volumes: pdf.js falhou',e);}};
const $vol=id=>document.getElementById(id);
function volBox(c,x,y,cols,rows){return{x:Math.floor(c.width*x/cols),y:Math.floor(c.height*y/rows),w:Math.floor(c.width*(x+1)/cols)-Math.floor(c.width*x/cols),h:Math.floor(c.height*(y+1)/rows)-Math.floor(c.height*y/rows)};}
function volCrop(src,b,trim=true){
  const s=src.getContext('2d');const d=s.getImageData(b.x,b.y,b.w,b.h).data;
  let minX=b.w,minY=b.h,maxX=-1,maxY=-1,ink=0;
  for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const k=(y*b.w+x)*4,v=(d[k]+d[k+1]+d[k+2])/3;if(v<245){ink++;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}}
  if(maxX<0)return null;
  const ratio=ink/(b.w*b.h);
  if(!trim)return{canvas:src,ink:ratio};
  const p=Math.max(4,Math.round(Math.min(b.w,b.h)*0.012));
  minX=Math.max(0,minX-p);minY=Math.max(0,minY-p);maxX=Math.min(b.w-1,maxX+p);maxY=Math.min(b.h-1,maxY+p);
  const o=document.createElement('canvas');o.width=maxX-minX+1;o.height=maxY-minY+1;
  o.getContext('2d').drawImage(src,b.x+minX,b.y+minY,o.width,o.height,0,0,o.width,o.height);
  return{canvas:o,ink:ratio};
}
function volGridFor(c){
  const val=$vol('volLayout').value;
  if(val!=='auto'){const[a,b]=val.split('x').map(Number);return{cols:a,rows:b};}
  const tests=[{cols:3,rows:1},{cols:2,rows:2},{cols:1,rows:2},{cols:2,rows:1},{cols:1,rows:1}];
  let best=tests[0],score=-1;
  for(const t of tests){
    let sc=0;
    for(let r=0;r<t.rows;r++)for(let x=0;x<t.cols;x++){
      const q=volCrop(c,volBox(c,x,r,t.cols,t.rows),false);
      sc+=q?Math.min(q.ink,0.2):0;
    }
    if(sc>score){score=sc;best=t;}
  }
  return best;
}
async function volPreparePdf(){
  const p=await loadVolPdfJsModule();
  const data=await volState.selected.arrayBuffer();
  const doc=await p.getDocument({data}).promise;
  volState.labels=[];
  for(let i=1;i<=doc.numPages;i++){
    const page=await doc.getPage(i);
    const v=page.getViewport({scale:2.5});
    const c=document.createElement('canvas');c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);
    await page.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
    const g=volGridFor(c);
    for(let r=0;r<g.rows;r++)for(let x=0;x<g.cols;x++){
      const q=volCrop(c,volBox(c,x,r,g.cols,g.rows));
      if(q&&q.ink>0.012)volState.labels.push(q.canvas);
    }
  }
}
function volRenderLabels(){
  const pv=$vol('volPreviews');pv.innerHTML='';
  volState.labels.forEach((c,i)=>{
    const d=document.createElement('div');d.className='vol-item';
    d.innerHTML=`<img src="${c.toDataURL('image/png')}" alt="Etiqueta ${i+1}">
      <label><input type="checkbox" class="vol-sel" data-i="${i}" checked> Etiqueta ${i+1}</label>`;
    pv.appendChild(d);
  });
  $vol('volStatus').textContent=`${volState.labels.length} etiqueta(s) preparada(s).`;
  $vol('volAll').disabled=!volState.labels.length;
  updateVolMainButton();
}
async function volAutoPrepare(){
  if(!volState.selected)return;
  $vol('volStatus').textContent='Processando…';
  try{await volPreparePdf();volRenderLabels();}
  catch(e){console.error(e);$vol('volStatus').textContent='Erro: '+e.message;}
}
function volSelectedLabels(){return[...document.querySelectorAll('.vol-sel:checked')].map(x=>volState.labels[+x.dataset.i]);}
function getVolOutputMode(){return volState.cfg.outputMode||'blank';}
function updateVolMainButton(){
  const btn=document.getElementById('volMain');if(!btn)return;
  btn.textContent=OUTPUT_LABELS[getVolOutputMode()]||'Imprimir';
  btn.disabled=volState.labels.length===0;
}
function handleVolMainClick(){
  const mode=getVolOutputMode();
  if(mode==='download')return volDownload();
  if(mode==='app')return volPrintFromApp();
  return volPrint();
}
function volPrint(){
  const ls=volSelectedLabels();const w=+$vol('volW').value,h=+$vol('volH').value;
  if(!ls.length)return;
  const win=window.open('','_blank');
  if(!win){alert('Permita pop-ups para imprimir.');return;}
  win.document.write(`<html><head><title>Etiquetas de Volume</title>
    <style>@page{size:${w}mm ${h}mm;margin:0}html,body{margin:0;padding:0}
    img{width:${w}mm;height:${h}mm;display:block;page-break-after:always}</style>
    </head><body></body></html>`);
  ls.forEach(c=>{const im=win.document.createElement('img');im.src=c.toDataURL('image/png');win.document.body.appendChild(im);});
  win.document.close();
  setTimeout(()=>{win.focus();win.print();},500);
}
function volPrintFromApp(){
  const ls=volSelectedLabels();
  if(!ls.length)return;
  const w=+$vol('volW').value,h=+$vol('volH').value;
  const container=document.createElement('div');
  container.id='appPrintContainer';
  container.style.cssText=`--app-print-w:${w}mm;--app-print-h:${h}mm;`;
  const style=document.createElement('style');
  style.textContent=`@media print{@page{size:${w}mm ${h}mm;margin:0;}}`;
  container.appendChild(style);
  ls.forEach(c=>{const img=document.createElement('img');img.src=c.toDataURL('image/png');container.appendChild(img);});
  document.body.appendChild(container);
  document.body.classList.remove('print-errors','mask-print-errors','printing-labels');
  document.body.classList.add('printing-labels');
  installAppPrintCleanup();
  window.print();
}
function volDownload(){
  const ls=volSelectedLabels();if(!ls.length)return;
  if(typeof window.jspdf==='undefined'){alert('jsPDF ainda carregando.');return;}
  const{jsPDF}=window.jspdf;
  const w=+$vol('volW').value,h=+$vol('volH').value;
  const o=h>=w?'portrait':'landscape';
  const doc=new jsPDF({orientation:o,unit:'mm',format:[w,h],compress:true});
  ls.forEach((c,i)=>{
    if(i)doc.addPage([w,h],o);
    doc.addImage(c.toDataURL('image/jpeg',0.95),'JPEG',0,0,w,h);
  });
  doc.save('etiquetas_volumes_10x15.pdf');
}
(function initVolumes(){
  const drop=$vol('volDrop'),file=$vol('volFile');
  if(!drop||!file)return;
  function choose(f){
    if(!f)return;
    if(f.type!=='application/pdf'&&!/\.pdf$/i.test(f.name)){$vol('volStatus').textContent='Selecione um PDF.';return;}
    volState.selected=f;volState.labels=[];
    $vol('volPreviews').innerHTML='';
    $vol('volAll').disabled=true;
    updateVolMainButton();
    $vol('volStatus').textContent=`Arquivo: ${f.name} — preparando etiquetas…`;
    volAutoPrepare();
  }
  drop.addEventListener('click',()=>file.click());
  file.addEventListener('change',()=>file.files[0]&&choose(file.files[0]));
  ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('bg-slate-200');}));
  ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('bg-slate-200');}));
  drop.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)choose(f);});
  $vol('volAll').addEventListener('click',()=>{document.querySelectorAll('.vol-sel').forEach(x=>x.checked=true);});
  $vol('volMain').addEventListener('click',handleVolMainClick);
  $vol('volClear').addEventListener('click',()=>{
    volState.selected=null;volState.labels=[];file.value='';
    $vol('volPreviews').innerHTML='';
    $vol('volAll').disabled=true;
    updateVolMainButton();
    $vol('volStatus').textContent='Nenhum arquivo selecionado.';
  });
})();


function updateVolBadge(){const b=document.getElementById('volSizeBadge');if(!b)return;const w=document.getElementById('volW')?.value||100;const h=document.getElementById('volH')?.value||150;b.textContent=`${w}×${h} mm`;}
document.addEventListener('DOMContentLoaded',()=>{
  setupSimpleCfgModal({
    modalId:'volCfgModal',openBtnId:'volCfg',cancelBtnId:'volCfgCancel',saveBtnId:'volCfgSave',
    readFn:()=>({w:document.getElementById('volW').value,h:document.getElementById('volH').value,layout:document.getElementById('volLayout').value,outputMode:document.getElementById('volOutputMode').value}),
    applyFn:(v)=>{document.getElementById('volW').value=v.w;document.getElementById('volH').value=v.h;document.getElementById('volLayout').value=v.layout;document.getElementById('volOutputMode').value=v.outputMode;},
    onSave:()=>{volState.cfg.outputMode=document.getElementById('volOutputMode').value;try{localStorage.setItem('mag_vol_cfg',JSON.stringify(volState.cfg));}catch(e){}updateVolBadge();updateVolMainButton();}
  });
  try{const s=localStorage.getItem('mag_vol_cfg');if(s)Object.assign(volState.cfg,JSON.parse(s));}catch(e){}
  const volCfgEl=document.getElementById('volOutputMode');if(volCfgEl)volCfgEl.value=volState.cfg.outputMode||'blank';
  updateVolBadge();updateVolMainButton();
});

