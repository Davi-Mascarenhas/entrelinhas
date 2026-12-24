"""Novidades cumulativas: atualização, persistência, demonstrações e consulta manual."""
import json
import time


def exercise(app, output, wait, passed):
    version = app.ipc('plugin:app|version')
    if version in ('2.4.12-rc.1', '2.4.12'):
        from companion_checks import exercise as check_companion
        return check_companion(app, output, wait, passed)
    if version in ('2.4.11-rc.1', '2.4.11'):
        from identity_checks import exercise as check_identity
        return check_identity(app, output, wait, passed)
    rect = app.call('/window/rect')
    wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == version, 'primeira instalação registra a versão após as boas-vindas')
    assert not app.js('return !!document.querySelector(".whats-new")')
    passed('primeira instalação termina a apresentação sem um segundo pop-up de novidades')

    def restart(since, theme=None):
        preferences = app.ipc('load_library')['preferences']
        preferences['lastSeenRelease'] = since
        if theme: preferences['theme'] = theme
        app.ipc('save_preferences', preferences=preferences)
        app.click('.window-controls button:last-child')
        time.sleep(.2)
        app.stop(); app.start()
        wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == since, 'ler marco da instalação anterior')
        if since != version and since != '2.4.9':
            wait(lambda: app.js('return !!document.querySelector(".whats-new")'), 'novidades após atualização')

    def next_page():
        app.click('[data-news-next]'); app.paint()

    def dismiss():
        app.click('.whats-new .modal-header button')
        wait(lambda: not app.js('return !!document.querySelector(".whats-new")'), 'fechar novidades')
        wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == version, 'persistir novidades vistas')

    restart('2.4.3')
    releases = []
    for index, action in enumerate(['window','table','zen','about']):
        assert app.js('return !!document.querySelector(arguments[0])',f'[data-news-action={action}]')
        title = app.js('return document.querySelector(".whats-new .modal-header h2").textContent')
        releases.append(title)
        assert ('2.4.4' if index < 3 else version) in title, title
        assert app.js('return !!document.querySelector(".news-preview")') == ('-' in version)
        if action != 'about':
            wait(lambda: app.js('const i=document.querySelector(".news-media img");return i.complete&&i.naturalWidth>0'), 'imagem local das novidades')
        app.screenshot(output/f'news-page-{index+1}.png')
        if index < 3: next_page()
    app.click('[data-news-action=about]')
    wait(lambda: app.js('return !!document.querySelector(".about [data-news-reopen]")'), 'ação abre Sobre e Atualizações')
    wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == version, 'ação registra a versão vista')
    passed('salto da 2.4.3 acumula quatro páginas em ordem: 2.4.4 antes da versão atual, com imagens locais e aviso somente em prévias')

    # A reabertura não consulta o GitHub nem interfere no consentimento da busca.
    app.js('window.newsUpdateCalls=0;const previous=window.__TAURI_INTERNALS__.invoke;window.__TAURI_INTERNALS__.invoke=(command,...args)=>{if(command==="check_update")window.newsUpdateCalls++;return previous(command,...args)}')
    app.click('[data-news-reopen]')
    assert app.js('return document.querySelector(".news-eyebrow").textContent') == 'Etapa 1 de 1'
    assert version in app.js('return document.querySelector(".whats-new .modal-header h2").textContent')
    app.screenshot(output/'news-reopened.png')
    app.real_key('Escape')
    wait(lambda: not app.js('return !!document.querySelector(".whats-new")'), 'Esc fecha só as novidades')
    app.key(',', ctrl=True)
    wait(lambda: app.js('return !!document.querySelector(".settings-layout")'), 'configurações')
    app.click('[data-section=about]')
    app.click('.update-actions button:not([data-news-reopen])')
    wait(lambda: app.js('return document.querySelectorAll("[role=dialog]").length') == 2, 'busca continua pedindo autorização')
    app.click('.modal-actions button:first-child')
    assert app.js('return window.newsUpdateCalls') == 0
    app.click('.modal-header [aria-label="Fechar painel"]')
    passed('Sobre reabre só a versão atual; Esc fecha, não há consulta automática e procurar atualização mantém a autorização')

    restart(version)
    assert not app.js('return !!document.querySelector(".whats-new")')
    restart('2.4.4')
    assert app.js('return document.querySelector(".news-eyebrow").textContent') == 'Etapa 1 de 1'
    dismiss()
    restart('2.4.9')
    assert not app.js('return !!document.querySelector(".whats-new")')
    passed('novidades não repetem após reabrir; atualizar da 2.4.4 mostra só a atual e downgrade não mostra versões antigas')

    restart('', theme='dark')
    app.call('/window/rect', {'width':720,'height':480})
    app.stable_element('.news-actions')
    assert app.js('const r=document.querySelector(".news-actions").getBoundingClientRect();const h=document.querySelector(".whats-new .modal-header").getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0&&h.top>=0')
    app.screenshot(output/'news-small-dark.png')
    app.click('.news-actions > button')
    wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == version, 'ignorar toda a apresentação')
    app.call('/window/rect',rect)
    passed('migração sem histórico inclui as novidades disponíveis; ignorar funciona e ações cabem na janela mínima em tema escuro')

    restart('2.4.3', theme='light')
    old_shape = app.js('return document.documentElement.dataset.windowShape')
    app.click('[data-news-action=window]')
    wait(lambda: app.js('return document.documentElement.dataset.windowShape') != old_shape, 'ação testa a janela')
    app.click('[aria-label="Maximizar ou restaurar"]')
    wait(lambda: app.js('return document.documentElement.dataset.windowShape') == old_shape, 'restaurar janela de teste')
    wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == version, 'ação da janela registra leitura')
    passed('ação da página da janela fecha a apresentação e alterna a maximização')

    for action, steps in [('table',1),('zen',2)]:
        restart('2.4.3')
        for _ in range(steps): next_page()
        app.editor('editor.commands.setContent("<p>Rascunho anterior preservado.</p>");return true')
        before = app.js('return document.querySelectorAll(".tiptap").length')
        app.click(f'[data-news-action={action}]')
        wait(lambda: app.js('return document.querySelectorAll(".tiptap").length') == before+1, 'novo rascunho de demonstração')
        assert app.js('return [...document.querySelectorAll(".tiptap")].some(e=>e.editor.getText()==="Rascunho anterior preservado.")')
        if action == 'table':
            wait(lambda: app.js('return !!document.querySelector(".editor-scroll:not(.inactive) table")'), 'tabela de exemplo')
            assert app.editor('return editor.getJSON().content[0].content.length') == 3
        else:
            wait(lambda: app.js('return document.querySelector(".app").classList.contains("immersive")'), 'demonstração Zen')
            assert not app.js('return !!document.querySelector(".formatting")')
            wait(lambda: app.js('return getComputedStyle(document.querySelector(".titlebar")).visibility') == 'hidden', 'animação da demonstração')
        app.screenshot(output/f'news-demo-{action}.png')
        app.reveal()
        wait(lambda: app.ipc('load_library')['preferences'].get('lastSeenRelease') == version, 'ação registra leitura')
    passed('testar tabela e Zen cria rascunhos separados, preserva o texto anterior e a preferência da barra')
    (output/'news-results.json').write_text(json.dumps({'version':version,'releases':releases,'passed':7},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
