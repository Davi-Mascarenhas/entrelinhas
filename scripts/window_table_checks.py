"""Regressões de janela, ações da tabela, barra Zen e recorte do cursor."""
import json
import time


def exercise(app, output, wait, passed):
    original = app.editor('return editor.getJSON()')
    preferences = app.ipc('load_library')['preferences']
    app.reveal()
    toolbar = app.js('return document.querySelector(arguments[0]).getAttribute("aria-pressed")==="true"', '[aria-label="Ferramentas de formatação"]')

    def settings(section):
        app.reveal(); app.key(',', ctrl=True)
        wait(lambda: app.js('return !!document.querySelector(".settings-layout")'), 'configurações')
        app.click(f'[data-section={section}]')

    def toggle(name, value):
        css = f'[data-preference={name}]'
        if app.js('return document.querySelector(arguments[0]).checked', css) != value:
            app.click(css)

    def close():
        app.click('[aria-label="Fechar painel"]'); app.paint()

    settings('behavior'); toggle('autoImmersive', False); close()
    settings('toolbar'); toggle('zenHideFormatting', False); close()
    settings('cursor'); app.click('.cursor-choice:has(.cursor-sample.block)'); close()
    app.editor('editor.commands.setContent("<p>Documento de teste — janela e tabelas.</p>");editor.commands.focus("end");return true')
    wait(lambda: app.js('return document.documentElement.dataset.windowShape==="rounded"'), 'contorno contínuo restaurado')
    app.screenshot(output/'window-rounded.png')
    app.click('[aria-label="Maximizar ou restaurar"]')
    wait(lambda: app.js('return document.documentElement.dataset.windowShape==="square" && getComputedStyle(document.body).clipPath==="none"'), 'quatro cantos sem recorte ao maximizar')
    app.screenshot(output/'window-maximized.png')
    app.click('[aria-label="Maximizar ou restaurar"]')
    wait(lambda: app.js('return document.documentElement.dataset.windowShape==="rounded"'), 'restaurar contorno')
    passed('janela troca os quatro cantos contínuos por cantos retos ao maximizar e restaura o contorno')

    for enabled in [False, True]:
        app.reveal()
        current = app.js('return document.querySelector(arguments[0]).getAttribute("aria-pressed")==="true"', '[aria-label="Ferramentas de formatação"]')
        if current != enabled: app.click('[aria-label="Ferramentas de formatação"]')
        app.click('.editor-scroll:not(.inactive) .tiptap'); app.real_key('Escape')
        wait(lambda: app.js('return document.querySelector(".app").classList.contains("immersive")'), 'Zen')
        wait(lambda: app.js('return getComputedStyle(document.querySelector(".titlebar")).visibility') == 'hidden', 'terminar transição do Zen')
        assert app.js('return !!document.querySelector(".formatting")') == enabled
        app.screenshot(output/('zen-toolbar-on.png' if enabled else 'zen-toolbar-off.png'))
        app.reveal()
        assert app.js('return document.querySelector(arguments[0]).getAttribute("aria-pressed")==="true"', '[aria-label="Ferramentas de formatação"]') == enabled
    passed('Zen preserva a barra ligada ou desligada antes de entrar e ao sair')

    app.editor('editor.commands.setContent("<p>Tabela de teste</p>");editor.commands.focus("end");editor.commands.insertTable({rows:3,cols:3,withHeaderRow:true});return true')
    app.click('.editor-scroll:not(.inactive) th p')
    wait(lambda: app.js('return !!document.querySelector(".table-controls")'), 'controle junto à célula')
    app.click('.table-controls [role=combobox]')
    app.real_key('Escape')
    wait(lambda: not app.js('return !!document.querySelector(".select-options")'), 'Esc fecha o menu da tabela')
    assert not app.js('return document.querySelector(".app").classList.contains("immersive")')
    def action(name):
        app.click('.table-controls [role=combobox]')
        app.screenshot(output/'table-menu.png')
        app.click(f'.select-options [data-value={name}]'); app.paint()
    def dimensions():
        return app.js('const t=document.querySelector(".editor-scroll:not(.inactive) table");return t?[t.rows.length,t.rows[0].cells.length]:null')
    action('addRowAfter'); assert dimensions() == [4,3]
    action('addRowBefore'); assert dimensions() == [5,3]
    action('addColumnAfter'); assert dimensions() == [5,4]
    action('addColumnBefore'); assert dimensions() == [5,5]
    action('deleteRow'); assert dimensions() == [4,5]
    action('deleteColumn'); assert dimensions() == [4,4]
    action('toggleHeaderRow')
    app.screenshot(output/'table-expanded.png')
    time.sleep(.6)  # Separa a remoção das edições anteriores no histórico do ProseMirror.
    action('deleteTable'); assert dimensions() is None
    app.click('[aria-label="Desfazer (Ctrl+Z)"]')
    wait(lambda: dimensions() == [4,4], 'desfazer remoção da tabela')
    passed('menu lateral adiciona e remove linhas/colunas, alterna cabeçalho, remove tabela e permite desfazer')

    # Tabela maior que a página: o cursor fixo não pode atravessar o recorte.
    app.editor('editor.commands.setContent({type:"doc",content:[{type:"table",content:Array.from({length:3},()=>({type:"tableRow",content:Array.from({length:12},(_,i)=>({type:"tableCell",attrs:{colwidth:[180]},content:[{type:"paragraph",content:[{type:"text",text:"Coluna "+i}]}]}))}))}]});editor.commands.focus("start");return true')
    app.click('.editor-scroll:not(.inactive) td:first-child p')
    wait(lambda: app.js('return !!document.querySelector(".block-caret")'), 'cursor inicial na tabela')
    app.js('document.querySelector(".editor-scroll:not(.inactive) .tableWrapper").scrollLeft=900')
    wait(lambda: app.js('return !document.querySelector(".block-caret")'), 'ocultar cursor que saiu à esquerda')
    app.screenshot(output/'table-scrolled-caret-clipped.png')
    app.js('document.querySelector(".editor-scroll:not(.inactive) .tableWrapper").scrollLeft=0')
    wait(lambda: app.js('return !!document.querySelector(".block-caret")'), 'restaurar cursor ao voltar à célula')
    app.screenshot(output/'table-caret-restored.png')
    passed('rolagem horizontal de tabela larga oculta o cursor fora da área e o restaura ao voltar')

    settings('behavior'); toggle('autoImmersive', preferences.get('autoImmersive', True)); close()
    settings('toolbar'); toggle('zenHideFormatting', preferences.get('zenHideFormatting', False)); close()
    if not toolbar: app.click('[aria-label="Ferramentas de formatação"]')
    app.editor('editor.commands.setContent(arguments[0]);return true', original)
    (output/'window-table-results.json').write_text(json.dumps({'passed':4},indent=2)+'\n')
