"""Lateral recolhida somente na abertura; escolhas durante a sessão preservadas."""
import time

def exercise(app, output, wait, passed):
    v=app.ipc('plugin:app|version');assert v=='2.4.7'
    wait(lambda:app.js('return document.querySelector(".app").classList.contains("sidebar-hidden")'),'lateral recolhida na primeira abertura')
    p=app.ipc('load_library')['preferences'];p.update(sidebarVisible=True,lastSeenRelease=v,autoImmersive=True);app.ipc('save_preferences',preferences=p)
    def restart():
        try:app.click('.window-controls button:last-child')
        except RuntimeError as e:
            if 'Session terminated without a reply' not in str(e):raise
        time.sleep(.2);app.stop();app.start()
    restart()
    wait(lambda:app.js('return document.querySelector(".app").classList.contains("sidebar-hidden")'),'abertura recolhida mesmo com preferência anterior aberta')
    app.screenshot(output/'startup-collapsed.png')
    app.click('[aria-label="Mostrar navegação"]')
    wait(lambda:not app.js('return document.querySelector(".app").classList.contains("sidebar-hidden")'),'abrir projetos')
    app.keys('.editor-scroll:not(.inactive) .tiptap','Uma ideia para escrever.')
    wait(lambda:app.js('return document.querySelector(".app").classList.contains("immersive")'),'Zen automático')
    app.real_key('Escape')
    wait(lambda:not app.js('return document.querySelector(".app").classList.contains("immersive")'),'sair do Zen')
    assert not app.js('return document.querySelector(".app").classList.contains("sidebar-hidden")')
    assert app.ipc('load_library')['preferences']['sidebarVisible']
    app.screenshot(output/'startup-after-zen.png')
    passed('abertura recolhida, inclusive com preferência antiga aberta; abrir projetos, digitar e sair do Zen mantém lateral aberta')
    restart()
    assert app.js('return document.querySelector(".app").classList.contains("sidebar-hidden")')
    assert app.editor('return editor.getText()')==''
    passed('nova abertura recolhe novamente sem recuperar rascunhos')
    p=app.ipc('load_library')['preferences'];p['lastSeenRelease']='2.4.6';app.ipc('save_preferences',preferences=p);restart()
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'novidades 2.4.7')
    wait(lambda:app.js('const i=document.querySelector(".news-media img");return i&&i.complete&&i.naturalWidth>0&&i.src.includes("startup-2.4.7.png")'),'imagem atual da abertura')
    time.sleep(.6);app.screenshot(output/'startup-news.png')
    app.click('.whats-new .modal-header button')
    assert app.js('return document.querySelector(".app").classList.contains("sidebar-hidden")')
    passed('apresentação 2.4.7 contém a mudança e sua captura atual')
