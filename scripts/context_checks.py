"""Menu de contexto, recarga e posições fixas; perfil descartável."""
import time,json
from pathlib import Path
def exercise(app,output,wait,passed):
    time.sleep(.25)
    p=app.ipc('load_library')['preferences'];p.update(autoImmersive=False,lastSeenRelease='2.4.10',formattingPosition='bottom')
    app.ipc('save_preferences',preferences=p)
    try:app.click('.window-controls button:last-child')
    except RuntimeError:pass
    app.stop();app.start();app.call('/window/rect',{'width':1180,'height':780})
    app.click('[aria-label="Mostrar navegação"]')
    assert app.ipc('plugin:app|version')=='2.4.10'
    app.editor('editor.commands.setContent("<p>Rascunho preservado</p>");editor.commands.focus("end");return true');app.paint()
    app.js('window.reloadMarker="preservado";window.contextResults=[];window.addEventListener("contextmenu",e=>window.contextResults.push(e.defaultPrevented))')
    for selector in ['.document-toolbar','.sidebar','.tiptap']:
        element=app.stable_element(selector)
        app.call('/actions',{'actions':[{'type':'pointer','id':'mouse','parameters':{'pointerType':'mouse'},'actions':[{'type':'pointerMove','origin':{'element-6066-11e4-a52e-4f735466cecf':element},'x':0,'y':0},{'type':'pointerDown','button':2},{'type':'pointerUp','button':2}]}]})
    assert app.js('return window.contextResults.length>=3&&window.contextResults.every(Boolean)')
    app.editor('editor.commands.focus("end");return true');app.paint()
    app.real_key('\ue035');app.real_key('r',ctrl=True);app.real_key('r',ctrl=True,shift=True)
    time.sleep(.2)
    assert app.js('return window.reloadMarker')=='preservado'
    assert app.editor('return editor.getText()')=='Rascunho preservado'
    assert app.editor('return editor.isActive({textAlign:"right"})')
    app.screenshot(output/'context-preserved.png')
    passed('clique direito real na escrita, lateral e cabeçalho é cancelado; F5/Ctrl+R/Ctrl+Shift+R preservam documento e janela')
    app.editor('editor.commands.clearContent();editor.commands.focus();return true');app.paint()
    themes=['Claro','Escuro','Sépia Noturno','Carmim','Pride','Maré'];results=[]
    def geometry():
        return app.js('const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:(r.left+r.right)/2,y:r.top,bottom:r.bottom}};return {width:innerWidth,hint:rect(".writing-hint"),count:rect(".word-count"),local:rect(".local-indicator"),sidebar:rect(".sidebar"),toolbar:document.querySelector(".formatting")?.getBoundingClientRect().toJSON()}')
    for theme in themes:
        app.key(',',ctrl=True);app.click('[data-section=appearance]');app.click(f'[aria-label="{theme}"]');app.click('.modal-header button');time.sleep(.25)
        if app.js('return !!document.querySelector(".formatting")'):app.click('[aria-label="Ferramentas de formatação"]')
        time.sleep(.25);before=geometry()
        app.click('[aria-label="Ferramentas de formatação"]');time.sleep(.25);after=geometry()
        for m in [before,after]:
            assert abs(m['hint']['x']-m['width']/2)<1,m
            assert abs(m['count']['x']-m['width']/2)<1,m
            assert abs(m['local']['x']-m['sidebar']['x'])<1,m
        for field in ['hint','count','local']:assert abs(before[field]['y']-after[field]['y'])<1,(theme,field,before,after)
        results.append({'theme':theme,'before':before,'after':after})
        if theme=='Pride':
            app.screenshot(output/'pride-on.png');app.click('[aria-label="Ferramentas de formatação"]');app.screenshot(output/'pride-off.png')
    (output.parent/'geometry.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
    passed('seis temas: mensagem e contagem centralizadas; aviso local centralizado na lateral; alturas constantes ao alternar a barra')
    time.sleep(.25)
    custom=app.ipc('load_library')['preferences'];custom['shortcuts']['new']='F5';app.ipc('save_preferences',preferences=custom)
    try:app.click('.window-controls button:last-child')
    except RuntimeError:pass
    app.stop();app.start();app.js('window.customReloadMarker=true')
    count=app.js('return document.querySelectorAll(".tiptap").length');app.real_key('\ue035')
    wait(lambda:app.js('return document.querySelectorAll(".tiptap").length')==count+1,'atalho personalizado F5')
    assert app.js('return window.customReloadMarker')
    passed('F5 personalizado continua abrindo nova guia sem recarregar a janela')
    time.sleep(.25)
    p=app.ipc('load_library')['preferences'];p['lastSeenRelease']='2.4.9';app.ipc('save_preferences',preferences=p)
    try:app.click('.window-controls button:last-child')
    except RuntimeError:pass
    app.stop();app.start()
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'novidades de correções')
    assert app.js('return document.querySelector(".news-copy").textContent.includes("Correções de bugs")')
    if (Path(__file__).resolve().parents[1]/'public/news/fixes-2.4.10.png').exists():
        wait(lambda:app.js('const i=document.querySelector(".news-media img");return i&&i.complete&&i.naturalWidth>0'),'captura atual')
        app.screenshot(output/'fixes-news.png')
    app.click('.whats-new .modal-header button')
    app.key(',',ctrl=True);app.click('[data-section=about]');app.click('[data-news-reopen]')
    assert app.js('return document.querySelector(".whats-new .modal-header h2").textContent.includes("2.4.10")')
    app.click('.whats-new .modal-header button')
    passed('aviso curto de correções abre após atualizar e reabre em Sobre')
