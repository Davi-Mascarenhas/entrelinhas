"""Valida o aviso de detecção, os controles de aparência e as novidades da estável."""
import json
import time


def exercise(app, output, wait, passed):
    linux = app.ipc('language_bootstrap')['platform'] == 'linux'
    assert app.ipc('plugin:app|version') == '2.4.12'
    # Simula um usuário que atualiza da prévia em um perfil descartável.
    preferences = app.ipc('load_library')['preferences']
    preferences.update(lastSeenRelease='2.4.12-rc.1', companionOffered=False, theme='carmine')
    app.ipc('save_preferences', preferences=preferences)
    app.click('[aria-label="Fechar aplicativo"]')
    time.sleep(.2)
    app.stop()
    app.start()

    def news():
        wait(lambda: app.js('return !!document.querySelector(".whats-new")'), 'novidades da estável')
        assert not app.js('return !!document.querySelector(".news-preview,.companion-dialog")')
        wait(lambda: app.js('const img=document.querySelector(".news-media img"); return img?.complete && img.naturalWidth > 0'), 'captura da estável carregada')
        count = 2 if linux else 1
        assert app.js('return document.querySelector(".news-dots").children.length') == count
        assert app.js('return document.querySelector(".news-media img").getAttribute("src").includes("stable-2.4.12-")')

    news()
    app.screenshot(output/'companion-news-1.png')
    if linux:
        app.click('[data-news-next]')
        wait(lambda: app.js('const img=document.querySelector(".news-media img"); return img?.getAttribute("src").endsWith("2.4.12-sidebar.png") && img.complete && img.naturalWidth > 0'), 'captura da barra lateral')
        app.screenshot(output/'companion-news-2.png')
    app.click('[data-news-next]')
    if linux:
        wait(lambda: app.js('return !!document.querySelector(".companion-dialog")'), 'detecção após novidades')
        app.paint()
        assert app.js('const box=document.querySelector(".companion-dialog").getBoundingClientRect(); const buttons=[...document.querySelectorAll(".offer-actions button")].map(b=>b.getBoundingClientRect()); return buttons.length===3 && buttons.every((r,i)=>r.left>=box.left+12 && r.right<=box.right-12 && r.bottom<box.bottom && (!i || r.top>=buttons[i-1].bottom))')
        app.screenshot(output/'companion-offer.png')
        app.click('.offer-actions button:last-child')
        wait(lambda: app.ipc('load_library')['preferences'].get('companionOffered'), 'guardar escolha')
        passed('aviso de detecção com três ações visíveis e separadas após atualizar')
    app.key(',', ctrl=True)
    app.click('[data-section=about]')
    if linux:
        app.js('document.querySelector(".companion-app button").scrollIntoView({block:"center"})')
        app.paint()
        app.click('.companion-app button')
        config = app.config_home/'a-margem/config.json'
        config.parent.mkdir(parents=True, exist_ok=True)
        config.write_text(json.dumps({'theme':'sepia','default_font':'mono','default_font_size':15}))
        app.click('.companion-import button')
        wait(lambda: app.js('return document.documentElement.dataset.theme') == 'sepia', 'importar aparência')
        assert not app.ipc('companion_status')['syncEnabled']
        switch = '.companion-controls input.switch'
        app.click(switch)
        wait(lambda: app.js('return document.querySelector(".companion-controls input").checked'), 'chave ligada')
        assert app.ipc('companion_status')['syncEnabled']
        app.paint()
        app.screenshot(output/'companion-settings.png')
        app.click(switch)
        wait(lambda: not app.ipc('companion_status')['syncEnabled'], 'desligar sincronização')
        assert app.js('return document.documentElement.dataset.theme') == 'sepia'
        passed('importação independente e chave de sincronização em Configurações → À Margem')
        app.click('[data-section=about]')
    else:
        assert not app.js('return !!document.querySelector("[data-section=companion], .companion-send")')
    app.js('document.querySelector("[data-news-reopen]").scrollIntoView({block:"center"})')
    app.click('[data-news-reopen]')
    news()
    app.click('.whats-new .modal-header button')
    passed('apresentação estável da plataforma abre após atualizar da RC e reabre em Sobre')
    if linux:
        app.editor('editor.commands.setContent("<h1>Caderno de viagem</h1><p>A primeira frase veio no caminho de volta.</p>");return true')
        app.click('[aria-label="Mostrar navegação"]')
        time.sleep(.3)
        app.paint()
        app.screenshot(output/'companion-sidebar.png')
