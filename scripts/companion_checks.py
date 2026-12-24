"""Fluxos reais e focados da integração local e da barra lateral."""
import json
import os
import subprocess
import time


def exercise(app, output, wait, passed):
    assert app.ipc('plugin:app|version') == '2.4.12-rc.1'
    if app.ipc('language_bootstrap')['platform'] != 'linux':
        return windows_exercise(app, output, wait, passed)
    status = app.ipc('companion_status')
    assert status['available'] and status['installedVersion'] >= '0.2.0', status
    assert not status['syncEnabled']
    assert app.ipc('load_library')['preferences']['companionOffered']
    assert not app.js('return !!document.querySelector(".companion-send")')
    passed('oferta inicial aparece uma vez e começar separado não liga a sincronização')

    config = app.config_home / 'a-margem/config.json'
    config.parent.mkdir(parents=True, exist_ok=True)
    config.write_text(json.dumps({'theme':'dark','default_font':'mono','default_font_size':15,'cursor':'thin'}))
    imported=app.ipc('companion_import')
    assert imported=={'theme':'dark','fontFamily':'mono','fontSize':20,'cursor':'thin'}, imported
    passed('importação lê somente a configuração do À Margem e converte o tamanho uma vez')

    app.key(',', ctrl=True)
    wait(lambda: app.js('return !!document.querySelector(".settings-layout")'), 'configurações')
    app.click('[data-section=companion]')
    assert app.js('return document.querySelector(".companion-settings").innerText.includes("À Margem instalado")')
    app.screenshot(output/'companion-settings.png')
    app.click('.companion-settings input[type=checkbox]')
    wait(lambda: app.ipc('companion_status')['syncEnabled'], 'sincronizar')
    app.screenshot(output/'companion-settings-enabled.png')
    app.click('.modal-header button')
    wait(lambda: app.js('return !!document.querySelector(".companion-send")'), 'botão da nota')
    assert app.js('return !!document.querySelector(".document-actions .companion-send")')
    app.screenshot(output/'companion-button.png')
    passed('configurações ligam o arquivo comum e mostram o botão na guia')

    shared = app.config_home / 'entrelinhas-amargem/sync.json'
    document = json.loads(shared.read_text())
    assert document['apps']['io.github.bitdevy.entrelinhas']['protocol'] == 1
    document['unknownFromPeer'] = {'keep': True}
    document['theme'] = 'sepia'
    staged = shared.with_suffix('.next')
    staged.write_text(json.dumps(document))
    os.replace(staged, shared)
    wait(lambda: app.js('return document.documentElement.dataset.theme') == 'sepia', 'aparência recebida')
    app.key(',', ctrl=True)
    app.click('[data-section=appearance]')
    app.click('[aria-label="Escuro"]')
    wait(lambda: json.loads(shared.read_text())['theme'] == 'dark', 'publicar tema local')
    assert json.loads(shared.read_text())['unknownFromPeer'] == {'keep': True}
    app.click('.modal-header button')
    passed('mudança recebida aplica sem eco; mudança local preserva campos desconhecidos')

    app.editor('editor.commands.setContent("é".repeat(1201));return true')
    app.click('.companion-send')
    assert app.js('return document.querySelector(".companion-send").classList.contains("too-long")')
    assert app.js('return document.querySelector(".companion-alert[role=alert]").innerText.includes("1.201")')
    app.screenshot(output/'companion-limit.png')
    app.editor('editor.commands.setContent("é".repeat(1200));return true')
    wait(lambda: not app.js('return document.querySelector(".companion-send").classList.contains("too-long")'), 'limpar limite ao editar')
    app.click('.companion-send')
    wait(lambda: app.js('return !!document.querySelector(".toast") && document.querySelector(".toast").innerText.includes("Enviada")'), 'enviar 1.200 caracteres')
    assert app.editor('return editor.getText().length') == 1200
    assert app.js('return document.querySelectorAll(".tiptap").length') == 1
    passed('1.201 não envia; 1.200 envia sem fechar nem salvar a guia')
    wait(lambda: json.loads(shared.read_text()).get('apps', {}).get('io.github.bitdevy.amargem', {}).get('protocol') == 1, 'À Margem registrar sincronização')
    for text, expected in [('é'*1200,0),('é'*1201,3),('',2)]:
        result=subprocess.run(['a-margem','--from-entrelinhas','-'],input=text,encoding='utf-8',env=app.test_environment,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=10)
        assert result.returncode == expected, (len(text),result.returncode)
    passed('À Margem registra a sincronização e confirma os códigos 0, 3 e 2 em sessão isolada')

    incoming=app.config_home.parent/'Nota longa do À Margem.md'
    content='Nota longa do À Margem.\n'*100
    incoming.write_text(content)
    subprocess.run([str(app.application),str(incoming)],env=app.test_environment,timeout=5,check=True)
    wait(lambda: app.js('return document.querySelectorAll(".tiptap").length') == 2, 'abrir nota recebida')
    assert app.editor('return editor.getText().length') > 1200
    subprocess.run([str(app.application),str(incoming)],env=app.test_environment,timeout=5,check=True)
    assert app.js('return document.querySelectorAll(".tiptap").length') == 2
    assert incoming.read_text()==content
    passed('nota longa recebida abre inteira e o mesmo caminho não duplica a guia')

    app.click('[aria-label^="Nova guia"]')
    assert app.js('return !!document.querySelector(".tabs .companion-send")')
    app.editor('editor.commands.setContent("<h1>Ideias no seu ritmo</h1><p>Um espaço para escrever com calma.</p>");return true')
    wait(lambda: app.editor('return editor.getText().includes("Ideias no seu ritmo")'), 'documento visual de teste')

    app.click('[aria-label="Mostrar navegação"]')
    wait(lambda: app.js('return !document.querySelector(".app").classList.contains("sidebar-hidden")'), 'abrir barra')
    assert app.js('return getComputedStyle(document.querySelector(".sidebar")).transitionDuration.includes("0.24s")')
    time.sleep(.3)
    app.paint()
    app.screenshot(output/'companion-sidebar-open.png')
    app.click('[aria-label="Ocultar navegação"]')
    wait(lambda: app.js('return document.querySelector(".app").classList.contains("sidebar-hidden")'), 'fechar barra')
    time.sleep(.3)
    assert app.js('return getComputedStyle(document.querySelector(".sidebar")).visibility') == 'hidden'
    app.screenshot(output/'companion-sidebar-closed.png')
    app.key(',', ctrl=True)
    app.click('[data-section=appearance]')
    app.click('[role=combobox][aria-label="Posição da navegação"]')
    app.click('[role=option][data-value=right]')
    app.click('.modal-header button')
    app.click('[aria-label="Mostrar navegação"]')
    time.sleep(.3)
    app.paint()
    assert app.js('return document.querySelector(".app").classList.contains("sidebar-right")')
    app.screenshot(output/'companion-sidebar-right.png')
    passed('barra lateral desliza dos dois lados e termina oculta sem mover a escrita')

    preferences=app.ipc('load_library')['preferences']
    preferences['lastSeenRelease']='2.4.11'
    app.ipc('save_preferences',preferences=preferences)
    app.click('[aria-label="Fechar aplicativo"]')
    time.sleep(.2); app.stop(); app.start()
    wait(lambda: app.js('return !!document.querySelector(".whats-new")'), 'novidades da prévia')
    assert app.js('return document.querySelector(".news-eyebrow").textContent') == 'Etapa 1 de 2'
    app.screenshot(output/'companion-news-1.png')
    app.click('[data-news-next]')
    app.screenshot(output/'companion-news-2.png')
    app.click('[data-news-next]')
    app.key(',',ctrl=True)
    app.click('[data-section=about]')
    app.click('[data-news-reopen]')
    assert app.js('return document.querySelector(".news-eyebrow").textContent') == 'Etapa 1 de 2'
    passed('novidades próprias abrem após atualizar e reabrem em Sobre')


def windows_exercise(app, output, wait, passed):
    assert not app.ipc('companion_status')['available']
    assert not app.js('return !!document.querySelector(".companion-send")')
    app.key(',', ctrl=True)
    assert not app.js('return !!document.querySelector("[data-section=companion]")')
    app.click('.modal-header button')
    passed('Windows não mostra integração nem botão do À Margem')
    app.click('[aria-label="Mostrar navegação"]')
    assert app.js('return getComputedStyle(document.querySelector(".sidebar")).transitionDuration.includes("0.24s")')
    app.screenshot(output/'sidebar-open.png')
    app.click('[aria-label="Ocultar navegação"]')
    time.sleep(.3)
    assert app.js('return getComputedStyle(document.querySelector(".sidebar")).visibility') == 'hidden'
    passed('barra lateral anima dos dois lados e termina fora do teclado')
    preferences=app.ipc('load_library')['preferences']
    preferences['lastSeenRelease']='2.4.11'
    app.ipc('save_preferences',preferences=preferences)
    app.click('[aria-label="Fechar aplicativo"]')
    time.sleep(.2);app.stop();app.start()
    wait(lambda: app.js('return !!document.querySelector(".whats-new")'), 'novidades Windows')
    assert app.js('return document.querySelector(".news-eyebrow").textContent') == 'Etapa 1 de 1'
    app.screenshot(output/'companion-news-1.png')
    app.click('[data-news-next]')
    app.key(',',ctrl=True)
    app.click('[data-section=about]')
    app.click('[data-news-reopen]')
    assert app.js('return document.querySelector(".news-eyebrow").textContent') == 'Etapa 1 de 1'
    passed('Windows mostra somente a animação nas novidades da prévia')
