//! Integração local com o À Margem. Nenhum acesso à rede ou ao banco do outro aplicativo.
use crate::models::{AppError, AppResult};
use serde::Serialize;
use serde_json::{Map, Value};
use std::fs::{self, File, OpenOptions};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

const ID: &str = "io.github.bitdevy.entrelinhas";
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
    let Ok(file) = File::open(path) else {
        return ("absent".into(), Map::new());
    };
    let mut bytes = Vec::new();
    if file.take(65537).read_to_end(&mut bytes).is_err() || bytes.len() > 65536 {
        return ("invalid".into(), Map::new());
    }
    let Ok(Value::Object(document)) = serde_json::from_slice::<Value>(&bytes) else {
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
    use rustix::fs::{flock, FlockOperation};
    use std::os::unix::fs::{OpenOptionsExt, PermissionsExt};
    let path = sync_path();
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
    let (state, mut document) = read_file(&path);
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
        fs::rename(&path, folder.join("sync.json.invalido"))?;
    }
    let previous = document.clone();
    document.insert("version".into(), Value::from(1));
    for (key, value) in changes {
        if key == "syncEnabled" && value.is_boolean() {
            document.insert(key, value);
        } else if fields(&Map::from_iter([(key.clone(), value.clone())])).contains_key(&key) {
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
        temp.persist(&path)
            .map_err(|e| AppError::new("io", e.to_string()))?;
    }
    drop(lock);
    Ok(status())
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
        if start.elapsed() >= Duration::from_secs(20) {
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
