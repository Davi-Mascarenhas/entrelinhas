//! Integração local com o À Margem. Nenhum acesso à rede ou ao banco do outro aplicativo.
use crate::models::{AppError, AppResult};
use serde::Serialize;
use serde_json::{Map, Value};
#[cfg(target_os = "linux")]
use std::fs::OpenOptions;
use std::fs::{self, File};
use std::io::Read;
#[cfg(target_os = "linux")]
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::Command;
#[cfg(target_os = "linux")]
use std::process::Stdio;
#[cfg(target_os = "linux")]
use std::time::{Duration, Instant};

#[cfg(target_os = "linux")]
const ID: &str = "io.github.bitdevy.entrelinhas";
#[cfg(target_os = "linux")]
const LIMIT: usize = 1200;

fn config_home() -> PathBuf {
    let xdg = std::env::var_os("XDG_CONFIG_HOME").map(PathBuf::from);
    xdg.filter(|path| path.is_absolute()).unwrap_or_else(|| {
        PathBuf::from(std::env::var_os("HOME").unwrap_or_default()).join(".config")
    })
}
fn sync_path() -> PathBuf {
    config_home().join("entrelinhas-amargem/sync.json")
}
fn executable(path: &Path) -> bool {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::metadata(path).is_ok_and(|m| m.is_file() && m.permissions().mode() & 0o111 != 0)
    }
    #[cfg(not(unix))]
    {
        let _ = path;
        false
    }
}
fn detected() -> Option<(PathBuf, String)> {
    let mut paths: Vec<PathBuf> =
        std::env::split_paths(&std::env::var_os("PATH").unwrap_or_default())
            .map(|dir| dir.join("a-margem"))
            .collect();
    let home = PathBuf::from(std::env::var_os("HOME").unwrap_or_default());
    paths.push(home.join(".local/bin/a-margem"));
    paths.push(PathBuf::from("/usr/bin/a-margem"));
    for path in paths {
        if !executable(&path) {
            continue;
        }
        let Ok(output) = Command::new(&path).arg("--version").output() else {
            continue;
        };
        if !output.status.success() {
            continue;
        }
        let out = String::from_utf8_lossy(&output.stdout);
        let Some(word) = out
            .split_whitespace()
            .find(|word| word.chars().next().is_some_and(|c| c.is_ascii_digit()))
        else {
            continue;
        };
        let Ok(version) = semver::Version::parse(word) else {
            continue;
        };
        if version >= semver::Version::new(0, 2, 0) {
            return Some((path, version.to_string()));
        }
    }
    None
}
fn read_file(path: &Path) -> (String, Map<String, Value>) {
    let file = match File::open(path) {
        Ok(file) => file,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
            return ("absent".into(), Map::new())
        }
        Err(_) => return ("invalid".into(), Map::new()),
    };
    let mut bytes = Vec::new();
    if file.take(65537).read_to_end(&mut bytes).is_err() || bytes.len() > 65536 {
        return ("invalid".into(), Map::new());
    }
    let content = bytes.strip_prefix(&[0xef, 0xbb, 0xbf]).unwrap_or(&bytes);
    let Ok(Value::Object(document)) = serde_json::from_slice::<Value>(content) else {
        return ("invalid".into(), Map::new());
    };
    let Some(version) = document.get("version").and_then(Value::as_u64) else {
        return ("invalid".into(), Map::new());
    };
    if version == 0 {
        return ("invalid".into(), Map::new());
    }
    if version > 1 {
        return ("newer".into(), Map::new());
    }
    ("ok".into(), document)
}
fn fields(document: &Map<String, Value>) -> Map<String, Value> {
    let mut valid = Map::new();
    for (name, options) in [
        (
            "theme",
            &["light", "dark", "sepia", "carmine", "pride", "tide"][..],
        ),
        ("fontFamily", &["serif", "sans", "mono"][..]),
        ("cursor", &["block", "thin", "hidden"][..]),
    ] {
        if let Some(Value::String(value)) = document.get(name) {
            if options.contains(&value.as_str()) {
                valid.insert(name.into(), Value::String(value.clone()));
            }
        }
    }
    if let Some(number) = document.get("fontSize").and_then(Value::as_f64) {
        if number.is_finite() {
            valid.insert(
                "fontSize".into(),
                Value::from(number.round().clamp(12.0, 40.0) as i64),
            );
        }
    }
    valid
}
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Status {
    pub available: bool,
    pub installed_version: Option<String>,
    pub state: String,
    pub sync_enabled: bool,
    pub fields: Map<String, Value>,
}
fn status() -> Status {
    let installed = detected();
    let (state, document) = read_file(&sync_path());
    Status {
        available: installed.is_some(),
        installed_version: installed.map(|(_, v)| v),
        sync_enabled: state == "ok" && document.get("syncEnabled") == Some(&Value::Bool(true)),
        fields: if state == "ok" {
            fields(&document)
        } else {
            Map::new()
        },
        state,
    }
}
#[tauri::command]
pub async fn companion_status(app: tauri::AppHandle) -> AppResult<Status> {
    #[cfg(target_os = "linux")]
    {
        let handle = app.clone();
        let _ = app.run_on_main_thread(move || start_monitor(&handle));
    }
    #[cfg(not(target_os = "linux"))]
    let _ = app;
    crate::blocking(|| Ok(status())).await
}
#[tauri::command]
pub async fn companion_import() -> AppResult<Map<String, Value>> {
    crate::blocking(|| {
        let path = config_home().join("a-margem/config.json");
        let (state, values) = read_import(&path);
        if state != "ok" {
            return Ok(Map::new());
        }
        Ok(values)
    })
    .await
}
fn read_import(path: &Path) -> (String, Map<String, Value>) {
    let Ok(content) = fs::read(path) else {
        return ("absent".into(), Map::new());
    };
    if content.len() > 65536 {
        return ("invalid".into(), Map::new());
    }
    let Ok(Value::Object(raw)) = serde_json::from_slice::<Value>(&content) else {
        return ("invalid".into(), Map::new());
    };
    let mut values = Map::new();
    if let Some(Value::String(theme)) = raw.get("theme") {
        let chosen = if theme == "system" {
            let dark = Command::new("gsettings")
                .args(["get", "org.gnome.desktop.interface", "color-scheme"])
                .output()
                .ok()
                .is_some_and(|output| {
                    String::from_utf8_lossy(&output.stdout).contains("prefer-dark")
                });
            if dark {
                "dark"
            } else {
                "light"
            }
        } else {
            theme.as_str()
        };
        values.insert("theme".into(), Value::String(chosen.into()));
    }
    for (from, to) in [("default_font", "fontFamily"), ("cursor", "cursor")] {
        if let Some(value) = raw.get(from) {
            values.insert(to.into(), value.clone());
        }
    }
    if let Some(size) = raw.get("default_font_size").and_then(Value::as_f64) {
        if size.is_finite() {
            values.insert(
                "fontSize".into(),
                Value::from((size / 0.75 + 0.5).floor().clamp(12.0, 40.0) as i64),
            );
        }
    }
    ("ok".into(), fields(&values))
}
#[cfg(target_os = "linux")]
fn write(changes: Map<String, Value>, replace_invalid: bool, version: &str) -> AppResult<Status> {
    write_at(&sync_path(), changes, replace_invalid, version)?;
    Ok(status())
}
#[cfg(target_os = "linux")]
fn write_at(
    path: &Path,
    changes: Map<String, Value>,
    replace_invalid: bool,
    version: &str,
) -> AppResult<()> {
    use rustix::fs::{flock, FlockOperation};
    use std::os::unix::fs::{OpenOptionsExt, PermissionsExt};
    let folder = path.parent().unwrap();
    fs::create_dir_all(folder)?;
    fs::set_permissions(folder, fs::Permissions::from_mode(0o700))?;
    let lock = OpenOptions::new()
        .create(true)
        .append(true)
        .mode(0o600)
        .open(folder.join("sync.lock"))?;
    let start = Instant::now();
    loop {
        if flock(&lock, FlockOperation::NonBlockingLockExclusive).is_ok() {
            break;
        }
        if start.elapsed() >= Duration::from_millis(400) {
            return Err(AppError::new("busy", "A sincronização está ocupada."));
        }
        std::thread::sleep(Duration::from_millis(20));
    }
    let (state, mut document) = read_file(path);
    if state == "newer" {
        return Err(AppError::new(
            "newer",
            "O arquivo de sincronização é de uma versão mais nova.",
        ));
    }
    if state == "invalid" {
        if !replace_invalid {
            return Err(AppError::new(
                "invalid",
                "O arquivo de sincronização é inválido.",
            ));
        }
        fs::rename(path, folder.join("sync.json.invalido"))?;
    }
    let previous = document.clone();
    document.insert("version".into(), Value::from(1));
    for (key, value) in changes {
        if (key == "syncEnabled" && value.is_boolean())
            || fields(&Map::from_iter([(key.clone(), value.clone())])).contains_key(&key)
        {
            document.insert(key, value);
        }
    }
    document.entry("syncEnabled").or_insert(Value::Bool(false));
    let apps = document
        .entry("apps")
        .or_insert_with(|| Value::Object(Map::new()));
    if !apps.is_object() {
        *apps = Value::Object(Map::new());
    }
    apps.as_object_mut().unwrap().insert(
        ID.into(),
        serde_json::json!({"version":version,"protocol":1}),
    );
    if document != previous {
        let mut temp = tempfile::NamedTempFile::new_in(folder)?;
        temp.as_file()
            .set_permissions(fs::Permissions::from_mode(0o600))?;
        temp.write_all(
            serde_json::to_string_pretty(&document)
                .map_err(|e| AppError::new("json", e.to_string()))?
                .as_bytes(),
        )?;
        temp.write_all(b"\n")?;
        temp.as_file().sync_all()?;
        temp.persist(path)
            .map_err(|e| AppError::new("io", e.to_string()))?;
    }
    drop(lock);
    Ok(())
}
#[tauri::command]
pub async fn companion_update(
    app: tauri::AppHandle,
    changes: Map<String, Value>,
    replace_invalid: bool,
) -> AppResult<Status> {
    #[cfg(target_os = "linux")]
    {
        let version = app.package_info().version.to_string();
        crate::blocking(move || write(changes, replace_invalid, &version)).await
    }
    #[cfg(not(target_os = "linux"))]
    {
        let _ = (app, changes, replace_invalid);
        Err(AppError::new(
            "unavailable",
            "À Margem está disponível apenas no Linux.",
        ))
    }
}
#[cfg(target_os = "linux")]
fn normalized(text: &str) -> String {
    text.replace('\0', "")
        .replace("\r\n", "\n")
        .replace('\r', "\n")
        .trim_matches('\n')
        .to_string()
}
#[cfg(target_os = "linux")]
fn send(text: String, title: String, format: String) -> AppResult<()> {
    let Some((binary, _)) = detected() else {
        return Err(AppError::new(
            "unavailable",
            "À Margem não está disponível.",
        ));
    };
    send_with(&binary, text, title, format, Duration::from_secs(20))
}
#[cfg(target_os = "linux")]
fn send_with(
    binary: &Path,
    text: String,
    title: String,
    format: String,
    timeout: Duration,
) -> AppResult<()> {
    if format != "md" && format != "txt" {
        return Err(AppError::new("invalid", "Formato desconhecido."));
    }
    let text = normalized(&text);
    if text.trim().is_empty() {
        return Err(AppError::new("empty", "A nota está vazia."));
    }
    if text.chars().count() > LIMIT {
        return Err(AppError::new(
            "too_long",
            "A nota ultrapassa 1.200 caracteres.",
        ));
    }
    let mut child = Command::new(binary)
        .args([
            "--from-entrelinhas",
            "-",
            "--format",
            &format,
            "--title",
            &title,
        ])
        .stdin(Stdio::piped())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()?;
    if let Some(mut input) = child.stdin.take() {
        input.write_all(text.as_bytes())?;
    }
    let start = Instant::now();
    loop {
        if let Some(exit) = child.try_wait()? {
            return match exit.code() {
                Some(0) => Ok(()),
                Some(3) => Err(AppError::new(
                    "too_long",
                    "A nota ultrapassa 1.200 caracteres.",
                )),
                Some(2) => Err(AppError::new(
                    "invalid",
                    "Não foi possível enviar este texto.",
                )),
                _ => Err(AppError::new(
                    "failed",
                    "O À Margem não conseguiu guardar a nota.",
                )),
            };
        }
        if start.elapsed() >= timeout {
            let _ = child.kill();
            return Err(AppError::new(
                "timeout",
                "Não foi possível confirmar o envio.",
            ));
        }
        std::thread::sleep(Duration::from_millis(30));
    }
}
#[tauri::command]
pub async fn send_to_amargem(text: String, title: String, format: String) -> AppResult<()> {
    #[cfg(target_os = "linux")]
    {
        crate::blocking(move || send(text, title, format)).await
    }
    #[cfg(not(target_os = "linux"))]
    {
        let _ = (text, title, format);
        Err(AppError::new(
            "unavailable",
            "À Margem está disponível apenas no Linux.",
        ))
    }
}

#[cfg(target_os = "linux")]
pub fn start_monitor(app: &tauri::AppHandle) {
    use gio::prelude::*;
    use tauri::Emitter;
    if MONITOR.with(|slot| slot.borrow().is_some()) {
        return;
    }
    let path = sync_path();
    let folder = path.parent().unwrap();
    if !folder.exists() && detected().is_none() {
        return;
    }
    if fs::create_dir_all(folder).is_err() {
        return;
    }
    let Ok(monitor) = gio::File::for_path(folder)
        .monitor_directory(gio::FileMonitorFlags::WATCH_MOVES, gio::Cancellable::NONE)
    else {
        return;
    };
    let handle = app.clone();
    monitor.connect_changed(move |_, file, other, _| {
        if file.basename().as_deref() != Some(Path::new("sync.json"))
            && other.and_then(|f| f.basename()).as_deref() != Some(Path::new("sync.json"))
        {
            return;
        }
        let app = handle.clone();
        gio::glib::timeout_add_local_once(Duration::from_millis(80), move || {
            let _ = app.emit("entrelinhas://sync-changed", ());
        });
    });
    MONITOR.with(|slot| *slot.borrow_mut() = Some(monitor));
    let _ = app.emit("entrelinhas://sync-changed", ());
}
#[cfg(target_os = "linux")]
thread_local! { static MONITOR: std::cell::RefCell<Option<gio::FileMonitor>> = const { std::cell::RefCell::new(None) }; }

#[cfg(all(test, target_os = "linux"))]
mod tests {
    use super::*;
    use std::os::unix::fs::PermissionsExt;

    #[test]
    fn reads_valid_fields_without_losing_bad_neighbors() {
        let root = tempfile::tempdir().unwrap();
        let path = root.path().join("sync.json");
        assert_eq!(read_file(&path).0, "absent");
        for text in ["oops", "[]", "{}", "{\"version\":0}"] {
            fs::write(&path, text).unwrap();
            assert_eq!(read_file(&path).0, "invalid");
        }
        fs::write(&path, "x".repeat(65537)).unwrap();
        assert_eq!(read_file(&path).0, "invalid");
        fs::write(&path, r#"{"version":2,"theme":"dark"}"#).unwrap();
        assert_eq!(read_file(&path).0, "newer");
        fs::write(
            &path,
            r#"{"version":1,"theme":"sepia","fontFamily":"bad","fontSize":22,"cursor":"thin"}"#,
        )
        .unwrap();
        let (state, doc) = read_file(&path);
        assert_eq!(state, "ok");
        let selected = fields(&doc);
        assert_eq!(selected.get("theme"), Some(&Value::from("sepia")));
        assert!(!selected.contains_key("fontFamily"));
        assert_eq!(selected.get("fontSize"), Some(&Value::from(22)));
    }
    #[test]
    fn writes_atomically_and_preserves_unknown_values() {
        let root = tempfile::tempdir().unwrap();
        let path = root.path().join("shared/sync.json");
        let mut changes = Map::new();
        changes.insert("syncEnabled".into(), Value::Bool(true));
        write_at(&path, changes, false, "2.4.12-rc.1").unwrap();
        assert_eq!(
            fs::metadata(path.parent().unwrap())
                .unwrap()
                .permissions()
                .mode()
                & 0o777,
            0o700
        );
        assert_eq!(
            fs::metadata(&path).unwrap().permissions().mode() & 0o777,
            0o600
        );
        let mut doc: Value = serde_json::from_slice(&fs::read(&path).unwrap()).unwrap();
        doc["unknown"] = Value::from(73);
        doc["apps"]["other"] = serde_json::json!({"custom":true});
        fs::write(&path, serde_json::to_vec(&doc).unwrap()).unwrap();
        let before = fs::metadata(&path).unwrap().modified().unwrap();
        write_at(&path, Map::new(), false, "2.4.12-rc.1").unwrap();
        assert_eq!(before, fs::metadata(&path).unwrap().modified().unwrap());
        let mut theme = Map::new();
        theme.insert("theme".into(), Value::from("dark"));
        write_at(&path, theme, false, "2.4.12-rc.1").unwrap();
        let doc: Value = serde_json::from_slice(&fs::read(&path).unwrap()).unwrap();
        assert_eq!(doc["unknown"], 73);
        assert_eq!(doc["apps"]["other"]["custom"], true);
        assert_eq!(doc["apps"][ID]["protocol"], 1);
        assert_eq!(doc["theme"], "dark");
    }
    #[test]
    fn respects_lock_and_invalid_file() {
        use rustix::fs::{flock, FlockOperation};
        let root = tempfile::tempdir().unwrap();
        let path = root.path().join("sync.json");
        fs::write(&path, "invalid").unwrap();
        assert_eq!(
            write_at(&path, Map::new(), false, "2.4.12")
                .unwrap_err()
                .code,
            "invalid"
        );
        assert_eq!(fs::read_to_string(&path).unwrap(), "invalid");
        let lock = OpenOptions::new()
            .create(true)
            .append(true)
            .open(root.path().join("sync.lock"))
            .unwrap();
        flock(&lock, FlockOperation::LockExclusive).unwrap();
        assert_eq!(
            write_at(&path, Map::new(), true, "2.4.12")
                .unwrap_err()
                .code,
            "busy"
        );
        drop(lock);
        write_at(&path, Map::new(), true, "2.4.12").unwrap();
        assert_eq!(
            fs::read_to_string(root.path().join("sync.json.invalido")).unwrap(),
            "invalid"
        );
    }
    #[test]
    fn sends_exact_arguments_and_maps_exit_codes() {
        let root = tempfile::tempdir().unwrap();
        let bin = root.path().join("fake");
        let args = root.path().join("args");
        let input = root.path().join("input");
        for code in [0, 1, 2, 3] {
            fs::write(
                &bin,
                format!(
                    "#!/bin/sh\nprintf '%s\\n' \"$@\" > '{}'\ncat > '{}'\nexit {code}\n",
                    args.display(),
                    input.display()
                ),
            )
            .unwrap();
            fs::set_permissions(&bin, fs::Permissions::from_mode(0o755)).unwrap();
            let result = send_with(
                &bin,
                "\r\né\r\n".into(),
                "-Título".into(),
                "md".into(),
                Duration::from_secs(1),
            );
            assert_eq!(
                result.err().map(|e| e.code),
                match code {
                    0 => None,
                    1 => Some("failed".into()),
                    2 => Some("invalid".into()),
                    _ => Some("too_long".into()),
                }
            );
        }
        assert_eq!(fs::read_to_string(&input).unwrap(), "é");
        assert_eq!(
            fs::read_to_string(&args).unwrap(),
            "--from-entrelinhas\n-\n--format\nmd\n--title\n-Título\n"
        );
        assert_eq!(
            send_with(
                &bin,
                "a".repeat(1201),
                "".into(),
                "txt".into(),
                Duration::from_secs(1)
            )
            .unwrap_err()
            .code,
            "too_long"
        );
        fs::write(&bin, "#!/bin/sh\nsleep 2\n").unwrap();
        assert_eq!(
            send_with(
                &bin,
                "abc".into(),
                "".into(),
                "txt".into(),
                Duration::from_millis(20)
            )
            .unwrap_err()
            .code,
            "timeout"
        );
    }
}
