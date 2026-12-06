"""Centralização e recuos da barra lateral; perfil descartável."""
import time
from pathlib import Path
import json

def exercise(app, output, wait, passed):
    version=app.ipc('plugin:app|version');assert version=='2.4.9'
    def restart(since=None, old_spacing=False):
        time.sleep(.25)
        p=app.ipc('load_library')['preferences'];p.update(autoImmersive=False,formattingPosition='side',fontSizeControl='number',theme='tide',cursor='hidden',lastSeenRelease=since or version)
        if old_spacing: p['lineHeight']=1.85;p.pop('lineHeightVersion',None)
        app.ipc('save_preferences',preferences=p)
        try:app.click('.window-controls button:last-child')
        except RuntimeError as e:
            if 'Session terminated without a reply' not in str(e):raise
        time.sleep(.2);app.stop();app.start()
    restart(old_spacing=True)
    wait(lambda:app.ipc('load_library')['preferences'].get('lineHeightVersion')==1,'migração do espaçamento')
    assert app.ipc('load_library')['preferences']['lineHeight']==1.5
    assert app.js('const s=getComputedStyle(document.querySelector(".tiptap"));return Math.abs(parseFloat(s.lineHeight)/parseFloat(s.fontSize)-1.5)<.001')
    passed('padrão antigo de 1,85 migra para 1,5 e é aplicado à área de escrita')
    app.editor('editor.commands.setContent("<h1>Um espaço para escrever</h1><p>Uma ideia ganha forma.<br>Outra encontra a próxima linha.<br>Escrever fica mais natural.</p>");editor.commands.focus("end");return true')
    if not app.js('return !!document.querySelector(".formatting:not(.compact)")'):app.click('[aria-label="Ferramentas de formatação"]')
    measurements=[]
    def measure(height,side):
        app.call('/window/rect',{'width':1000,'height':height});time.sleep(.35)
        m=app.js('const d=document.querySelector(".formatting-dock").getBoundingClientRect(),s=document.querySelector(".formatting-shell").getBoundingClientRect(),h=document.querySelector(".document-toolbar").getBoundingClientRect();return {height:innerHeight,centerError:Math.abs((s.top+s.bottom-d.top-d.bottom)/2),upper:d.top-Math.max(48,h.top+4),lower:innerHeight-d.bottom,inside:s.top>=d.top-1&&s.bottom<=d.bottom+1,overflow:document.querySelector(".formatting").scrollHeight>document.querySelector(".formatting").clientHeight}')
        assert m['centerError']<1 and m['inside'],m
        assert abs(m['upper']-(24 if m['height']<=600 else 12))<1,m
        assert abs(m['lower']-(58 if m['height']<=600 else 46))<1,m
        m['side']=side;measurements.append(m)
        app.screenshot(output/f'toolbar-{side}-{height}.png')
    for side in ['left','right']:
        if side=='right':
            app.key(',',ctrl=True);app.click('[data-section=appearance]');app.click('[aria-label="Posição da navegação"]');app.click('.select-options [data-value=right]');app.click('.modal-header button')
        measure(780,side);measure(480,side)
        assert measurements[-1]['overflow']
        app.real_wheel('.formatting',700)
        wait(lambda:app.js('return !!document.querySelector(".toolbar-overflow-before")'),'acesso às ferramentas inferiores')
    (output.parent/'toolbar-geometry.json').write_text(json.dumps(measurements,indent=2))
    passed('barra centralizada nas duas laterais, em 780 e 480 px; recuos maiores na janela baixa e ferramentas acessíveis por rolagem')
    measure(780,'final')
    app.key(',',ctrl=True);app.click('[data-section=toolbar]')
    for mode in ['buttons','both','number']:
        app.click('[aria-label="Controle de tamanho do texto"]');app.click(f'.select-options [data-value={mode}]')
        gap=app.js('const r=[...document.querySelectorAll(".setting-row")].find(r=>r.textContent.includes("Controle de tamanho do texto")),b=r.querySelector("button"),t=r.querySelector("span");return b.getBoundingClientRect().left-t.getBoundingClientRect().right')
        assert gap>=19,gap
        if mode=="both":app.screenshot(output/'toolbar-settings-both.png')
    app.screenshot(output/'toolbar-settings.png');app.click('.modal-header button')
    passed('seletor de tamanho separado do texto por 20 px nas três opções das configurações')
    restart('2.4.8')
    wait(lambda:app.js('return !!document.querySelector(".whats-new")'),'novidades 2.4.9')
    if (Path(__file__).resolve().parents[1]/'public/news/toolbar-2.4.9.png').exists():
        wait(lambda:app.js('const i=document.querySelector(".news-media img");return i&&i.complete&&i.naturalWidth>0'),'captura atual das novidades')
        app.screenshot(output/'toolbar-news.png')
    app.click('[data-news-action=toolbar]');assert app.js('return !!document.querySelector("[data-formatting-position=side]")')
    app.click('[aria-label="Voltar às novidades"]');app.click('.whats-new .modal-header button')
    app.key(',',ctrl=True);app.click('[data-section=about]');app.click('[data-news-reopen]')
    assert app.js('return document.querySelector(".whats-new .modal-header h2").textContent.includes("2.4.9")')
    app.click('.whats-new .modal-header button')
    passed('novidades próprias da 2.4.9 abrem após atualizar e em Sobre, com retorno das configurações da barra')
