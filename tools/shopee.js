/* Ferramenta: shopee */
MAG.tool({
  id:'shopee',icon:'🛍️',name:'Etiquetas Shopee (PDF)',desc:'Prepara e imprime etiquetas da Shopee.',actions:'shopeeActions',badge:'shopeeSizeBadge',
  badgeHtml:`        <span id="shopeeSizeBadge" class="size-badge" style="display:none">100×150 mm</span>`,
  actionsHtml:`          <div id="shopeeActions" class="flex items-center gap-2" style="display:none">
            <button id="shopeeCfg" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-sm">Configurações</button>
            <button id="shopeeMain" disabled class="px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-black text-sm disabled:opacity-50 disabled:cursor-not-allowed">Imprimir</button>
            <button id="shopeeClear" class="px-4 py-2 rounded-xl bg-red-100 text-red-700 hover:bg-red-200 text-sm">Limpar</button>
          </div>`,
  panelHtml:`    <div id="tab-shopee" class="tab-panel hidden space-y-6">
      <section class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
        <h2 class="text-lg font-semibold">Preparador de Etiquetas Shopee</h2>
        <p class="text-sm text-slate-600 mt-1">Converta o PDF de etiquetas Shopee em etiquetas <b>10 × 15 cm</b> prontas para a <b>Tomate MDK-2074A</b>.</p>
        <p class="text-xs text-slate-500 mt-1">Ao subir o PDF, as etiquetas são preparadas automaticamente.</p>
        <div id="shopeeDrop" class="mt-4 flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors text-center">
          <strong class="text-sm text-slate-700">Arraste aqui o PDF da Shopee</strong>
          <span class="text-xs text-slate-500 mt-1">ou clique para selecionar o arquivo</span>
          <input id="shopeeFile" type="file" accept="application/pdf" hidden>
        </div>
        <div id="shopeeStatus" class="mt-4 p-3 rounded-lg bg-slate-100 text-sm text-slate-600">Nenhum PDF selecionado.</div>
        <div id="shopeePreviews" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-4"></div>
      </section>
    </div>`,
  modalsHtml:`  <div id="shopeeCfgModal" class="config-modal">
    <div class="modal-backdrop"></div>
    <div class="config-container">
      <div class="config-header"><h3 class="text-lg font-semibold">Configurações — Etiquetas Shopee</h3></div>
      <div class="config-content">
        <div class="space-y-3">
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Modo de saída principal</legend>
              <select id="shopeeOutputMode" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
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
                  <input type="number" id="shopeeW" value="100" min="20" max="500" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
                <label class="flex-1"><span class="text-sm text-slate-600">Altura (mm)</span>
                  <input type="number" id="shopeeH" value="150" min="20" max="500" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
              </div>
            </fieldset>
          </div>
        </div>
      </div>
      <div class="config-footer">
        <button id="shopeeCfgCancel" class="px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-100 text-sm">Cancelar</button>
        <button id="shopeeCfgSave" class="px-4 py-2 rounded-md bg-slate-800 text-white hover:bg-slate-900 text-sm">Salvar</button>
      </div>
    </div>
  </div>`
});

/* ============ SHOPEE ============ */
const shopeeState={selected:null,pages:[],pdfjsModule:null,cfg:{outputMode:'blank'}};
const $shopee=id=>document.getElementById(id);
async function loadPdfJsModule(){
  if(shopeeState.pdfjsModule)return shopeeState.pdfjsModule;
  const pdfjs=await import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";
  shopeeState.pdfjsModule=pdfjs;return pdfjs;
}
function shopeeSelectFile(f){
  if(!f||f.type!=='application/pdf'){$shopee('shopeeStatus').textContent='Selecione um PDF.';return;}
  shopeeState.selected=f;shopeeState.pages=[];
  updateShopeeMainButton();
  $shopee('shopeePreviews').innerHTML='';
  $shopee('shopeeStatus').textContent=`PDF selecionado: ${f.name} — preparando etiquetas…`;
  shopeePrepare();
}
function shopeeCropBox(c,x,y,cols,rows){return{x:Math.floor(c.width*x/cols),y:Math.floor(c.height*y/rows),w:Math.floor(c.width*(x+1)/cols)-Math.floor(c.width*x/cols),h:Math.floor(c.height*(y+1)/rows)-Math.floor(c.height*y/rows)};}
function shopeeTrimWhite(src,b){
  const ctx=src.getContext('2d');const d=ctx.getImageData(b.x,b.y,b.w,b.h).data;
  let minX=b.w,minY=b.h,maxX=-1,maxY=-1,ink=0;
  for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){const k=(y*b.w+x)*4,v=(d[k]+d[k+1]+d[k+2])/3;if(v<245){ink++;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}}
  const ratio=ink/(b.w*b.h);if(maxX<0)return null;
  const pad=Math.max(4,Math.round(Math.min(b.w,b.h)*0.012));
  minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(b.w-1,maxX+pad);maxY=Math.min(b.h-1,maxY+pad);
  const out=document.createElement('canvas');out.width=maxX-minX+1;out.height=maxY-minY+1;
  out.getContext('2d').drawImage(src,b.x+minX,b.y+minY,out.width,out.height,0,0,out.width,out.height);
  return{canvas:out,ink:ratio};
}
function shopeeDetectGrid(canvas){
  const tests=[{cols:2,rows:2},{cols:1,rows:2},{cols:2,rows:1},{cols:1,rows:1}];
  let best=tests[0],score=-1;
  for(const t of tests){
    let s=0;
    for(let r=0;r<t.rows;r++)for(let c=0;c<t.cols;c++){
      const b=shopeeCropBox(canvas,c,r,t.cols,t.rows);
      const q=shopeeTrimWhite(canvas,b);
      s+=q?Math.min(q.ink,0.2):0;
    }
    if(s>score){score=s;best=t;}
  }
  return best;
}
async function shopeePrepare(){
  if(!shopeeState.selected)return;
  $shopee('shopeeStatus').textContent='Lendo o PDF e identificando as etiquetas…';
  try{
    const pdfjs=await loadPdfJsModule();
    const data=await shopeeState.selected.arrayBuffer();
    const pdf=await pdfjs.getDocument({data}).promise;
    const rendered=[];
    for(let i=1;i<=pdf.numPages;i++){
      const p=await pdf.getPage(i);const vp=p.getViewport({scale:2.5});
      const c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
      await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
      rendered.push(c);
    }
    const crops=[];
    for(const canvas of rendered){
      const d=shopeeDetectGrid(canvas);
      for(let r=0;r<d.rows;r++)for(let c=0;c<d.cols;c++){
        const b=shopeeCropBox(canvas,c,r,d.cols,d.rows);
        const crop=shopeeTrimWhite(canvas,b);
        if(crop&&crop.ink>0.012)crops.push(crop.canvas);
      }
    }
    if(!crops.length)throw new Error('Não encontrei áreas de etiqueta.');
    const pv=$shopee('shopeePreviews');pv.innerHTML='';
    crops.forEach((c,i)=>{
      const div=document.createElement('div');div.className='shopee-preview';
      div.innerHTML=`<img src="${c.toDataURL('image/png')}" alt="Etiqueta ${i+1}"><div class="cap">Etiqueta ${i+1}</div>`;
      pv.appendChild(div);
    });
    shopeeState.pages=crops;
    $shopee('shopeeStatus').textContent=`Pronto: ${crops.length} etiqueta(s).`;
    updateShopeeMainButton();
  }catch(e){console.error(e);$shopee('shopeeStatus').textContent='Erro: '+e.message;}
}
function getShopeeOutputMode(){return shopeeState.cfg.outputMode||'blank';}
function updateShopeeMainButton(){
  const btn=document.getElementById('shopeeMain');if(!btn)return;
  btn.textContent=OUTPUT_LABELS[getShopeeOutputMode()]||'Imprimir';
  btn.disabled=shopeeState.pages.length===0;
}
function handleShopeeMainClick(){
  const mode=getShopeeOutputMode();
  if(mode==='download')return shopeeDownload();
  if(mode==='app')return shopeePrintFromApp();
  return shopeePrint();
}
function shopeePrint(){
  const w=Number($shopee('shopeeW').value);const h=Number($shopee('shopeeH').value);
  const win=window.open('','_blank');
  if(!win){alert('Permita pop-ups.');return;}
  win.document.write(`<html><head><title>Etiquetas Shopee</title>
    <style>@page{size:${w}mm ${h}mm;margin:0}html,body{margin:0;padding:0}
    img{width:${w}mm;height:${h}mm;display:block;object-fit:fill;page-break-after:always}</style>
    </head><body></body></html>`);
  shopeeState.pages.forEach(c=>{
    const im=win.document.createElement('img');im.src=c.toDataURL('image/png');win.document.body.appendChild(im);
  });
  win.document.close();win.focus();
  setTimeout(()=>win.print(),500);
}
function shopeePrintFromApp(){
  if(!shopeeState.pages.length)return;
  const w=Number($shopee('shopeeW').value);
  const h=Number($shopee('shopeeH').value);
  const container=document.createElement('div');
  container.id='appPrintContainer';
  container.style.cssText=`--app-print-w:${w}mm;--app-print-h:${h}mm;`;
  const style=document.createElement('style');
  style.textContent=`@media print{@page{size:${w}mm ${h}mm;margin:0;}}`;
  container.appendChild(style);
  shopeeState.pages.forEach(c=>{
    const img=document.createElement('img');img.src=c.toDataURL('image/png');container.appendChild(img);
  });
  document.body.appendChild(container);
  document.body.classList.remove('print-errors','mask-print-errors','printing-labels');
  document.body.classList.add('printing-labels');
  installAppPrintCleanup();
  window.print();
}
function shopeeDownload(){
  if(typeof window.jspdf==='undefined'){alert('jsPDF carregando.');return;}
  const{jsPDF}=window.jspdf;
  const w=Number($shopee('shopeeW').value);const h=Number($shopee('shopeeH').value);
  const o=h>=w?'portrait':'landscape';
  const doc=new jsPDF({orientation:o,unit:'mm',format:[w,h],compress:true});
  shopeeState.pages.forEach((c,i)=>{
    if(i)doc.addPage([w,h],o);
    doc.addImage(c.toDataURL('image/jpeg',0.95),'JPEG',0,0,w,h);
  });
  doc.save('etiquetas_shopee_10x15.pdf');
}
function shopeeClear(){
  shopeeState.selected=null;shopeeState.pages=[];
  $shopee('shopeePreviews').innerHTML='';
  $shopee('shopeeFile').value='';
  updateShopeeMainButton();
  $shopee('shopeeStatus').textContent='Nenhum PDF selecionado.';
}
(function initShopee(){
  const drop=$shopee('shopeeDrop'),file=$shopee('shopeeFile');
  if(!drop||!file)return;
  drop.addEventListener('click',()=>file.click());
  file.addEventListener('change',()=>file.files[0]&&shopeeSelectFile(file.files[0]));
  ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('bg-slate-200');}));
  ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('bg-slate-200');}));
  drop.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(f)shopeeSelectFile(f);});
  $shopee('shopeeMain').addEventListener('click',handleShopeeMainClick);
  $shopee('shopeeClear').addEventListener('click',shopeeClear);
})();


function updateShopeeBadge(){const b=document.getElementById('shopeeSizeBadge');if(!b)return;const w=document.getElementById('shopeeW')?.value||100;const h=document.getElementById('shopeeH')?.value||150;b.textContent=`${w}×${h} mm`;}
document.addEventListener('DOMContentLoaded',()=>{
  setupSimpleCfgModal({
    modalId:'shopeeCfgModal',openBtnId:'shopeeCfg',cancelBtnId:'shopeeCfgCancel',saveBtnId:'shopeeCfgSave',
    readFn:()=>({w:document.getElementById('shopeeW').value,h:document.getElementById('shopeeH').value,outputMode:document.getElementById('shopeeOutputMode').value}),
    applyFn:(v)=>{document.getElementById('shopeeW').value=v.w;document.getElementById('shopeeH').value=v.h;document.getElementById('shopeeOutputMode').value=v.outputMode;},
    onSave:()=>{shopeeState.cfg.outputMode=document.getElementById('shopeeOutputMode').value;try{localStorage.setItem('mag_shopee_cfg',JSON.stringify(shopeeState.cfg));}catch(e){}updateShopeeBadge();updateShopeeMainButton();}
  });
  try{const s=localStorage.getItem('mag_shopee_cfg');if(s)Object.assign(shopeeState.cfg,JSON.parse(s));}catch(e){}
  const shoCfgEl=document.getElementById('shopeeOutputMode');if(shoCfgEl)shoCfgEl.value=shopeeState.cfg.outputMode||'blank';
  updateShopeeBadge();updateShopeeMainButton();
});

