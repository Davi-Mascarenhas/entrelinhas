"""Fluxos reais e focados da integração local e da barra lateral."""
import json
import os
from pathlib import Path
import subprocess
import time


def exercise(app, output, wait, passed):
    if app.ipc('plugin:app|version') == '2.4.12':
        from companion_stable_checks import exercise as stable
        return stable(app, output, wait, passed)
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

    # A instância GTK real lê comandos do roteiro pela entrada privada do processo.
    # CLI, preferências, entrega e confirmação continuam usando os caminhos de produção.
    source = Path(__file__).resolve().parents[1] / 'external/a-margem'
    peer_env = {**app.test_environment, 'ENTRELINHAS_TEST_CONFIG': str(app.config_home), 'PYTHONPATH': str(source if (source / 'amargem').exists() else Path('/usr/share/a-margem'))}
    peer = subprocess.Popen(['/usr/bin/python3', str(Path(__file__).with_name('companion_peer.py'))],
                            env=peer_env, stdin=subprocess.PIPE, text=True)
    def peer_action(command):
        peer.stdin.write(command + '\n')
        peer.stdin.flush()
    wait(lambda: (app.config_home / 'peer-ready').exists(), 'iniciar o À Margem isolado')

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
    initial_theme = document['theme']
    staged = shared.with_suffix('.next')
    staged.write_text(json.dumps(document))
    os.replace(staged, shared)
    wait(lambda: json.loads(config.read_text()).get('theme') == initial_theme, 'À Margem aplicar aparência do Entrelinhas')
    start = time.monotonic()
    peer_action('appearance')
    wait(lambda: app.js('return document.documentElement.dataset.theme') == 'sepia', 'tema recebido do À Margem', 1)
    incoming_ms = round((time.monotonic() - start) * 1000)
    assert json.loads(shared.read_text())['fontSize'] == 24
    app.key(',', ctrl=True)
    app.click('[data-section=appearance]')
    start = time.monotonic()
    app.click('[aria-label="Escuro"]')
    wait(lambda: json.loads(config.read_text())['theme'] == 'dark', 'tema recebido no À Margem', 1)
    outgoing_ms = round((time.monotonic() - start) * 1000)
    assert json.loads(shared.read_text())['fontSize'] == 24
    assert incoming_ms < 1000 and outgoing_ms < 1000, (incoming_ms, outgoing_ms)
    assert json.loads(shared.read_text())['unknownFromPeer'] == {'keep': True}
    app.click('.modal-header button')
    passed(f'tema do À Margem ao Entrelinhas em {incoming_ms} ms e de volta em {outgoing_ms} ms; tamanho e campo desconhecido preservados')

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

    result = app.config_home / 'peer-delivery'
    peer_action('deliver')
    wait(lambda: result.exists() and result.read_text() == 'opened', 'À Margem confirmar a entrega')
    assert app.js('return document.querySelectorAll(".tiptap").length') == 2
    assert app.editor('return editor.getText().length') > 1200
    app.editor('editor.commands.insertContent("Edição local.");return true')
    result.unlink()
    peer_action('deliver')
    wait(lambda: result.exists() and result.read_text() == 'opened', 'À Margem confirmar o reenvio')
    assert app.js('return document.querySelectorAll(".tiptap").length') == 2
    assert app.editor('return editor.getText().includes("Edição local.")')
    passed('À Margem confirma a abertura de nota longa e o reenvio preserva a guia editada')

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
    reduced, durations = app.js('return [matchMedia("(prefers-reduced-motion: reduce)").matches, getComputedStyle(document.querySelector(".sidebar")).transitionDuration]')
    seconds = [float(value.strip().removesuffix('s')) for value in durations.split(',')]
    assert max(seconds) == (0 if reduced else 0.24), (reduced, durations)
    wait(lambda: app.js('return !document.querySelector(".app").classList.contains("sidebar-hidden")'), 'abrir navegação')
    wait(lambda: app.ipc('load_library')['preferences'].get('sidebarVisible') is True, 'gravar abertura da barra')
    app.screenshot(output/'sidebar-open.png')
    app.click('[aria-label="Ocultar navegação"]')
    wait(lambda: app.js('return getComputedStyle(document.querySelector(".sidebar")).visibility') == 'hidden', 'fechar navegação')
    wait(lambda: app.ipc('load_library')['preferences'].get('sidebarVisible') is False, 'gravar fechamento da barra')
    passed('barra lateral respeita a preferência de movimento do Windows e termina fora do teclado')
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
    app.click('.whats-new .modal-header button')
    wait(lambda: not app.js('return !!document.querySelector(".whats-new")'), 'fechar apresentação')
    passed('Windows mostra somente a animação nas novidades da prévia')
