"""Regressões da RC3 com teclado real, retorno à página exata e perfis isolados."""
import time


def exercise(app, output, wait, passed):
    version=app.ipc('plugin:app|version')
    preferences=app.ipc('load_library')['preferences']
    preferences.update(theme='pride',autoImmersive=True,lastSeenRelease=version,cursor='thin')
    app.ipc('save_preferences',preferences=preferences)
    def restart(since=None):
        if since:
            prefs=app.ipc('load_library')['preferences'];prefs['lastSeenRelease']=since
            app.ipc('save_preferences',preferences=prefs)
        try: app.click('.window-controls button:last-child')
        except RuntimeError as error:
            if 'Session terminated without a reply' not in str(error):raise
        time.sleep(.2);app.stop();app.start()
    restart()
    app.call('/window/rect',{'width':1180,'height':780})
    def visible_prompt():
        return app.js('const p=document.querySelector(".editor-scroll:not(.inactive) .writing-placeholder");return !!p&&getComputedStyle(p,"::before").content.includes("Comece a escrever")&&getComputedStyle(p).visibility==="visible"')
    wait(visible_prompt,'mensagem inicial dentro do editor')
    for index in range(3):
        app.click('.editor-scroll:not(.inactive) .tiptap')
        app.keys('.editor-scroll:not(.inactive) .tiptap','Escrever de novo')
        wait(lambda:app.editor('return editor.getText()')=='Escrever de novo','digitação real')
        assert not visible_prompt()
        if index == 2: time.sleep(.6)
        app.real_key('a',ctrl=True);app.real_key('Backspace')
        wait(visible_prompt,'mensagem retorna após selecionar e apagar tudo')
        assert app.editor('return editor.getText()')==''
    assert app.editor('return editor.commands.undo()')
    try:
        wait(lambda:app.editor('return editor.getText()')=='Escrever de novo','desfazer remoção', timeout=3)
    except AssertionError:
        raise AssertionError(app.editor('return {text:editor.getText(),focus:document.activeElement?.outerHTML.slice(0,300),undo:editor.can().undo(),redo:editor.can().redo()}'))
    assert not visible_prompt()
    assert app.editor('return editor.commands.redo()')
    wait(visible_prompt,'refazer remoção')
    app.editor('editor.commands.setHeading({level:2});editor.commands.focus();return true')
    app.keys('.editor-scroll:not(.inactive) .tiptap','X');app.real_key('Backspace')
    wait(visible_prompt,'mensagem retorna no título vazio')
    assert app.js('return !!document.querySelector("h2.writing-placeholder")')
    wait(lambda:app.js('return getComputedStyle(document.querySelector(".titlebar")).visibility')=='visible','saída automática do Zen vazio')
    time.sleep(.3)
    app.screenshot(output/'rc3-writing.png')
    assert app.js('return !!document.querySelector(".unsaved-dot")')
    passed('três ciclos reais de digitar/apagar, desfazer/refazer e título H2 restauram a mensagem dentro do editor sem limpar alterações')

    restart('2.4.6-rc.2')
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'novidades da RC3')
    assert app.js('return document.querySelector(".news-eyebrow").textContent')=='Etapa 1 de 2'
    def photo(name):
        wait(lambda:app.js('const i=document.querySelector(".news-media img");return i&&i.complete&&i.naturalWidth>0'),'imagem local atual')
        time.sleep(.6);app.screenshot(output/name)
    photo('rc3-news.png')
    title=app.js('return document.querySelector(".news-copy h3").textContent')
    for route in ['arrow','escape','outside']:
        app.click('[data-news-action=themes]')
        wait(lambda:app.js('return !!document.querySelector(".settings-layout")'),'abrir Aparência a partir das novidades')
        assert app.js('return !!document.querySelector(`[aria-label="Voltar às novidades"]`)')
        assert not app.js('return !!document.querySelector(`[aria-label="Fechar painel"]`)')
        assert app.ipc('load_library')['preferences']['lastSeenRelease']=='2.4.6-rc.2'
        app.hover('.modal-header h2'); time.sleep(.2)
        app.screenshot(output/'rc3-return.png')
        if route=='arrow':app.click('[aria-label="Voltar às novidades"]')
        elif route=='escape':app.real_key('Escape')
        else:
            app.call('/actions',{'actions':[{'type':'pointer','id':'outside','parameters':{'pointerType':'mouse'},'actions':[{'type':'pointerMove','origin':'viewport','x':40,'y':60},{'type':'pointerDown','button':0},{'type':'pointerUp','button':0}]}]})
        wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'retornar às novidades por '+route)
        assert app.js('return document.querySelector(".news-copy h3").textContent')==title
        assert app.js('return document.querySelector(".news-eyebrow").textContent')=='Etapa 1 de 2'
    passed('seta substitui X; seta, Esc e clique fora retornam à mesma página sem marcar novidades como vistas')
    app.click('[data-news-next]');photo('rc3-news-writing.png')
    assert 'Suas palavras' in app.js('return document.querySelector(".news-copy h3").textContent')
    app.click('.whats-new .modal-header button')
    wait(lambda:app.ipc('load_library')['preferences'].get('lastSeenRelease')==version,'registrar leitura somente ao fechar apresentação')

    restart('2.4.6-rc.1')
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'acumular RC2 e RC3')
    app.click('[data-news-next]')
    assert app.js('return document.querySelector(".news-eyebrow").textContent')=='Etapa 2 de 3'
    app.click('[data-news-action=themes]');app.real_key('Escape')
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'retornar à página intermediária')
    assert app.js('return document.querySelector(".news-eyebrow").textContent')=='Etapa 2 de 3'
    app.screenshot(output/'rc3-return-middle.png')
    app.click('.whats-new .modal-header button')
    passed('RC1→RC3 acumula apenas RC2 e RC3 e preserva a posição intermediária ao voltar')

    app.key(',',ctrl=True);app.click('[data-section=about]');app.click('[data-news-reopen]')
    assert app.js('return document.querySelector(".news-eyebrow").textContent')=='Etapa 1 de 2'
    photo('rc3-news-reopened.png')
    app.click('.whats-new .modal-header button')
    restart()
    assert not app.js('return !!document.querySelector(".whats-new")')
    assert app.editor('return editor.getText()')==''
    passed('Sobre reabre somente a RC3 com imagens atuais; leitura persiste e rascunhos continuam sem recuperação automática')
