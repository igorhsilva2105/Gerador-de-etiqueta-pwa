/* Ferramenta: pareador */
MAG.tool({
  id:'pareador',icon:'🧩',name:'Pareador de Etiquetas (Envio + NF)',desc:'Junta a etiqueta de envio e a da NF em páginas seguidas.',actions:'parActions',init:'ensurePareador',
  actionsHtml:`          <div id="parActions" class="flex items-center gap-2" style="display:none">
            <button id="parCfg" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-sm">Configurações</button>
            <button id="parGo" disabled class="px-4 py-2 rounded-xl text-sm bg-slate-900 text-white hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed">Parear etiquetas</button>
            <button id="parDl" disabled class="px-4 py-2 rounded-xl text-sm border border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed">Baixar PDF</button>
            <button id="parClear" class="px-4 py-2 rounded-xl text-sm bg-red-100 text-red-700 hover:bg-red-200">Limpar</button>
          </div>`,
  panelHtml:`    <div id="tab-pareador" class="tab-panel hidden">
      <iframe id="parFrame" title="Pareador de Etiquetas" scrolling="no" class="block w-full" style="width:100%;border:0;min-height:calc(100vh - 170px)"></iframe>
    </div>`,
  modalsHtml:`<div id="parCfgModal" class="config-modal">
  <div class="modal-backdrop"></div>
  <div class="config-container">
    <div class="config-header"><h3 class="text-lg font-semibold">Configurações — Pareador</h3></div>
    <div class="config-content">
      <label class="block text-sm font-medium text-slate-700">Modo de saída
        <select id="parOutputMode" class="mt-1 block w-full rounded-md border border-slate-300 p-2 text-sm">
          <option value="download">Baixar como PDF</option>
          <option value="app">Imprimir na própria página</option>
          <option value="blank">Imprimir via nova janela (about:blank)</option>
        </select>
      </label>
      <label class="block text-sm font-medium text-slate-700 mt-3">Ordem dos pares
        <select id="parOrder" class="mt-1 block w-full rounded-md border border-slate-300 p-2 text-sm">
          <option value="env">Igual ao PDF de envio</option>
          <option value="nf">Por número da NF</option>
        </select>
      </label>
    </div>
    <div class="config-footer">
      <button id="parCfgCancel" class="px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-100 text-sm">Cancelar</button>
      <button id="parCfgSave" class="px-4 py-2 rounded-md bg-slate-800 text-white hover:bg-slate-900 text-sm">Salvar</button>
    </div>
  </div>
</div>

`
});

(function(){
const SOURCE=[
"<!DOCTYPE html>",
"<html lang=\"pt-BR\">",
"<head>",
"<meta charset=\"utf-8\">",
"<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
"<title>Pareador de Etiquetas: Envio + NF</title>",
"<style>",
":root{--bg:#eef1f5;--card:#fff;--ink:#14213d;--mut:#5c677d;--line:#d5dbe5;--ok:#1b7f4b;--okbg:#e4f5eb;--warn:#a15c00;--warnbg:#fff3dc;--bad:#b3261e;--badbg:#fde8e6;--acc:#14213d}",
"*{box-sizing:border-box}",
"body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 \"Segoe UI\",system-ui,sans-serif}",
"main{max-width:920px;margin:0 auto;padding:28px 16px 60px}",
"h1{font-size:1.6rem;margin:0 0 4px}",
"p.sub{margin:0 0 22px;color:var(--mut)}",
".grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}",
"@media(max-width:640px){.grid{grid-template-columns:1fr}}",
".drop{display:block;background:var(--card);border:2px dashed var(--line);border-radius:10px;padding:22px 16px;text-align:center;cursor:pointer}",
".drop:hover,.drop.over,.drop:focus-within{border-color:var(--acc)}",
".drop.ok{border-style:solid;border-color:var(--ok)}",
".drop b{display:block;font-size:1.05rem}",
".drop span{color:var(--mut);font-size:.9rem}",
".drop input{position:absolute;opacity:0;width:1px;height:1px}",
".bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:18px 0}",
"select,button,.dl{font:inherit;border-radius:8px;border:1px solid var(--line);padding:9px 14px;background:var(--card);color:var(--ink)}",
"button.go,.dl{background:var(--acc);color:var(--bg);border-color:var(--acc);font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}",
"button:disabled{opacity:.4;cursor:not-allowed}",
"button:focus-visible,.dl:focus-visible,select:focus-visible{outline:3px solid var(--warn);outline-offset:2px}",
".box{border-radius:10px;padding:14px 16px;margin:14px 0}",
".box h2{font-size:1.05rem;margin:0 0 6px}",
".box ul{margin:0;padding-left:20px}",
".box.ok{background:var(--okbg);color:var(--ok)}",
".box.warn{background:var(--warnbg);color:var(--warn)}",
".box.bad{background:var(--badbg);color:var(--bad)}",
".box li{color:var(--ink)}",
"table{width:100%;border-collapse:collapse;background:var(--card);border-radius:10px;overflow:hidden;font-size:.95rem}",
"th,td{padding:8px 12px;text-align:left;border-bottom:1px solid var(--line)}",
"th{color:var(--mut);font-weight:600}",
".wrap{overflow-x:auto}",
"#st{color:var(--mut);min-height:1.5em}",
"</style>",
"<style>body{background:transparent}main{max-width:none;padding:0}#go,.dl,.bar label{display:none!important}h1{font-size:1.2rem}</style>",
"</head>",
"<body>",
"<main>",
"<h1>Pareador de etiquetas</h1>",
"<p class=\"sub\">Envie o PDF das etiquetas de envio e o PDF das etiquetas de NF. O app encontra as notas que aparecem nos dois e gera um PDF com cada par em páginas seguidas.</p>",
"",
"<div class=\"grid\">",
"  <label class=\"drop\" id=\"d-env\"><b>1. Etiquetas de envio</b><span id=\"n-env\">Clique ou solte o PDF aqui</span><input type=\"file\" accept=\"application/pdf\" id=\"f-env\"></label>",
"  <label class=\"drop\" id=\"d-nf\"><b>2. Etiquetas de NF</b><span id=\"n-nf\">Clique ou solte o PDF aqui</span><input type=\"file\" accept=\"application/pdf\" id=\"f-nf\"></label>",
"</div>",
"",
"<div class=\"bar\">",
"  <label>Ordem dos pares: <select id=\"ord\"><option value=\"env\">Igual ao PDF de envio</option><option value=\"nf\">Por número da NF</option></select></label>",
"  <button class=\"go\" id=\"go\" disabled>Parear e gerar PDF</button>",
"  <span id=\"st\"></span>",
"</div>",
"<div id=\"out\"></div>",
"</main>",
"",
"<script src=\"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js\"></script>",
"<script src=\"https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js\"></script>",
"<script>",
"pdfjsLib.GlobalWorkerOptions.workerSrc = \"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js\";",
"const $ = id => document.getElementById(id);",
"const files = {env: null, nf: null};",
"let lastUrl = null;",
"",
"function setFile(k, f) {",
"  if (!f || (f.type && f.type !== \"application/pdf\")) return;",
"  files[k] = f;",
"  $(\"n-\" + k).textContent = f.name;",
"  $(\"d-\" + k).classList.add(\"ok\");",
"  $(\"go\").disabled = !(files.env && files.nf);",
"}",
"for (const k of [\"env\", \"nf\"]) {",
"  const d = $(\"d-\" + k);",
"  $(\"f-\" + k).addEventListener(\"change\", e => setFile(k, e.target.files[0]));",
"  d.addEventListener(\"dragover\", e => { e.preventDefault(); d.classList.add(\"over\"); });",
"  d.addEventListener(\"dragleave\", () => d.classList.remove(\"over\"));",
"  d.addEventListener(\"drop\", e => { e.preventDefault(); d.classList.remove(\"over\"); setFile(k, e.dataTransfer.files[0]); });",
"}",
"",
"// Lê o texto de cada página e extrai a chave de acesso (44 dígitos), de onde saem série e número da NF.",
"function parsePage(text) {",
"  let chave = (text.match(/\\b\\d{44}\\b/) || [])[0];",
"  if (!chave) { const g = text.match(/\\b\\d{4}(?: \\d{4}){10}\\b/); if (g) chave = g[0].replace(/ /g, \"\"); }",
"  let serie, nf;",
"  if (chave) { serie = +chave.slice(22, 25); nf = +chave.slice(25, 34); }",
"  else {",
"    const m = text.match(/NF n[º°o]?\\s*(\\d+)\\s*·?\\s*Série\\s*(\\d+)/i);",
"    if (m) { nf = +m[1]; serie = +m[2]; }",
"    else { const s = text.match(/Série\\s*(\\d+)\\s+(\\d{3,9})\\b/i); if (s) { serie = +s[1]; nf = +s[2]; } }",
"  }",
"  const kind = /DANFE SIMPLIFICADA/i.test(text) ? \"env\" : /DANFE\\s*·\\s*NF-e/i.test(text) ? \"nf\" : \"?\";",
"  return {nf, serie, kind, key: nf != null ? serie + \"-\" + nf : null};",
"}",
"",
"async function readPdf(file) {",
"  const buf = await file.arrayBuffer();",
"  const doc = await pdfjsLib.getDocument({data: buf.slice(0)}).promise;",
"  const pages = [];",
"  for (let i = 1; i <= doc.numPages; i++) {",
"    const tc = await (await doc.getPage(i)).getTextContent();",
"    const text = tc.items.map(t => t.str).join(\" \").replace(/\\s+/g, \" \");",
"    pages.push({n: i, ...parsePage(text)});",
"  }",
"  return {buf, pages, name: file.name};",
"}",
"",
"const majority = pages => {",
"  const c = {env: 0, nf: 0};",
"  pages.forEach(p => { if (p.kind in c) c[p.kind]++; });",
"  return c.env > c.nf ? \"env\" : c.nf > c.env ? \"nf\" : \"?\";",
"};",
"const li = (arr, f) => arr.map(x => \"<li>\" + f(x) + \"</li>\").join(\"\");",
"const nfTxt = p => p.nf != null ? \"NF \" + p.nf + (p.serie !== 2 ? \" (série \" + p.serie + \")\" : \"\") : \"NF não identificada\";",
"",
"$(\"go\").addEventListener(\"click\", async () => {",
"  const st = $(\"st\"), out = $(\"out\");",
"  $(\"go\").disabled = true; out.innerHTML = \"\"; st.textContent = \"Lendo os PDFs...\";",
"  try {",
"    let E = await readPdf(files.env), N = await readPdf(files.nf), notice = \"\";",
"    if (majority(E.pages) === \"nf\" && majority(N.pages) === \"env\") {",
"      [E, N] = [N, E]; notice = \"Os arquivos pareciam trocados, então inverti os dois automaticamente.\";",
"    }",
"",
"    const countE = new Map(), countN = new Map();",
"    E.pages.forEach(p => p.key && countE.set(p.key, (countE.get(p.key) || 0) + 1));",
"    N.pages.forEach(p => p.key && countN.set(p.key, (countN.get(p.key) || 0) + 1));",
"",
"    const pairs = [], semEnv = [], semNf = [], seenE = new Map(), seenN = new Map();",
"    const listN = new Map();",
"    N.pages.forEach(p => p.key && (listN.get(p.key) || listN.set(p.key, []).get(p.key)).push(p));",
"",
"    E.pages.forEach(p => {",
"      if (!p.key) return semEnv.push({p, why: \"não consegui ler o número da NF nesta página\"});",
"      const i = seenE.get(p.key) || 0; seenE.set(p.key, i + 1);",
"      const m = listN.get(p.key);",
"      if (m && i < m.length) pairs.push({e: p, n: m[i]});",
"      else semEnv.push({p, why: m ? \"NF repetida no PDF de envio (já pareada)\" : \"não há etiqueta de NF correspondente\"});",
"    });",
"    N.pages.forEach(p => {",
"      if (!p.key) return semNf.push({p, why: \"não consegui ler o número da NF nesta página\"});",
"      const i = seenN.get(p.key) || 0; seenN.set(p.key, i + 1);",
"      const c = countE.get(p.key) || 0;",
"      if (i >= c) semNf.push({p, why: c ? \"NF repetida no PDF de NF (já pareada)\" : \"não há etiqueta de envio correspondente\"});",
"    });",
"",
"    if ($(\"ord\").value === \"nf\") pairs.sort((a, b) => a.e.serie - b.e.serie || a.e.nf - b.e.nf);",
"",
"    let html = \"\";",
"    if (notice) html += '<div class=\"box warn\">' + notice + \"</div>\";",
"    html += '<div class=\"box ' + (pairs.length ? \"ok\" : \"bad\") + '\"><h2>' + pairs.length + \" par(es) encontrado(s)</h2>\" +",
"      \"Envio: \" + E.pages.length + \" página(s) · NF: \" + N.pages.length + \" página(s)</div>\";",
"    if (semEnv.length) html += '<div class=\"box warn\"><h2>Etiquetas de envio sem par (' + semEnv.length + \")</h2><ul>\" +",
"      li(semEnv, x => \"<b>\" + nfTxt(x.p) + \"</b>, página \" + x.p.n + \" do PDF de envio: \" + x.why) + \"</ul></div>\";",
"    if (semNf.length) html += '<div class=\"box bad\"><h2>Etiquetas de NF sem par (' + semNf.length + \")</h2><ul>\" +",
"      li(semNf, x => \"<b>\" + nfTxt(x.p) + \"</b>, página \" + x.p.n + \" do PDF de NF: \" + x.why) + \"</ul></div>\";",
"    if (!semEnv.length && !semNf.length && pairs.length) html += '<div class=\"box ok\">Todas as etiquetas encontraram o seu par.</div>';",
"",
"    if (pairs.length) {",
"      st.textContent = \"Montando o PDF...\";",
"      const outDoc = await PDFLib.PDFDocument.create();",
"      const [de, dn] = await Promise.all([PDFLib.PDFDocument.load(E.buf), PDFLib.PDFDocument.load(N.buf)]);",
"      const ea = await outDoc.copyPages(de, pairs.map(x => x.e.n - 1));",
"      const na = await outDoc.copyPages(dn, pairs.map(x => x.n.n - 1));",
"      pairs.forEach((_, i) => { outDoc.addPage(ea[i]); outDoc.addPage(na[i]); });",
"      const bytes = await outDoc.save();",
"      window.pdfBytes = bytes;",
"      if (lastUrl) URL.revokeObjectURL(lastUrl);",
"      lastUrl = URL.createObjectURL(new Blob([bytes], {type: \"application/pdf\"}));",
"      html += '<p><a class=\"dl\" id=\"dl\" href=\"' + lastUrl + '\" download=\"etiquetas_pareadas.pdf\">Baixar PDF com ' + pairs.length * 2 + \" páginas</a></p>\";",
"      html += '<div class=\"wrap\"><table><thead><tr><th>Par</th><th>NF</th><th>Pág. no envio</th><th>Pág. na NF</th><th>Pág. no PDF final</th></tr></thead><tbody>' +",
"        pairs.map((x, i) => \"<tr><td>\" + (i + 1) + \"</td><td>\" + x.e.nf + \"</td><td>\" + x.e.n + \"</td><td>\" + x.n.n + \"</td><td>\" + (i * 2 + 1) + \" e \" + (i * 2 + 2) + \"</td></tr>\").join(\"\") + \"</tbody></table></div>\";",
"    }",
"    out.innerHTML = html;",
"    ",
"    st.textContent = \"Pronto.\";",
"  } catch (err) {",
"    console.error(err);",
"    st.textContent = \"\";",
"    out.innerHTML = '<div class=\"box bad\"><h2>Não foi possível processar</h2>' + (err.message || err) + \"</div>\";",
"  }",
"  $(\"go\").disabled = false;",
"});",
"</script>",
"</body>",
"</html>"
].join("\n");
  const frame=document.getElementById('parFrame');
  const go=document.getElementById('parGo'),dl=document.getElementById('parDl');
  const load=()=>{
    go.disabled=dl.disabled=true;
    frame.style.height='';
    frame.srcdoc=SOURCE;
  };
  window.ensurePareador=load;
  const q=sel=>frame.contentDocument&&frame.contentDocument.querySelector(sel);
  frame.addEventListener('load',()=>{
    const d=frame.contentDocument;
    if(!d||!d.getElementById('go'))return;
    /* os botões do topo acompanham o estado da ferramenta */
    const sync=()=>{go.disabled=d.getElementById('go').disabled;dl.disabled=!d.getElementById('dl');};
    new MutationObserver(sync).observe(d.body,{subtree:true,childList:true,attributes:true});
    new ResizeObserver(()=>{
      if(frame.offsetParent)frame.style.height=Math.ceil(d.body.getBoundingClientRect().height)+'px';
    }).observe(d.body);
    sync();
  });
  const select=document.getElementById('parOutputMode');
  const KEY='mag_par_cfg';
  let mode='download',pendente=false,anterior=null;
  try{const v=localStorage.getItem(KEY);if(['download','app','blank'].includes(v))mode=v;}catch(e){}
  const ordem=document.getElementById('parOrder');
  const KEY_ORDEM='mag_par_ordem';
  let ord='env';
  try{if(localStorage.getItem(KEY_ORDEM)==='nf')ord='nf';}catch(e){}
  const label=()=>{select.value=mode;ordem.value=ord;dl.textContent=OUTPUT_LABELS[mode];};
  const aplicarOrdem=()=>{const o=q('#ord');if(o)o.value=ord;};
  label();
  setupSimpleCfgModal({
    modalId:'parCfgModal',openBtnId:'parCfg',cancelBtnId:'parCfgCancel',saveBtnId:'parCfgSave',
    readFn:()=>({mode:select.value,ord:ordem.value}),
    applyFn:v=>{select.value=v.mode;ordem.value=v.ord;},
    onSave:()=>{
      const mudou=ordem.value!==ord;
      mode=select.value;ord=ordem.value;
      try{localStorage.setItem(KEY,mode);localStorage.setItem(KEY_ORDEM,ord);}catch(e){}
      label();aplicarOrdem();
      /* se já havia um PDF pronto, gera de novo na nova ordem */
      if(mudou&&q('#dl')&&!go.disabled)q('#go').click();
    }
  });

  /* transforma cada página do PDF em imagem, para imprimir */
  async function paginas(){
    const w=frame.contentWindow;
    const doc=await w.pdfjsLib.getDocument({data:w.pdfBytes.slice()}).promise;
    const out=[];
    for(let i=1;i<=doc.numPages;i++){
      const page=await doc.getPage(i),vp=page.getViewport({scale:300/72});
      const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
      await page.render({canvasContext:c.getContext('2d'),viewport:vp,intent:'print'}).promise;
      out.push({src:c.toDataURL('image/png'),w:(vp.width*25.4/300).toFixed(1),h:(vp.height*25.4/300).toFixed(1)});
    }
    return out;
  }
  const carregar=imgs=>Promise.all(imgs.map(i=>i.decode().catch(()=>{})));

  async function sair(){
    const a=q('#dl');
    if(!a)return;
    if(mode==='download'){a.click();return;}
    /* a janela precisa abrir já no clique, senão o navegador bloqueia */
    let win=null;
    if(mode==='blank'){
      win=window.open('','_blank');
      if(!win){alert('Permita pop-ups para imprimir.');return;}
      win.document.write('<title>Etiquetas pareadas</title><p>Preparando impressão...</p>');
    }
    dl.disabled=true;
    try{
      const pgs=await paginas();
      const size=`${pgs[0].w}mm ${pgs[0].h}mm`;
      const fit=`width:${pgs[0].w}mm;height:${pgs[0].h}mm;object-fit:contain;display:block;break-after:page`;
      const alvo=win?win.document:document;
      const imgs=pgs.map(p=>{const im=alvo.createElement('img');im.src=p.src;im.style.cssText=fit;return im;});
      const style=alvo.createElement('style');
      if(win){
        style.textContent=`@page{size:${size};margin:0}html,body{margin:0;padding:0}`;
        win.document.body.replaceChildren(style,...imgs);
        win.document.close();
        await carregar(imgs);
        win.focus();win.print();
      }else{
        cleanupAppPrintContainer();
        const box=document.createElement('div');box.id='appPrintContainer';
        style.textContent=`@media print{@page{size:${size};margin:0}}`;
        box.append(style,...imgs);
        document.body.appendChild(box);
        await carregar(imgs);
        document.body.classList.add('printing-labels');
        installAppPrintCleanup();
        window.print();
      }
    }catch(e){
      console.error(e);if(win)win.close();
      alert('Erro ao imprimir: '+(e.message||e));
    }
    dl.disabled=!q('#dl');
  }
  go.addEventListener('click',()=>{
    const b=q('#go');
    if(!b)return;
    aplicarOrdem();anterior=q('#dl');pendente=true;b.click();
  });
  /* no modo "baixar", o download começa sozinho ao terminar o pareamento */
  new MutationObserver(()=>{
    if(!pendente||go.disabled)return;
    pendente=false;
    const a=q('#dl');
    if(a&&a!==anterior&&mode==='download')a.click();
  }).observe(go,{attributes:true});
  dl.addEventListener('click',sair);
  document.getElementById('parClear').addEventListener('click',load);

  /* Automação: envio + NF -> PDF pareado */
  MAG.automation('pareador',{
    inputs:[{id:'env',label:'Etiquetas de envio',kind:'pdf'},{id:'nf',label:'Etiquetas de NF',kind:'pdf'}],
    outputs:[{id:'pdf',label:'PDF pareado',kind:'pdf'}],
    async run({env,nf}){
      await new Promise(r=>{frame.addEventListener('load',r,{once:true});load();});
      const w=frame.contentWindow,d=frame.contentDocument,botao=d.getElementById('go');
      /* recria os arquivos dentro do quadro: o pdf-lib de lá não aceita buffers de outra janela */
      const doQuadro=async f=>new w.File([await f.arrayBuffer()],f.name,{type:'application/pdf'});
      w.setFile('env',await doQuadro(env[0]));w.setFile('nf',await doQuadro(nf[0]));
      aplicarOrdem();w.pdfBytes=null;botao.click();
      while(botao.disabled)await new Promise(r=>setTimeout(r,100));
      if(!w.pdfBytes)throw new Error((d.getElementById('out').innerText||'Nenhum par encontrado.').trim().slice(0,300));
      return {pdf:new File([w.pdfBytes],'etiquetas_pareadas.pdf',{type:'application/pdf'})};
    }
  });
})();
