"""Seis temas em janela nativa, perfis descartáveis e documentos editoriais de teste."""
import json
import time
from pathlib import Path

THEMES = [('light', 'Claro'), ('dark', 'Escuro'), ('sepia', 'Sépia Noturno'),
          ('carmine', 'Carmim'), ('pride', 'Pride'), ('tide', 'Maré')]


def exercise(app, output, wait, passed):
    version = app.ipc('plugin:app|version')
    rect = app.call('/window/rect')
    if app.js('return !!document.querySelector(".welcome-modal")'):
        if app.js('return !!document.querySelector(".welcome-modal .language-options")'):
            app.click('.welcome-actions .primary')
        app.click('.welcome-actions .primary')
        app.call('/window/rect', {'width':720, 'height':480})
        assert app.js('return document.querySelectorAll(".welcome-modal .theme-choice").length') == 6
        for theme, label in THEMES:
            app.click(f'[aria-label="Usar tema {label}"]')
            wait(lambda: app.js('return document.documentElement.dataset.theme') == theme, 'prévia nas boas-vindas')
        app.screenshot(output/'themes-welcome-small.png')
        app.click('.welcome-actions .primary')
        app.click('.welcome-actions button:last-child')
        wait(lambda: app.ipc('load_library')['preferences'].get('onboardingCompleted'), 'concluir boas-vindas')
        app.call('/window/rect', rect)
        passed('seis temas nas boas-vindas, prévia imediata e conclusão na janela mínima sem mudar o padrão')

    # Preferências da biblioteca de teste; reiniciar nunca toca na janela pessoal.
    preferences = app.ipc('load_library')['preferences']
    preferences.update(autoImmersive=False, lastSeenRelease=version, fontSize=19, cursor='hidden')
    app.ipc('save_preferences', preferences=preferences)
    def restart():
        try:
            app.click('.window-controls button:last-child')
        except RuntimeError as error:
            if 'Session terminated without a reply' not in str(error): raise
        time.sleep(.2)
        app.stop(); app.start()
    restart()
    app.call('/window/rect', {'width':1180, 'height':780})
    app.editor('editor.commands.setContent("<p>Teste da dica</p>");return true')
    wait(lambda: not app.js('return !!document.querySelector(".writing-hint")'), 'dica oculta com texto')
    time.sleep(.6)  # Separa digitação e remoção no histórico real do ProseMirror.
    app.editor('editor.commands.clearContent();return true')
    wait(lambda: app.js('return !!document.querySelector(".writing-hint")'), 'dica reaparece ao apagar')
    app.editor('editor.commands.undo();return true')
    wait(lambda: not app.js('return !!document.querySelector(".writing-hint")'), 'desfazer esconde dica')
    app.editor('editor.commands.redo();return true')
    wait(lambda: app.js('return !!document.querySelector(".writing-hint")'), 'refazer restaura dica')
    app.click('[aria-label="Modo Zen"]')
    wait(lambda: app.js('return getComputedStyle(document.querySelector(".titlebar")).visibility') == 'hidden', 'Zen vazio')
    assert app.js('return getComputedStyle(document.querySelector(".writing-hint")).visibility') == 'visible'
    app.screenshot(output/'rc2-empty-hint.png')
    app.real_key('Escape'); app.reveal()
    passed('dica acompanha conteúdo vazio, apagar, desfazer e refazer sem limpar o estado de alterações')

    app.editor('editor.commands.setContent(arguments[0]);return true', '''
        <h1>O tempo das pequenas coisas</h1>
        <p>Há manhãs que pedem apenas uma janela aberta, uma xícara quente e algumas palavras no papel.</p>
        <p>Escrever é reparar no que quase passa despercebido: a luz sobre a mesa, o silêncio entre duas frases, uma ideia que encontra lugar.</p>
        <blockquote><p>Nem toda pausa é um intervalo. Às vezes, é o começo.</p></blockquote>
        <h2>Um pouco de espaço</h2>
        <p>Hoje, a lista pode ser curta. Guardar uma lembrança. Dar nome a uma vontade. Deixar uma linha esperando pela próxima.</p>
        <p>O resto pode chegar devagar.</p>''')
    app.js('document.querySelector(".window-title").focus()')
    app.real_key('Enter')
    app.fill('[aria-label="Título do documento"]', 'Pequenas coisas')
    app.click('[data-inline-rename] button[type=submit]')
    wait(lambda: not app.js('return !!document.querySelector("[data-inline-rename]")'), 'título de demonstração')
    app.editor('editor.commands.focus("start");return true')
    app.js('document.querySelector(".editor-scroll:not(.inactive)").scrollTop=0')
    before = app.editor('return editor.getJSON()')
    app.js('window.themeUpdateCalls=0;const invoke=window.__TAURI_INTERNALS__.invoke;window.__TAURI_INTERNALS__.invoke=(command,...args)=>{if(command==="check_update")window.themeUpdateCalls++;return invoke(command,...args)}')
    for theme, label in THEMES:
        app.key(',', ctrl=True)
        app.click('[data-section=appearance]')
        app.click(f'[aria-label="{label}"]')
        wait(lambda: app.ipc('load_library')['preferences'].get('theme') == theme, 'persistir tema escolhido')
        assert app.js('return document.documentElement.style.colorScheme') == ('light' if theme in ('light','tide') else 'dark')
        assert app.js('return document.querySelectorAll(".theme-choice[aria-pressed=true]").length') == 1
        app.screenshot(output/f'themes-{theme}-settings.png')
        if theme == 'pride':
            assert app.js('const s=getComputedStyle(document.querySelector(".settings-nav button.selected"),"::before");return s.pointerEvents==="none"&&s.backgroundImage.includes("gradient")&&s.clipPath!=="none"')
            app.click('[data-section=editor]')
            assert app.js('return getComputedStyle(document.querySelector("[data-section=appearance]"),"::before").content') in ('none','normal')
            assert app.js('return getComputedStyle(document.querySelector("[data-section=editor]"),"::before").backgroundImage.includes("gradient")')
            app.screenshot(output/'themes-pride-editor-settings.png')
            app.click('[data-section=appearance]')

        app.click('[role=combobox][aria-label="Posição da navegação"]')
        assert app.js('return getComputedStyle(document.querySelector(".select-options")).backgroundColor === getComputedStyle(document.querySelector(".modal")).backgroundColor')
        app.real_key('Escape')
        app.click('.modal-header button')
        app.paint()
        assert app.editor('return editor.getJSON()') == before
        app.screenshot(output/f'themes-{theme}.png')
        app.click('.editor-scroll:not(.inactive) .tiptap h1')
        app.real_key('Escape')
        wait(lambda: app.js('return document.querySelector(".app").classList.contains("immersive")'), 'entrar no Zen')
        wait(lambda: app.js('return getComputedStyle(document.querySelector(".titlebar")).visibility') == 'hidden', 'terminar a transição do Zen')
        app.stable_element('.writing-paper')
        app.paint()
        corner = app.js('const s=getComputedStyle(document.querySelector(".app"),"::after");return {content:s.content,position:s.position,pointer:s.pointerEvents,bg:s.backgroundImage}')
        if theme == 'pride':
            assert app.js('const s=getComputedStyle(document.querySelector(".app"),"::after");return s.right==="0px"&&s.bottom==="0px"')
            assert corner['position'] == 'fixed' and corner['pointer'] == 'none' and 'pride-corner.svg' in corner['bg']
        else:
            assert corner['content'] in ('none','normal')
        app.screenshot(output/f'themes-{theme}-zen.png')
        app.real_key('Escape')
        wait(lambda: not app.js('return document.querySelector(".app").classList.contains("immersive")'), 'sair do Zen')
        passed(f'{label}: aplicação imediata, menus, esquema nativo, documento intacto e modo Zen')
    assert app.js('return window.themeUpdateCalls') == 0
    passed('alternar os seis temas e abrir configurações não consulta atualizações')

    rows = json.loads((Path(__file__).resolve().parents[1]/'src/i18n/messages.json').read_text(encoding='utf-8'))
    translations = {row[0]:row for row in rows}
    app.key(',',ctrl=True)
    app.call('/window/rect', {'width':720,'height':480})
    def section(name):
        app.js('document.querySelector(arguments[0]).scrollIntoView({block:"nearest"})', '[data-section='+name+']')
        app.click('[data-section='+name+']')
    for index, language in enumerate(['pt-BR','en','ja','zh-CN','de','pt-PT','es-419','es-ES','zh-TW']):
        section('language'); app.language(language)
        section('appearance')
        labels = app.js('return [...document.querySelectorAll(".theme-choice")].map(e=>e.getAttribute("aria-label"))')
        assert labels == [translations[label][index] for _,label in THEMES]
        assert app.js('return [...document.querySelectorAll(".theme-choice")].every(e=>e.scrollWidth<=e.clientWidth)')
        app.screenshot(output/f'themes-small-{language}.png')
    passed('seis opções traduzidas nas nove variantes, sem corte horizontal dos cartões na janela mínima')
    section('language'); app.language('pt-BR'); section('appearance')
    app.call('/window/rect', {'width':1180,'height':780})
    for theme, label in THEMES:
        if not app.js('return !!document.querySelector(".settings-layout")'):
            app.key(',',ctrl=True)
        app.click(f'[aria-label="{label}"]')
        wait(lambda: app.ipc('load_library')['preferences'].get('theme') == theme, 'preferência gravada antes de reabrir')
        app.click('.modal-header button')
        restart()
        assert app.js('return document.documentElement.dataset.theme') == theme
        assert not app.js('return !!document.querySelector(".welcome-modal")')
        assert not app.js('return !!document.querySelector(".whats-new")')
        assert app.editor('return editor.getText()') == ''
    passed('seis temas persistem entre aberturas reais sem repetir boas-vindas nem gravar rascunhos')

    preferences=app.ipc('load_library')['preferences'];preferences['lastSeenRelease']='2.4.5'
    app.ipc('save_preferences',preferences=preferences);restart()
    wait(lambda: app.js('return !!document.querySelector("[data-news-action=themes]")'), 'novidades da atualização')
    assert app.js('return !!document.querySelector(".news-preview")')
    wait(lambda: app.js('const image=document.querySelector(".news-media img");return image&&image.complete&&image.naturalWidth>0'), 'captura atual nas novidades')
    time.sleep(.6)  # Aguarda a pintura do bitmap no WebKit após o carregamento.
    app.screenshot(output/'rc2-news.png')
    app.click('[data-news-action=themes]')
    assert app.js('return document.querySelectorAll(".settings-content .theme-choice").length') == 6
    passed('atualizar da 2.4.5 apresenta os temas com aviso de RC e abre diretamente Aparência')
    app.click('.modal-header button')
    app.call('/window/rect',rect)
