/* Ferramenta: unificador */
MAG.tool({
  id:'unificador',icon:'🔗',name:'Unificador de Etiquetas (PDF)',desc:'Junta etiqueta e DANFE de cada venda em uma página.',actions:'uniActions',badge:'uniSizeBadge',init:'ensureUnificadorLibs',
  badgeHtml:`        <span id="uniSizeBadge" class="size-badge" style="display:none">100×150 mm</span>`,
  actionsHtml:`          <div id="uniActions" class="flex items-center gap-2" style="display:none">
            <button id="uniCfg" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-sm">Configurações</button>
            <button id="uniMain" disabled class="px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-black text-sm disabled:opacity-50 disabled:cursor-not-allowed">Abrir PDF unificado</button>
          </div>`,
  panelHtml:`    <div id="tab-unificador" class="tab-panel hidden">
      <section class="uni-card">
        <div style="display:flex;align-items:flex-start;gap:14px;margin-bottom:16px">
          <div style="flex:0 0 auto;width:42px;height:42px;border-radius:12px;background:#2f6bff;color:#fff;display:grid;place-items:center;font-weight:700;font-size:14px">NF</div>
          <div>
            <h2 style="margin:0;font-size:19px;font-weight:650;color:var(--uni-text)">Unificador de Etiquetas</h2>
            <p style="margin:4px 0 0;color:var(--uni-muted);font-size:13.5px;max-width:720px">Junta etiqueta + DANFE de cada venda em uma única página.</p>
          </div>
        </div>
        <label id="uniDropzone" class="uni-dropzone" for="uniFileInput">
          <input id="uniFileInput" type="file" accept="application/pdf" multiple hidden />
          <svg class="uni-dz-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>
          <strong>Arraste os PDFs aqui</strong>
          <span>ou clique para selecionar — pode enviar vários arquivos de uma vez</span>
        </label>
        <div id="uniLoadingLibs" style="display:none;margin-top:12px;font-size:13px;color:var(--uni-muted);align-items:center;gap:8px">
          <span class="uni-spinner"></span><span>Carregando bibliotecas (só na 1ª vez)…</span>
        </div>
      </section>
      <section id="uniResults" class="uni-results" aria-live="polite" style="margin-top:20px"></section>
    </div>`,
  modalsHtml:`  <div id="uniCfgModal" class="config-modal">
    <div class="modal-backdrop"></div>
    <div class="config-container">
      <div class="config-header"><h3 class="text-lg font-semibold">Configurações — Unificador</h3></div>
      <div class="config-content">
        <div class="space-y-3">
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Modo de saída</legend>
              <select id="uniOutputMode" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
                <option value="download">Baixar como PDF</option>
                <option value="blank">Abrir em nova aba (para imprimir)</option>
              </select>
            </fieldset>
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Dimensões da etiqueta</legend>
              <div class="flex gap-2">
                <label class="flex-1"><span class="text-sm text-slate-600">Largura (mm)</span>
                  <input type="number" id="uniW" value="100" min="20" max="300" step="1" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
                <label class="flex-1"><span class="text-sm text-slate-600">Altura (mm)</span>
                  <input type="number" id="uniH" value="150" min="20" max="400" step="1" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
              </div>
            </fieldset>
          </div>
          <div class="compact-field">
            <label class="text-sm flex items-center gap-2"><input type="checkbox" id="uniKeepSecond"><span>Manter a 2ª página (DANFE) no PDF final</span></label>
          </div>
        </div>
      </div>
      <div class="config-footer">
        <button id="uniCfgCancel" class="px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-100 text-sm">Cancelar</button>
        <button id="uniCfgSave" class="px-4 py-2 rounded-md bg-slate-800 text-white hover:bg-slate-900 text-sm">Salvar</button>
      </div>
    </div>
  </div>`
});

/* ============ UNIFICADOR ============ */
let uniOutputMode='download';
const unificadorLibs={loaded:false,loading:null};
function loadScriptOnce(url){
  return new Promise((resolve,reject)=>{
    const existing=document.querySelector(`script[src="${url}"]`);
    if(existing){
      if(existing.dataset.loaded==='1')return resolve();
      existing.addEventListener('load',()=>resolve());
      existing.addEventListener('error',()=>reject(new Error('Falha: '+url)));
      return;
    }
    const s=document.createElement('script');
    s.src=url;s.onload=()=>{s.dataset.loaded='1';resolve();};s.onerror=()=>reject(new Error('Falha: '+url));
    document.head.appendChild(s);
  });
}
window.ensureUnificadorLibs=async function(){
  if(unificadorLibs.loaded)return;
  if(unificadorLibs.loading)return unificadorLibs.loading;
  const loader=document.getElementById('uniLoadingLibs');
  if(loader)loader.style.display='flex';
  unificadorLibs.loading=(async()=>{
    await loadScriptOnce('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js');
    await loadScriptOnce('https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js');
    /* mesma versão usada por Shopee e Volumes, para o worker nunca divergir */
    const pdfjs=await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs';
    unificadorLibs.pdfjs=pdfjs;
    unificadorLibs.loaded=true;
  })();
  try{await unificadorLibs.loading;}
  finally{if(loader)loader.style.display='none';}
  return unificadorLibs.loading;
};
const UNI={LINE_GAP:3,BORDER_WIDTH:0.5,PAD_MM:0.4,GAP_MM:0.6,MIN_DANFE_MM:28,MAX_DANFE_RATIO:0.42};
const UNI_RE_NUM_SERIE=/N[uú]mero\s*:?\s*([\d.,]+)\s*\/\s*S[eé]rie\s*:?\s*([A-Za-z0-9-]+)/i;
const UNI_RE_NUM=/N[uú]mero\s*:?\s*([\d.,]+)/i;
const UNI_RE_NF=/\bNF\s*:?\s*([\d.,]+)/i;
const UNI_RE_EMISSAO=/Emiss[aã]o\s*:?\s*(\d{2}\/\d{2}\/\d{4})/i;
function uniMmToPt(mm){return Number(mm)*72/25.4;}
function uniOnlyDigits(v){const d=String(v).replace(/\D/g,'');return d||null;}
function uniFindChave(text){
  let m=text.match(/(?<!\d)\d{44}(?!\d)/);
  if(m)return m[0];
  const joined=text.replace(/(?<=\d)[\s.\-]+(?=\d)/g,'');
  m=joined.match(/(?<!\d)\d{44}(?!\d)/);
  return m?m[0]:null;
}
function uniExtractInvoiceData(raw){
  const t=String(raw||'').replace(/\s+/g,' ').trim();
  let numero=null,serie=null;let m=t.match(UNI_RE_NUM_SERIE);
  if(m){numero=uniOnlyDigits(m[1]);serie=m[2].trim();}
  else if((m=t.match(UNI_RE_NUM)))numero=uniOnlyDigits(m[1]);
  else if((m=t.match(UNI_RE_NF)))numero=uniOnlyDigits(m[1]);
  const me=t.match(UNI_RE_EMISSAO);
  return{numero,serie,chave:uniFindChave(t),emissao:me?me[1]:null};
}
async function uniGenerateBarcodePNG(chave){
  if(typeof JsBarcode==='undefined')return null;
  if(!chave||chave.length!==44)return null;
  try{
    const canvas=document.createElement('canvas');
    JsBarcode(canvas,chave,{format:'CODE128C',width:2,height:60,displayValue:false,margin:0,background:'#ffffff',lineColor:'#000000'});
    const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
    if(!blob)return null;
    return await blob.arrayBuffer();
  }catch(err){return null;}
}
async function uniRenderPageToCanvas(jsDoc,pageNumber,scale){
  const page=await jsDoc.getPage(pageNumber);
  const vp=page.getViewport({scale:scale||3});
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
  await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
  return canvas;
}
async function uniCanvasToPngBytes(canvas){const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));return await blob.arrayBuffer();}
async function uniReadPageLayout(doc,pageNumber){
  const page=await doc.getPage(pageNumber);
  const vp=page.getViewport({scale:1});
  const content=await page.getTextContent();
  const items=[];
  for(const item of content.items){
    if(typeof item.str!=='string'||!item.str.trim())continue;
    const t=unificadorLibs.pdfjs.Util.transform(vp.transform,item.transform);
    items.push({text:item.str,x:t[4],y:vp.height-t[5],height:item.height||0});
  }
  return{items,text:items.map(i=>i.text).join(' '),width:vp.width,height:vp.height,rotation:page.rotate||0,view:page.view};
}
function uniDrawInfoBlockInRect(page,data,fontRegular,fontBold,barcodeImage,rectX,rectY,rectW,rectH){
  const rgb=window.PDFLib.rgb;const U=UNI;
  const innerPadX=Math.min(rectW*0.045,rectH*0.30);
  const innerPadY=Math.min(rectH*0.12,2);
  const innerW=rectW-innerPadX*2;
  const innerH=rectH-innerPadY*2;
  const sizeHeader=Math.max(4.5,Math.min(9,innerH*0.22));
  const sizeNF=Math.max(4,Math.min(8,innerH*0.18));
  const sizeChave=Math.max(3,Math.min(5.5,innerH*0.13));
  const lineGap=Math.max(0.5,innerH*0.035);
  const sections=[];
  sections.push({type:'text',text:'DANFE SIMPLIFICADA - ETIQUETA',size:sizeHeader,font:fontBold});
  const parts=[];
  if(data.numero)parts.push('NF nº '+data.numero);
  if(data.serie)parts.push('Série '+data.serie);
  if(data.emissao)parts.push('Emissão: '+data.emissao);
  if(parts.length)sections.push({type:'text',text:parts.join('  ·  '),size:sizeNF,font:fontBold});
  let barcodeSlot=null;
  if(barcodeImage){barcodeSlot={type:'barcode',img:barcodeImage,width:innerW,height:innerW*(barcodeImage.height/barcodeImage.width)};sections.push(barcodeSlot);}
  if(data.chave)sections.push({type:'text',text:data.chave,size:sizeChave,font:fontRegular});
  else if(!barcodeImage)sections.push({type:'text',text:'Chave de acesso não localizada',size:sizeChave,font:fontRegular});
  for(const s of sections){if(s.type!=='text')continue;const w=s.font.widthOfTextAtSize(s.text,s.size);if(w>innerW)s.size*=(innerW/w);}
  const measure=()=>{let h=0;for(let i=0;i<sections.length;i++){const s=sections[i];h+=(s.type==='barcode')?s.height:s.size*1.20;if(i<sections.length-1)h+=lineGap;}return h;};
  let contentH=measure();
  if(contentH>innerH&&barcodeSlot){
    const nonBarcode=contentH-barcodeSlot.height;
    const allowed=innerH-nonBarcode;
    const newH=Math.max(innerH*0.18,allowed);
    const ratio=barcodeImage.width/barcodeImage.height;
    barcodeSlot.height=newH;barcodeSlot.width=newH*ratio;contentH=measure();
  }
  if(contentH>innerH&&contentH>0){const s=innerH/contentH;for(const sec of sections){if(sec.type==='text')sec.size*=s;else sec.height*=s;}contentH=measure();}
  page.drawRectangle({x:rectX,y:rectY,width:rectW,height:rectH,borderColor:rgb(0,0,0),borderWidth:U.BORDER_WIDTH,color:undefined});
  const centerX=rectX+rectW/2;
  const startY=rectY+rectH-(rectH-contentH)/2;
  let cursor=startY;
  for(const sec of sections){
    if(sec.type==='text'){
      const w=sec.font.widthOfTextAtSize(sec.text,sec.size);
      page.drawText(sec.text,{x:centerX-w/2,y:cursor-sec.size,size:sec.size,font:sec.font,color:rgb(0,0,0)});
      cursor-=sec.size*1.20+lineGap;
    }else{
      page.drawImage(sec.img,{x:centerX-sec.width/2,y:cursor-sec.height,width:sec.width,height:sec.height});
      cursor-=sec.height+lineGap;
    }
  }
}
async function uniBuildUnifiedPdf(file,options){
  const{PDFDocument,StandardFonts}=window.PDFLib;
  const keepSecond=!!(options&&options.keepSecondPage);
  const targetWmm=Math.max(20,Number(options&&options.widthMm)||100);
  const targetHmm=Math.max(20,Number(options&&options.heightMm)||150);
  const targetW=uniMmToPt(targetWmm);
  const targetH=uniMmToPt(targetHmm);
  const buffer=await file.arrayBuffer();
  const bytes=new Uint8Array(buffer);
  const srcDoc=await PDFDocument.load(bytes,{ignoreEncryption:true});
  const jsDoc=await unificadorLibs.pdfjs.getDocument({data:bytes.slice()}).promise;
  const totalPages=srcDoc.getPageCount();
  const outDoc=await PDFDocument.create();
  const fR=await outDoc.embedFont(StandardFonts.Helvetica);
  const fB=await outDoc.embedFont(StandardFonts.HelveticaBold);
  const summary={totalPages,sales:0,withKey:0,withoutKey:0,items:[]};
  const pad=uniMmToPt(UNI.PAD_MM);
  const gap=uniMmToPt(UNI.GAP_MM);
  const estDanfeW=targetW-pad*2;
  const naturalBarH=estDanfeW/9.23;
  const minDanfeHmm=(naturalBarH*25.4/72)+14;
  const minDanfeH=uniMmToPt(Math.max(UNI.MIN_DANFE_MM,minDanfeHmm));
  const maxDanfeH=targetH*UNI.MAX_DANFE_RATIO;
  for(let i=0;i<totalPages;i+=2){
    const firstIdx=i,secondIdx=i+1;
    const layoutA=await uniReadPageLayout(jsDoc,firstIdx+1);
    const data=uniExtractInvoiceData(layoutA.text);
    let originPage=firstIdx+1;
    if((!data.chave||!data.numero||!data.emissao)&&secondIdx<totalPages){
      const layoutB=await uniReadPageLayout(jsDoc,secondIdx+1);
      const dataB=uniExtractInvoiceData(layoutB.text);
      if(dataB.chave||dataB.numero||dataB.emissao){
        if(!data.numero&&dataB.numero)data.numero=dataB.numero;
        if(!data.serie&&dataB.serie)data.serie=dataB.serie;
        if(!data.chave&&dataB.chave)data.chave=dataB.chave;
        if(!data.emissao&&dataB.emissao)data.emissao=dataB.emissao;
        originPage=secondIdx+1;
      }
    }
    let barcodeImage=null;
    if(data.chave){
      const pngBytes=await uniGenerateBarcodePNG(data.chave);
      if(pngBytes){try{barcodeImage=await outDoc.embedPng(pngBytes);}catch(err){}}
    }
    const canvas=await uniRenderPageToCanvas(jsDoc,firstIdx+1,3);
    const labelPng=await uniCanvasToPngBytes(canvas);
    const labelImg=await outDoc.embedPng(labelPng);
    const availW=targetW-pad*2;
    const availH=targetH-pad*2;
    const aspect=canvas.width/canvas.height;
    let shipW=availW;
    let shipH=shipW/aspect;
    let danfeH=availH-shipH-gap;
    if(danfeH>maxDanfeH)danfeH=maxDanfeH;
    if(danfeH<minDanfeH){
      danfeH=minDanfeH;
      shipH=availH-danfeH-gap;
      if(shipH<0)shipH=availH*0.55;
      shipW=shipH*aspect;
      if(shipW>availW){shipW=availW;shipH=shipW/aspect;danfeH=Math.min(maxDanfeH,availH-shipH-gap);}
    }
    const newPage=outDoc.addPage([targetW,targetH]);
    const shipX=(targetW-shipW)/2;
    const shipY=targetH-pad-shipH;
    newPage.drawImage(labelImg,{x:shipX,y:shipY,width:shipW,height:shipH});
    const danfeW=shipW;
    const danfeX=(targetW-danfeW)/2;
    const danfeY=pad;
    try{uniDrawInfoBlockInRect(newPage,data,fR,fB,barcodeImage,danfeX,danfeY,danfeW,danfeH);}catch(err){}
    summary.sales++;
    if(data.chave)summary.withKey++;else summary.withoutKey++;
    summary.items.push({numero:data.numero,serie:data.serie,chave:data.chave,emissao:data.emissao,originPage});
    if(keepSecond&&secondIdx<totalPages){
      const canvas2=await uniRenderPageToCanvas(jsDoc,secondIdx+1,3);
      const png2=await uniCanvasToPngBytes(canvas2);
      const img2=await outDoc.embedPng(png2);
      const p2=outDoc.addPage([targetW,targetH]);
      const r2=canvas2.width/canvas2.height;
      let dW2=availW;
      let dH2=dW2/r2;
      if(dH2>availH){dH2=availH;dW2=dH2*r2;}
      p2.drawImage(img2,{x:(targetW-dW2)/2,y:(targetH-dH2)/2,width:dW2,height:dH2});
    }
  }
  const outBytes=await outDoc.save();
  return{blob:new Blob([outBytes],{type:'application/pdf'}),summary};
}
const uniEls={
  input:document.getElementById('uniFileInput'),
  dropzone:document.getElementById('uniDropzone'),
  results:document.getElementById('uniResults'),
  keepSecond:document.getElementById('uniKeepSecond'),
  width:document.getElementById('uniW'),
  height:document.getElementById('uniH')
};
const UNI_CFG_KEY='mag_uni_cfg';
(function restoreUniCfg(){
  try{
    const raw=localStorage.getItem(UNI_CFG_KEY);
    if(!raw)return;
    const cfg=JSON.parse(raw);
    if(uniEls.width&&cfg.widthMm)uniEls.width.value=cfg.widthMm;
    if(uniEls.height&&cfg.heightMm)uniEls.height.value=cfg.heightMm;
    if(uniEls.keepSecond&&typeof cfg.keepSecond==='boolean')uniEls.keepSecond.checked=cfg.keepSecond;
    if(cfg.outputMode)uniOutputMode=cfg.outputMode;
  }catch(e){}
})();
function saveUniCfg(){
  try{
    localStorage.setItem(UNI_CFG_KEY,JSON.stringify({
      widthMm:Number(uniEls.width&&uniEls.width.value)||100,
      heightMm:Number(uniEls.height&&uniEls.height.value)||150,
      keepSecond:!!(uniEls.keepSecond&&uniEls.keepSecond.checked),
      outputMode:uniOutputMode
    }));
  }catch(e){}
}
if(uniEls.width)uniEls.width.addEventListener('change',saveUniCfg);
if(uniEls.height)uniEls.height.addEventListener('change',saveUniCfg);
if(uniEls.keepSecond)uniEls.keepSecond.addEventListener('change',saveUniCfg);
const uniOutputs=[];
if(uniEls.input&&uniEls.dropzone){
  uniEls.input.addEventListener('change',e=>{uniHandleFiles(e.target.files);uniEls.input.value='';});
  ['dragenter','dragover'].forEach(ev=>uniEls.dropzone.addEventListener(ev,e=>{e.preventDefault();uniEls.dropzone.classList.add('is-over');}));
  ['dragleave','drop'].forEach(ev=>uniEls.dropzone.addEventListener(ev,e=>{e.preventDefault();uniEls.dropzone.classList.remove('is-over');}));
  uniEls.dropzone.addEventListener('drop',e=>{
    if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length)uniHandleFiles(e.dataTransfer.files);
  });
}
async function uniHandleFiles(fileList){
  const files=Array.from(fileList).filter(f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name));
  if(!files.length){alert('Nenhum PDF válido.');return;}
  try{await window.ensureUnificadorLibs();}
  catch(e){alert('Falha ao carregar bibliotecas do Unificador.\n\n'+e.message);return;}
  const widthMm=Number(uniEls.width&&uniEls.width.value)||100;
  const heightMm=Number(uniEls.height&&uniEls.height.value)||150;
  const keepSecond=!!(uniEls.keepSecond&&uniEls.keepSecond.checked);
  uniEls.results.innerHTML='';
  uniOutputs.length=0;
  uniResetMain();
  for(const file of files){
    const card=uniCreateCard(file.name);
    uniEls.results.appendChild(card.el);
    card.setBusy();
    try{
      const{blob,summary}=await uniBuildUnifiedPdf(file,{keepSecondPage:keepSecond,widthMm,heightMm});
      const outName=file.name.replace(/\.pdf$/i,'')+'_unificado.pdf';
      const url=URL.createObjectURL(blob);
      uniOutputs.push({name:outName,url,blob});
      card.setDone(outName,url,summary);
    }catch(err){console.error(err);card.setError(err);}
  }
  /* com um só arquivo, o botão do topo basta */
  if(uniOutputs.length===1)uniEls.results.querySelectorAll('.uni-actions').forEach(n=>n.remove());
  await uniPrepareMain();
}
function uniCreateCard(fileName){
  const el=document.createElement('article');el.className='uni-result-card';
  const head=document.createElement('div');head.className='uni-result-head';
  const name=document.createElement('div');name.className='uni-result-name';name.textContent=fileName;
  const badge=document.createElement('span');badge.className='uni-badge busy';badge.textContent='Processando';
  const spinner=document.createElement('span');spinner.className='uni-spinner';
  head.append(name,badge,spinner);
  const meta=document.createElement('div');meta.className='uni-result-meta';
  const actions=document.createElement('div');actions.className='uni-actions';
  el.append(head,meta,actions);
  return{
    el,
    setBusy(){badge.className='uni-badge busy';badge.textContent='Processando';spinner.style.display='';},
    setDone(outName,url,summary){
      spinner.style.display='none';
      badge.className='uni-badge ok';badge.textContent='Pronto';
      meta.replaceChildren();
      const found=summary.items.filter(i=>i.chave).length;
      const missing=summary.items.length-found;
      meta.append(
        uniRow('Vendas detectadas',String(summary.sales)),
        uniRow('Páginas de entrada',String(summary.totalPages)),
        uniRow('Chaves localizadas',found+' de '+summary.items.length)
      );
      if(missing>0){
        const w=document.createElement('div');w.className='uni-row';
        w.innerHTML='<span class="uni-k"></span><span class="uni-v" style="color:var(--uni-err)">'+missing+' venda(s) sem chave legível</span>';
        meta.append(w);
      }
      summary.items.forEach((item,idx)=>{
        const parts=[];
        parts.push(item.numero?('NF '+item.numero+(item.serie?'/'+item.serie:'')):'NF não encontrada');
        parts.push(item.emissao?('Emissão '+item.emissao):'sem data');
        parts.push(item.chave||'chave não encontrada');
        meta.append(uniRow('Venda '+(idx+1),parts.join('  ·  ')));
      });
      const link=document.createElement('a');
      link.className='uni-btn primary';
      link.href=url;
      if(uniOutputMode==='download'){link.download=outName;link.textContent='Baixar PDF unificado';}
      else{link.target='_blank';link.rel='noopener';link.textContent='Abrir PDF unificado';}
      actions.replaceChildren(link);
    },
    setError(err){
      spinner.style.display='none';
      badge.className='uni-badge err';badge.textContent='Erro';
      meta.replaceChildren();
      const m=document.createElement('div');m.className='uni-row';
      m.innerHTML='<span class="uni-k"></span><span class="uni-v" style="color:var(--uni-err)"></span>';
      m.querySelector('.uni-v').textContent=(err&&err.message)||String(err);
      meta.append(m);
      actions.replaceChildren();
    }
  };
}
function uniRow(k,v){
  const d=document.createElement('div');d.className='uni-row';
  const ks=document.createElement('span');ks.className='uni-k';ks.textContent=k;
  const vs=document.createElement('span');vs.className='uni-v';vs.textContent=v;
  d.append(ks,vs);return d;
}
let uniMainUrl=null,uniMainName='',uniMergedUrl=null,uniMainRun=0;
function uniMainLabel(){
  const btn=document.getElementById('uniMain');
  btn.textContent=uniOutputMode==='download'?'Baixar PDF unificado':'Abrir PDF unificado';
}
function uniResetMain(){
  uniMainRun++;
  uniMainUrl=null;
  if(uniMergedUrl){URL.revokeObjectURL(uniMergedUrl);uniMergedUrl=null;}
  document.getElementById('uniMain').disabled=true;
  uniMainLabel();
}
/* Prepara o botão do topo: 1 arquivo = o próprio PDF; vários = todos juntos */
async function uniPrepareMain(){
  if(!uniOutputs.length)return;
  const run=++uniMainRun;
  let url=uniOutputs[0].url,name=uniOutputs[0].name;
  if(uniOutputs.length>1){
    try{
      const merged=await uniMergeBlobs(uniOutputs.map(o=>o.blob));
      if(run!==uniMainRun)return;
      url=uniMergedUrl=URL.createObjectURL(merged);
      name='notas_unificadas.pdf';
    }catch(err){alert('Falha ao juntar: '+err.message);return;}
  }
  uniMainUrl=url;uniMainName=name;
  uniMainLabel();
  document.getElementById('uniMain').disabled=false;
}
document.getElementById('uniMain').addEventListener('click',()=>{
  if(!uniMainUrl)return;
  const a=document.createElement('a');a.href=uniMainUrl;
  if(uniOutputMode==='download')a.download=uniMainName;
  else{a.target='_blank';a.rel='noopener';}
  a.click();
});
async function uniMergeBlobs(blobs){
  const{PDFDocument}=window.PDFLib;
  const out=await PDFDocument.create();
  for(const blob of blobs){
    const b=new Uint8Array(await blob.arrayBuffer());
    const d=await PDFDocument.load(b,{ignoreEncryption:true});
    const pages=await out.copyPages(d,d.getPageIndices());
    pages.forEach(p=>out.addPage(p));
  }
  const bytes=await out.save();
  return new Blob([bytes],{type:'application/pdf'});
}
  uniMainLabel();
function updateUniBadge(){const b=document.getElementById('uniSizeBadge');if(!b)return;const w=document.getElementById('uniW')?.value||100;const h=document.getElementById('uniH')?.value||150;b.textContent=`${w}×${h} mm`;}
document.addEventListener('DOMContentLoaded',()=>{
  setupSimpleCfgModal({
    modalId:'uniCfgModal',openBtnId:'uniCfg',cancelBtnId:'uniCfgCancel',saveBtnId:'uniCfgSave',
    readFn:()=>({w:document.getElementById('uniW').value,h:document.getElementById('uniH').value,keepSecond:document.getElementById('uniKeepSecond').checked,outputMode:document.getElementById('uniOutputMode').value}),
    applyFn:(v)=>{document.getElementById('uniW').value=v.w;document.getElementById('uniH').value=v.h;document.getElementById('uniKeepSecond').checked=v.keepSecond;document.getElementById('uniOutputMode').value=v.outputMode;},
    onSave:()=>{uniOutputMode=document.getElementById('uniOutputMode').value||'download';saveUniCfg();updateUniBadge();uniMainLabel();}
  });
  const uniCfgEl=document.getElementById('uniOutputMode');if(uniCfgEl)uniCfgEl.value=uniOutputMode||'download';
  updateUniBadge();
});


/* Automação: PDFs de entrada -> um PDF unificado */
MAG.automation('unificador',{
  inputs:[{id:'pdf',label:'PDFs das etiquetas',kind:'pdf',multiple:true}],
  outputs:[{id:'pdf',label:'PDF unificado',kind:'pdf'}],
  async run({pdf}){
    await uniHandleFiles(pdf);
    const blobs=uniOutputs.map(o=>o.blob);
    if(!blobs.length)throw new Error('Nenhum PDF foi unificado.');
    const out=blobs.length===1?blobs[0]:await uniMergeBlobs(blobs);
    return {pdf:new File([out],'etiquetas_unificadas.pdf',{type:'application/pdf'})};
  }
});
