"""Verificações focadas da 2.4.8 em um perfil descartável."""
import time
from pathlib import Path

def exercise(app, output, wait, passed):
    version=app.ipc('plugin:app|version'); assert version=='2.4.8'
    def restart(since=None):
        p=app.ipc('load_library')['preferences'];p.update(autoImmersive=False,theme='tide',cursor='hidden',lastSeenRelease=since or version,sidebarSide='right',fontSizeControl='number')
        app.ipc('save_preferences',preferences=p)
        try: app.click('.window-controls button:last-child')
        except RuntimeError as e:
            if 'Session terminated without a reply' not in str(e): raise
        time.sleep(.2);app.stop();app.start()
    restart();app.call('/window/rect',{'width':1000,'height':740})
    # Native held/repeated keys: list scrolls, editor and page remain still.
    app.editor('editor.commands.setContent("<p>/</p>");editor.commands.focus("end");return true');app.paint()
    wait(lambda:app.js('return !!document.querySelector(".slash-menu")'),'menu /')
    count=app.js('return document.querySelectorAll(".slash-menu [role=option]").length')
    for i in range(count-1): app.real_key('ArrowDown')
    assert app.js('return document.querySelector(".slash-menu [aria-selected=true]").id.endsWith(arguments[0])',str(count-1))
    assert app.js('const m=document.querySelector(".slash-menu"),s=m.querySelector("[aria-selected=true]");return s.getBoundingClientRect().bottom<=m.getBoundingClientRect().bottom+1&&m.scrollTop>0')
    assert app.js('return document.scrollingElement.scrollTop===0&&document.querySelector(".editor-scroll:not(.inactive)").scrollTop===0')
    app.screenshot(output/'writing-commands.png');app.real_key('ArrowDown')
    assert app.js('return document.querySelector(".slash-menu [aria-selected=true]").id.endsWith("-0")')
    app.real_key('Escape');assert app.editor('return editor.getText()')=='/'
    passed('setas reais percorrem / inteiro, retornam ao início e rolam somente a lista')
    app.editor('editor.commands.setContent("<p>Palavras para escrever.</p>");editor.commands.focus("end");return true');app.paint()
    if not app.js('return !!document.querySelector(".formatting")'):app.click('[aria-label="Ferramentas de formatação"]')
    app.editor('editor.commands.setTextSelection({from:1,to:9});return true')
    app.click('[aria-label^="Alinhamento:"]');assert app.editor('return editor.isActive({textAlign:"center"})')
    app.click('[aria-label^="Alinhamento:"]');assert app.editor('return editor.isActive({textAlign:"right"})')
    app.click('[aria-label^="Alinhamento:"]');assert app.editor('return editor.isActive({textAlign:"left"})')
    app.click('.font-size-tools input');app.real_key('a',ctrl=True);app.keys('.font-size-tools input','20');app.real_key('Enter');assert app.editor('return editor.getAttributes("textStyle").fontSize')=='20px',app.js('return {value:document.querySelector(".font-size-tools input").value,html:document.querySelector(".tiptap").innerHTML}')
    app.real_wheel('.font-size-tools input',-100)
    assert app.editor('return editor.getAttributes("textStyle").fontSize')=='21px'
    app.click('[aria-label="Inserir link"]')
    assert app.js('const i=document.querySelector(".modal-body input[readonly]");return i&&i.value==="Palavras"')
    app.fill('.modal-body input[placeholder="exemplo.com"]','example.com');app.click('.modal-actions .primary')
    assert app.editor('return editor.getHTML().includes("https://example.com/")')
    app.editor('editor.commands.setTextSelection(editor.state.doc.content.size-1);return true');app.click('[aria-label="Inserir link"]')
    assert app.js('return document.querySelector(".modal-body input").value===""')
    app.fill('.modal-body input','Meu site');app.fill('.modal-body input[placeholder="exemplo.com"]','example.org');app.click('.modal-actions .primary')
    assert app.editor('return editor.getText().includes("Meu site")')
    passed('alinhamento cíclico, tamanho por número/roda e links com/sem seleção')
    # Both project and recent registered documents are available after reload.
    base=output.parent.resolve();project='writing-test'
    app.ipc('upsert_project',project={'id':project,'name':'Escrita','color':'#61755b','icon':'📖','position':0})
    for name,pid in [('Capítulo do projeto',project),('Referência recente',None)]:
        path=str(base/(name+'.md'))
        app.ipc('save_document',request={'path':path,'content':'# '+name,'expectedVersion':None,'overwrite':True,'projectId':pid,'assets':[]})
    restart()
    assert app.ipc('load_library')['preferences']['fontSizeControl']=='number'
    app.editor('editor.commands.setContent("<p>@</p>");editor.commands.focus("end");return true');app.paint()
    wait(lambda:app.js('return document.querySelectorAll(".slash-menu [data-document]").length===2'),'menções biblioteca')
    app.real_key('ArrowDown');app.real_key('Enter')
    wait(lambda:app.js('return !!document.querySelector(".document-reference")'),'inserir citação')
    path=app.js('return document.querySelector(".document-reference").dataset.documentPath')
    app.screenshot(output/'writing-mentions.png');app.click('.document-reference')
    wait(lambda:app.editor('return editor.getText().startsWith("Capítulo")||editor.getText().startsWith("Referência")'),'abrir documento citado')
    passed('cita documentos de projeto e recentes da biblioteca; clique abre documento local')
    # Right-side control and footer must move with the navigation, without a delayed grid animation.
    x=app.js('return document.querySelector(".show-navigation").getBoundingClientRect().left');assert x>700
    app.click('[aria-label="Mostrar navegação"]');time.sleep(.25)
    measurements=[]
    app.js('window.dragSamples=[];let last=performance.now();const until=last+1500;function sample(now){const a=document.querySelector(".sidebar").getBoundingClientRect(),b=document.querySelector(".statusbar").getBoundingClientRect();window.dragSamples.push({gap:Math.abs(a.left-b.right),ms:now-last});last=now;if(now<until)requestAnimationFrame(sample)}requestAnimationFrame(sample)')
    point=app.js('const r=document.querySelector(".sidebar-resizer").getBoundingClientRect();return {x:Math.floor(r.left+r.width/2),y:Math.floor(r.top+100)}')
    actions=[{'type':'pointerMove','origin':'viewport',**point},{'type':'pointerDown','button':0}]
    for delta in [-80,40,-110,20]: actions.append({'type':'pointerMove','origin':'viewport','x':point['x']+delta,'y':point['y'],'duration':180})
    actions.append({'type':'pointerUp','button':0})
    app.call('/actions',{'actions':[{'type':'pointer','id':'mouse','parameters':{'pointerType':'mouse'},'actions':actions}]})
    assert app.js('return Math.max(...window.dragSamples.map(x=>x.gap))<2')
    import json
    (output.parent/'resize-metrics.json').write_text(json.dumps(app.js('return window.dragSamples'),indent=2))
    for width in [200,280,380,230]:
        app.js('const e=document.querySelector(".sidebar-resizer");e.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft",bubbles:true}))')
        time.sleep(.04)
        measurements.append(app.js('const a=document.querySelector(".sidebar").getBoundingClientRect(),b=document.querySelector(".statusbar").getBoundingClientRect();return Math.abs(a.left-b.right)'))
    assert max(measurements)<2,measurements
    app.key(',',ctrl=True);app.click('[data-section=toolbar]');app.click('[data-formatting-position=side]');app.click('.modal-header button')
    wait(lambda:app.js('return getComputedStyle(document.querySelector(".formatting-shell")).backgroundColor!=="rgba(0, 0, 0, 0)"'),'superfície lateral')
    if app.js('return !!document.querySelector(".formatting.compact")'): app.click('[aria-label="Ferramentas de formatação"]')
    app.editor('editor.commands.setContent("<h1>Ideias em movimento</h1><p>Uma escrita mais leve, com ferramentas sempre por perto.</p>");editor.commands.focus("end");return true');app.paint();time.sleep(.3)
    assert app.js('const t=document.querySelector(".formatting").getBoundingClientRect(),h=document.querySelector(".document-toolbar").getBoundingClientRect();return t.top>=h.top')
    assert app.js('return getComputedStyle(document.querySelector(".formatting")).scrollbarWidth==="none"')
    app.screenshot(output/'writing-toolbar.png')
    app.call('/window/rect',{'width':720,'height':480});time.sleep(.3)
    wait(lambda:app.js('return !!document.querySelector(".toolbar-overflow-after")'),'indicador inferior de ferramentas')
    app.screenshot(output/'writing-toolbar-small.png')
    app.real_wheel('.formatting',900)
    wait(lambda:app.js('return !!document.querySelector(".toolbar-overflow-before")'),'indicador superior ao rolar')
    app.screenshot(output/'writing-toolbar-scrolled.png')
    assert app.js('return document.querySelector(".statusbar").scrollWidth<=document.querySelector(".statusbar").clientWidth')
    app.call('/window/rect',{'width':1000,'height':740})
    passed('botão recolhido acompanha lado direito; rodapé acompanha navegação; barra lateral tem fundo e janela mínima não transborda')
    restart('2.4.7')
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'novidades 2.4.8')
    image=app.js('const i=document.querySelector(".news-media img");return i&&i.complete&&i.naturalWidth>0')
    if (Path(__file__).resolve().parents[1]/'public/news/writing-2.4.8.png').exists(): assert image
    if image: app.screenshot(output/'writing-news.png')
    app.click('[data-news-action=toolbar]')
    assert app.js('return !!document.querySelector("[data-section=toolbar][aria-current]")||!!document.querySelector("[data-formatting-position=side]")')
    app.click('[aria-label="Voltar às novidades"]')
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'retorno da barra às novidades')
    app.click('.whats-new .modal-header button')
    app.key(',',ctrl=True);app.click('[data-section=about]');app.click('[data-news-reopen]')
    assert app.js('return document.querySelector(".whats-new .modal-header h2").textContent.includes("2.4.8")')
    app.click('.whats-new .modal-header button')
    passed('novidades próprias abrem após upgrade e reabrem em Sobre; preferência de tamanho persiste')
