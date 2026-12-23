"""Verificações focadas da identidade e apresentação da 2.4.11-rc.1."""
import time


def exercise(app, output, wait, passed):
    version = app.ipc('plugin:app|version')
    platform = app.ipc('language_bootstrap')['platform']
    linux = platform == 'linux'
    pages = 2 if linux else 1
    assert version == '2.4.11-rc.1'
    assert app.ipc('load_library')['preferences']['lastSeenRelease'] == version
    assert not app.js('return !!document.querySelector(".whats-new, .companion-app")')
    passed('primeira abertura sem publicidade ou segundo pop-up')

    def about():
        app.key(',', ctrl=True)
        wait(lambda: app.js('return !!document.querySelector(".settings-layout")'), 'abrir configurações')
        app.click('[data-section=about]')
        verify_about()

    def verify_about():
        wait(lambda: app.js('const i=document.querySelector(".about .app-icon");return i&&i.complete&&i.naturalWidth>0'), 'novo ícone local')
        assert app.js('return !!document.querySelector(".companion-app")') == linux
        if linux:
            assert app.js('return document.querySelector(".companion-app").innerText.includes("À Margem")')
            app.js('document.querySelector(".companion-app").scrollIntoView({block:"nearest"})')
            app.paint()
            assert app.js('const r=document.querySelector(".companion-app").getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0')
        assert app.js('return !!document.querySelector(".about [data-news-reopen]")')

    about()
    app.screenshot(output/'identity-about.png')
    if linux:
        # Intercepta somente o comando de abrir link; não usa o navegador nem a rede.
        app.js('window.identityLinks=[];window.identityInvoke=window.__TAURI_INTERNALS__.invoke;window.__TAURI_INTERNALS__.invoke=(cmd,args,...rest)=>cmd==="open_link"?(window.identityLinks.push(args.href),Promise.resolve()):window.identityInvoke(cmd,args,...rest)')
        assert app.js('return window.identityLinks.length') == 0
        app.click('.companion-app button')
        wait(lambda: app.js('return window.identityLinks.length') == 1, 'abrir link após o clique')
        assert app.js('return window.identityLinks') == ['https://github.com/Davi-Mascarenhas/a-margem']
        app.js('window.__TAURI_INTERNALS__.invoke=window.identityInvoke')
    app.click('.modal-header button')
    passed('Sobre usa o novo ícone, recomendação só no Linux e link explícito')

    def restart(since):
        preferences = app.ipc('load_library')['preferences']
        preferences['lastSeenRelease'] = since
        app.ipc('save_preferences', preferences=preferences)
        app.click('.window-controls button:last-child')
        time.sleep(.2)
        app.stop()
        app.start()
        wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == since, 'marco de leitura')

    restart('2.4.10')
    wait(lambda: app.js('return !!document.querySelector(".whats-new")'), 'novidades após atualização')
    for index in range(pages):
        assert app.js('return document.querySelector(".news-eyebrow").textContent') == f'Etapa {index+1} de {pages}'
        assert app.js('return !!document.querySelector(".news-preview")')
        wait(lambda: app.js('const i=document.querySelector(".news-media img");return i&&i.complete&&i.naturalWidth>0'), 'imagem da prévia')
        app.screenshot(output/f'identity-news-{index+1}.png')
        app.click('[data-news-action=about]')
        verify_about()
        assert app.ipc('load_library')['preferences']['lastSeenRelease'] == '2.4.10'
        app.click('[aria-label="Voltar às novidades"]')
        wait(lambda: app.js('return !!document.querySelector(".whats-new")'), 'retomar mesma página')
        assert app.js('return document.querySelector(".news-eyebrow").textContent') == f'Etapa {index+1} de {pages}'
        if index < pages - 1:
            app.click('[data-news-next]')
    app.click('[data-news-next]')
    wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == version, 'registrar leitura')
    passed('atualização exibe a prévia exata e retorno preserva a página em cada plataforma')

    about()
    app.click('[data-news-reopen]')
    wait(lambda: app.js('return !!document.querySelector(".whats-new")'), 'reabrir apresentação')
    assert app.js('return document.querySelector(".news-eyebrow").textContent') == f'Etapa 1 de {pages}'
    app.screenshot(output/'identity-reopened.png')
    app.real_key('Escape')
    wait(lambda: not app.js('return !!document.querySelector(".whats-new")'), 'fechar reabertura')
    restart(version)
    assert not app.js('return !!document.querySelector(".whats-new")')
    passed('reabertura em Sobre e histórico de leitura preservados')
