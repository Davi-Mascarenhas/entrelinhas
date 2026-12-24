"""Aciona preferências e reenvio no À Margem real do teste de integração."""
import os
from pathlib import Path
import sys

from amargem.app import Application
from gi.repository import GLib


def main():
    directory = Path(os.environ['XDG_CONFIG_HOME'])
    if directory != Path(os.environ['ENTRELINHAS_TEST_CONFIG']).resolve() or not directory.parent.name.startswith('entrelinhas-e2e-'):
        raise SystemExit('O teste exige um perfil temporário.')
    app = Application()
    note = None

    def ready():
        (directory / 'peer-ready').touch()
        return False

    def dispatch(_fd, condition, *_):
        nonlocal note
        if condition & GLib.IO_HUP:
            app.quit_safely()
            return False
        command = sys.stdin.readline().strip()
        if command == 'appearance':
            app.config.update({'theme': 'sepia', 'default_font_size': 18})
        elif command == 'deliver':
            if note is None:
                note = app.notebook.create_from_text('Nota longa do À Margem.\n' * 100, 'Nota longa de teste')
            app.send_to_entrelinhas(note.id, lambda result: (directory / 'peer-delivery').write_text(result))
        return True

    GLib.unix_fd_add_full(GLib.PRIORITY_DEFAULT, sys.stdin.fileno(), GLib.IO_IN | GLib.IO_HUP, dispatch)
    GLib.idle_add(ready)
    return app.run(['a-margem', '--background'])


if __name__ == '__main__':
    sys.exit(main())
