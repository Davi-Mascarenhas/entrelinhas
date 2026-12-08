"""Apresentação estável: upgrade, retorno, imagens, janela mínima e persistência."""
import time


def exercise(app, output, wait, passed):
    version=app.ipc('plugin:app|version')
    if version=='2.4.10':
        from context_checks import exercise as check_context
        return check_context(app,output,wait,passed)
    if version=='2.4.9':
        from toolbar_center_checks import exercise as check_toolbar
        return check_toolbar(app,output,wait,passed)
    if version=='2.4.8':
        from writing_checks import exercise as check_writing
        return check_writing(app,output,wait,passed)
    if version=='2.4.7':
        from startup_checks import exercise as check_startup
        return check_startup(app,output,wait,passed)
    assert version=='2.4.6'
    assert not app.js('return !!document.querySelector(".whats-new")')
    preferences=app.ipc('load_library')['preferences'];preferences.update(theme='pride',autoImmersive=False,cursor='hidden',lastSeenRelease=version)
    app.ipc('save_preferences',preferences=preferences)
    def restart(since=None):
        if since:
            p=app.ipc('load_library')['preferences'];p['lastSeenRelease']=since;app.ipc('save_preferences',preferences=p)
        try:app.click('.window-controls button:last-child')
        except RuntimeError as e:
            if 'Session terminated without a reply' not in str(e):raise
        time.sleep(.2);app.stop();app.start()
    restart();app.call('/window/rect',{'width':1180,'height':780})
    app.editor('editor.commands.setContent(arguments[0]);return true','<h1>Um espaço para suas palavras</h1><p>Uma ideia encontra lugar. Outra espera a próxima linha.</p><blockquote><p>Escrever também é escolher o próprio ritmo.</p></blockquote>')
    app.key(',',ctrl=True);app.click('[data-section=appearance]');app.hover('.modal-header h2');time.sleep(.2)
    app.screenshot(output/'stable-themes.png')
    app.click('[aria-label="Maré"]');app.click('.modal-header button')
    app.editor('editor.commands.clearContent();editor.commands.focus();return true')
    wait(lambda:app.js('return !!document.querySelector(".writing-placeholder")'),'mensagem no editor vazio')
    time.sleep(.25);app.screenshot(output/'stable-writing.png')
    app.key(',',ctrl=True);app.click('[aria-label="Pride"]');app.click('.modal-header button')
    passed('primeira instalação não abre segundo tour; temas e mensagem vazia capturados no pacote estável')

    restart('2.4.5')
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'novidades desde 2.4.5')
    def photo(name):
        wait(lambda:app.js('const i=document.querySelector(".news-media img");return i&&i.complete&&i.naturalWidth>0&&i.src.includes("stable-2.4.6-")'),'imagem própria da estável')
        time.sleep(.6);app.screenshot(output/name)
    for index in range(3):
        assert app.js('return document.querySelector(".news-eyebrow").textContent')==f'Etapa {index+1} de 3'
        assert app.js('return document.querySelector(".whats-new .modal-header h2").textContent')=='Novidades da versão 2.4.6'
        assert not app.js('return !!document.querySelector(".news-preview")')
        assert app.js('return !/prévia|beta|\\bRC\\b/.test(document.querySelector(".news-copy").textContent)')
        photo(f'stable-news-{index+1}.png')
        if index<2:
            app.click('[data-news-action=themes]')
            assert app.js('return !!document.querySelector(`[aria-label="Voltar às novidades"]`)')
            app.hover('.modal-header h2');time.sleep(.2);app.screenshot(output/'stable-return.png')
            assert app.ipc('load_library')['preferences']['lastSeenRelease']=='2.4.5'
            if index==0:app.click('[aria-label="Voltar às novidades"]')
            else:app.real_key('Escape')
            wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'retorno à apresentação estável')
            assert app.js('return document.querySelector(".news-eyebrow").textContent')==f'Etapa {index+1} de 3'
            app.click('[data-news-next]')
    app.click('.whats-new .modal-header button')
    wait(lambda:app.ipc('load_library')['preferences'].get('lastSeenRelease')==version,'marcar versão estável vista')
    passed('2.4.5→2.4.6 mostra três páginas estáveis com imagens próprias, sem aviso RC; retorno preserva a página')

    restart('2.4.6-rc.3')
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'promoção RC3→estável')
    assert app.js('return document.querySelector(".news-eyebrow").textContent')=='Etapa 1 de 3'
    assert not app.js('return !!document.querySelector(".news-preview")')
    photo('stable-upgrade-rc3.png');app.click('.whats-new .modal-header button')
    passed('RC3→estável apresenta a síntese própria de três páginas, sem copiar o histórico das RCs')

    app.key(',',ctrl=True);app.click('[data-section=about]');app.click('[data-news-reopen]')
    assert app.js('return document.querySelector(".news-eyebrow").textContent')=='Etapa 1 de 3'
    photo('stable-news-reopened.png')
    app.call('/window/rect',{'width':720,'height':480})
    app.stable_element('.news-actions')
    assert app.js('const r=document.querySelector(".news-actions").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight')
    app.screenshot(output/'stable-news-small.png')
    app.click('.whats-new .modal-header button');app.call('/window/rect',{'width':1180,'height':780})
    restart()
    assert not app.js('return !!document.querySelector(".whats-new")')
    assert app.editor('return editor.getText()')==''
    passed('Sobre reabre a estável; ações cabem em 720×480 e a apresentação não se repete após reabrir o aplicativo')
