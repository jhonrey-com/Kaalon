mod server;

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Component, Path, PathBuf};
use std::process::Command;
use tauri::Manager;

const MAX_FILES: usize = 500;
const MAX_FILE_BYTES: u64 = 2 * 1024 * 1024;
const SKIP_DIRS: &[&str] = &["node_modules", ".git", "target", "dist", "dist-desktop"];

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProjectFileEntry {
    pub path: String,
    pub content: String,
    pub is_binary: bool,
}

fn validate_relative_path(raw: &str) -> Result<PathBuf, String> {
    if raw.is_empty() || raw.contains('\0') {
        return Err("Invalid empty or null file path".into());
    }
    let normalized = raw.replace('\\', "/");
    let candidate = Path::new(&normalized);
    let mut clean = PathBuf::new();

    for comp in candidate.components() {
        match comp {
            Component::Normal(part) => clean.push(part),
            Component::CurDir => {}
            Component::ParentDir | Component::RootDir | Component::Prefix(_) => {
                return Err(format!("Rejected unsafe path: {}", raw));
            }
        }
    }

    if clean.as_os_str().is_empty() {
        return Err(format!("Invalid relative path: {}", raw));
    }

    Ok(clean)
}

fn collect_dir(
    root: &Path,
    current: &Path,
    out: &mut Vec<ProjectFileEntry>,
) -> Result<(), String> {
    if out.len() >= MAX_FILES {
        return Ok(());
    }

    let entries = fs::read_dir(current).map_err(|e| format!("Failed to read directory: {}", e))?;

    for entry_res in entries {
        if out.len() >= MAX_FILES {
            break;
        }
        let entry = entry_res.map_err(|e| format!("Failed to read entry: {}", e))?;
        let path = entry.path();
        let file_name = entry.file_name();
        let name_str = file_name.to_string_lossy();

        if path.is_dir() {
            if SKIP_DIRS.contains(&name_str.as_ref()) {
                continue;
            }
            collect_dir(root, &path, out)?;
        } else if path.is_file() {
            let meta = fs::metadata(&path).map_err(|e| format!("Metadata error: {}", e))?;
            if meta.len() > MAX_FILE_BYTES {
                continue;
            }

            let rel = path
                .strip_prefix(root)
                .map_err(|e| format!("Path strip error: {}", e))?;
            let rel_str = rel.to_string_lossy().replace('\\', "/");

            let bytes = fs::read(&path).map_err(|e| format!("Read error for {}: {}", rel_str, e))?;
            match String::from_utf8(bytes) {
                Ok(text) => out.push(ProjectFileEntry {
                    path: rel_str,
                    content: text,
                    is_binary: false,
                }),
                Err(_) => out.push(ProjectFileEntry {
                    path: rel_str,
                    content: String::new(),
                    is_binary: true,
                }),
            }
        }
    }

    Ok(())
}

#[tauri::command]
fn read_project_dir(dir_path: String) -> Result<Vec<ProjectFileEntry>, String> {
    let root = PathBuf::from(&dir_path);
    if !root.is_dir() {
        return Err("Selected path is not a directory".into());
    }

    let mut files = Vec::new();
    collect_dir(&root, &root, &mut files)?;
    files.sort_by(|a, b| a.path.cmp(&b.path));
    Ok(files)
}

#[tauri::command]
fn write_project_dir(dir_path: String, files: Vec<ProjectFileEntry>) -> Result<usize, String> {
    let root = PathBuf::from(&dir_path);
    if !root.exists() {
        fs::create_dir_all(&root).map_err(|e| format!("Failed to create directory: {}", e))?;
    }
    if !root.is_dir() {
        return Err("Target path is not a directory".into());
    }

    let mut written = 0usize;
    for file in files {
        if file.is_binary {
            continue;
        }
        let rel = validate_relative_path(&file.path)?;
        let target = root.join(rel);
        if let Some(parent) = target.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("Failed to create parent dir: {}", e))?;
        }
        fs::write(&target, file.content.as_bytes())
            .map_err(|e| format!("Failed to write {}: {}", file.path, e))?;
        written += 1;
    }

    Ok(written)
}

#[cfg(target_os = "windows")]
fn apply_windows_caption_theme(window: &tauri::WebviewWindow, dark: bool) {
    #[link(name = "dwmapi")]
    extern "system" {
        fn DwmSetWindowAttribute(
            hwnd: isize,
            dw_attribute: u32,
            pv_attribute: *const u32,
            cb_attribute: u32,
        ) -> i32;
    }

    const DWMWA_USE_IMMERSIVE_DARK_MODE: u32 = 20;
    const DWMWA_WINDOW_CORNER_PREFERENCE: u32 = 33;
    const DWMWA_BORDER_COLOR: u32 = 34;
    const DWMWCP_ROUND: u32 = 2;

    if let Ok(hwnd) = window.hwnd() {
        let hwnd_val = hwnd.0 as isize;
        let dark_flag: u32 = if dark { 1 } else { 0 };
        let corner_pref: u32 = DWMWCP_ROUND;
        // #272b38 -> 0x00382B27, #d1d5db -> 0x00DBD5D1
        let border_color: u32 = if dark { 0x0038_2B27 } else { 0x00DB_D5D1 };

        unsafe {
            let _ = DwmSetWindowAttribute(
                hwnd_val,
                DWMWA_USE_IMMERSIVE_DARK_MODE,
                &dark_flag,
                std::mem::size_of::<u32>() as u32,
            );
            let _ = DwmSetWindowAttribute(
                hwnd_val,
                DWMWA_WINDOW_CORNER_PREFERENCE,
                &corner_pref,
                std::mem::size_of::<u32>() as u32,
            );
            let _ = DwmSetWindowAttribute(
                hwnd_val,
                DWMWA_BORDER_COLOR,
                &border_color,
                std::mem::size_of::<u32>() as u32,
            );
        }
    }
}

#[cfg(not(target_os = "windows"))]
fn apply_windows_caption_theme(_window: &tauri::WebviewWindow, _dark: bool) {}

#[derive(Debug, Serialize, Clone)]
pub struct TerminalResult {
    pub stdout: String,
    pub stderr: String,
    pub exit_code: i32,
    pub cwd: String,
}

fn truncate_output(bytes: &[u8]) -> String {
    const MAX_OUT: usize = 65_536;
    if bytes.len() <= MAX_OUT {
        String::from_utf8_lossy(bytes).into_owned()
    } else {
        let mut s = String::from_utf8_lossy(&bytes[..MAX_OUT]).into_owned();
        s.push_str("\n...[output truncated at 64 KB]");
        s
    }
}

#[derive(Debug, Serialize, Clone)]
pub struct UrlSecurityProbeResult {
    pub url: String,
    pub is_https: bool,
    pub status_code: i32,
    pub headers: std::collections::HashMap<String, String>,
    pub dotfile_env_status: i32,
    pub dotfile_git_status: i32,
    pub note: String,
}

#[tauri::command]
async fn run_terminal_command(
    command: String,
    cwd: Option<String>,
    shell_profile: Option<String>,
) -> Result<TerminalResult, String> {
    let trimmed = command.trim().to_string();
    if trimmed.is_empty() {
        return Err("Command cannot be empty".into());
    }
    if trimmed.len() > 4096 {
        return Err("Command exceeds 4096 character limit".into());
    }

    let base_dir = cwd
        .as_deref()
        .map(PathBuf::from)
        .filter(|p| p.is_dir())
        .or_else(|| std::env::current_dir().ok())
        .ok_or_else(|| "Unable to resolve working directory".to_string())?;

    if trimmed == "cd" || trimmed.starts_with("cd ") {
        let arg = trimmed
            .strip_prefix("cd")
            .unwrap_or("")
            .trim()
            .trim_matches('"')
            .trim_matches('\'');
        let next = if arg.is_empty() {
            base_dir.clone()
        } else {
            let candidate = Path::new(arg);
            if candidate.is_absolute() {
                candidate.to_path_buf()
            } else {
                base_dir.join(candidate)
            }
        };
        let canon = fs::canonicalize(&next).map_err(|e| format!("cd failed: {}", e))?;
        if !canon.is_dir() {
            return Err("Target path is not a directory".into());
        }
        return Ok(TerminalResult {
            stdout: String::new(),
            stderr: String::new(),
            exit_code: 0,
            cwd: canon.to_string_lossy().into_owned(),
        });
    }

    let profile = shell_profile.unwrap_or_else(|| "default".to_string());

    tauri::async_runtime::spawn_blocking(move || {
        #[cfg(target_os = "windows")]
        let output = match profile.as_str() {
            "cmd" => Command::new("cmd")
                .args(["/C", &trimmed])
                .current_dir(&base_dir)
                .output(),
            "wsl" | "linux" => Command::new("wsl.exe")
                .args(["--", "bash", "-lc", &trimmed])
                .current_dir(&base_dir)
                .output(),
            "git-bash" | "bash" => Command::new("bash")
                .args(["-lc", &trimmed])
                .current_dir(&base_dir)
                .output(),
            _ => Command::new("powershell")
                .args(["-NoProfile", "-Command", &trimmed])
                .current_dir(&base_dir)
                .output(),
        }
        .map_err(|e| format!("Failed to start shell ({}): {}", profile, e))?;

        #[cfg(not(target_os = "windows"))]
        let output = match profile.as_str() {
            "bash" | "linux" => Command::new("bash")
                .args(["-lc", &trimmed])
                .current_dir(&base_dir)
                .output(),
            "zsh" => Command::new("zsh")
                .args(["-lc", &trimmed])
                .current_dir(&base_dir)
                .output(),
            _ => Command::new("sh")
                .args(["-lc", &trimmed])
                .current_dir(&base_dir)
                .output(),
        }
        .map_err(|e| format!("Failed to start shell ({}): {}", profile, e))?;

        Ok(TerminalResult {
            stdout: truncate_output(&output.stdout),
            stderr: truncate_output(&output.stderr),
            exit_code: output.status.code().unwrap_or(-1),
            cwd: base_dir.to_string_lossy().into_owned(),
        })
    })
    .await
    .map_err(|e| format!("Terminal task join error: {}", e))?
}

fn validate_http_probe_url(raw: &str) -> Result<String, String> {
    let trimmed = raw.trim();
    if !(trimmed.starts_with("https://") || trimmed.starts_with("http://")) {
        return Err("Probe URL must start with http:// or https://".into());
    }
    if trimmed.len() > 512 || trimmed.chars().any(|c| c.is_control() || c.is_whitespace()) {
        return Err("Invalid probe URL characters".into());
    }
    Ok(trimmed.to_string())
}

fn parse_curl_head(raw: &str) -> (i32, std::collections::HashMap<String, String>) {
    let mut headers = std::collections::HashMap::new();
    let mut status = 0;
    for line in raw.lines() {
        let l = line.trim();
        if l.starts_with("HTTP/") {
            if let Some(code_str) = l.split_whitespace().nth(1) {
                if let Ok(code) = code_str.parse::<i32>() {
                    status = code;
                }
            }
            headers.clear();
        } else if let Some((k, v)) = l.split_once(':') {
            headers.insert(k.trim().to_ascii_lowercase(), v.trim().to_string());
        }
    }
    (status, headers)
}

#[tauri::command]
async fn probe_url_security(url: String) -> Result<UrlSecurityProbeResult, String> {
    let clean = validate_http_probe_url(&url)?;
    let is_https = clean.starts_with("https://");
    let base_trimmed = clean.trim_end_matches('/').to_string();

    tauri::async_runtime::spawn_blocking(move || {
        let head_out = Command::new("curl")
            .args(["-sSI", "--max-time", "6", &clean])
            .output()
            .map_err(|e| format!("Unable to invoke curl probe: {}", e))?;

        let raw_head = String::from_utf8_lossy(&head_out.stdout);
        let (status_code, headers) = parse_curl_head(&raw_head);

        let probe_status = |suffix: &str| -> i32 {
            let target = format!("{}{}", base_trimmed, suffix);
            Command::new("curl")
                .args(["-sS", "-o", if cfg!(windows) { "NUL" } else { "/dev/null" }, "-w", "%{http_code}", "--max-time", "4", &target])
                .output()
                .ok()
                .and_then(|o| String::from_utf8_lossy(&o.stdout).trim().parse::<i32>().ok())
                .unwrap_or(0)
        };

        let dotfile_env_status = probe_status("/.env");
        let dotfile_git_status = probe_status("/.git/config");
        let note = if status_code == 0 {
            String::from_utf8_lossy(&head_out.stderr).trim().to_string()
        } else {
            format!("Probed {} via curl HTTP HEAD", clean)
        };

        Ok(UrlSecurityProbeResult {
            url: clean,
            is_https,
            status_code,
            headers,
            dotfile_env_status,
            dotfile_git_status,
            note,
        })
    })
    .await
    .map_err(|e| format!("Probe task join error: {}", e))?
}

#[tauri::command]
fn set_native_titlebar_theme(window: tauri::WebviewWindow, theme: String) {
    apply_windows_caption_theme(&window, theme != "light");
}

#[tauri::command]
fn open_external_url(url: String) -> Result<(), String> {
    let trimmed = url.trim();
    if !(trimmed.starts_with("https://") || trimmed.starts_with("http://")) {
        return Err("Only http:// and https:// URLs are allowed".into());
    }
    if trimmed.len() > 1024
        || trimmed
            .chars()
            .any(|c| c.is_control() || c.is_whitespace() || "&|;`$<>\"'".contains(c))
    {
        return Err("URL contains invalid characters".into());
    }

    #[cfg(target_os = "windows")]
    let status = Command::new("cmd")
        .args(["/C", "start", "", trimmed])
        .status()
        .map_err(|e| format!("Failed to open browser: {}", e))?;

    #[cfg(target_os = "macos")]
    let status = Command::new("open")
        .arg(trimmed)
        .status()
        .map_err(|e| format!("Failed to open browser: {}", e))?;

    #[cfg(all(not(target_os = "windows"), not(target_os = "macos")))]
    let status = Command::new("xdg-open")
        .arg(trimmed)
        .status()
        .map_err(|e| format!("Failed to open browser: {}", e))?;

    if status.success() {
        Ok(())
    } else {
        Err("System browser command returned non-zero status".into())
    }
}

fn is_webview_busy_error(err: &str) -> bool {
    let low = err.to_ascii_lowercase();
    low.contains("0x800700aa") || low.contains("resource is in use")
}

fn resolve_primary_webview_dir(app: &tauri::App) -> Option<PathBuf> {
    #[cfg(debug_assertions)]
    {
        if let Ok(base) = app.path().app_local_data_dir() {
            let dev_dir = base
                .parent()
                .map(|p| p.join("app.kaalon.studio-dev"))
                .unwrap_or_else(|| base.join("dev-profile"));
            let _ = fs::create_dir_all(&dev_dir);
            return Some(dev_dir);
        }
        let fallback = std::env::temp_dir().join("kaalon-dev-webview");
        let _ = fs::create_dir_all(&fallback);
        return Some(fallback);
    }
    #[cfg(not(debug_assertions))]
    {
        let _ = app;
        None
    }
}

fn build_main_window_attempt(
    app: &tauri::App,
    win_cfg: &tauri::utils::config::WindowConfig,
    data_dir: Option<&PathBuf>,
) -> tauri::Result<tauri::WebviewWindow> {
    let mut builder = tauri::WebviewWindowBuilder::from_config(app.handle(), win_cfg)?;
    if let Some(dir) = data_dir {
        builder = builder.data_directory(dir.clone());
    }
    builder.build()
}

fn create_main_window(app: &tauri::App) -> Result<tauri::WebviewWindow, Box<dyn std::error::Error>> {
    if let Some(existing) = app.get_webview_window("main") {
        apply_windows_caption_theme(&existing, true);
        let _ = existing.show();
        let _ = existing.set_focus();
        return Ok(existing);
    }

    let win_cfg = app
        .config()
        .app
        .windows
        .first()
        .cloned()
        .ok_or("Missing main window configuration")?;
    let primary_dir = resolve_primary_webview_dir(app);

    let mut last_err: Option<tauri::Error> = None;
    for attempt in 0..4 {
        match build_main_window_attempt(app, &win_cfg, primary_dir.as_ref()) {
            Ok(win) => {
                apply_windows_caption_theme(&win, true);
                let _ = win.show();
                let _ = win.set_focus();
                return Ok(win);
            }
            Err(err) => {
                let err_str = err.to_string();
                let busy = is_webview_busy_error(&err_str);
                last_err = Some(err);
                if busy && attempt < 3 {
                    std::thread::sleep(std::time::Duration::from_millis(350));
                    continue;
                }
                break;
            }
        }
    }

    if let Some(ref err) = last_err {
        if is_webview_busy_error(&err.to_string()) {
            let fallback_base = app
                .path()
                .app_local_data_dir()
                .unwrap_or_else(|_| std::env::temp_dir().join("kaalon-studio"));
            let session_dir = fallback_base
                .join("sessions")
                .join(format!("session-{}", std::process::id()));
            let _ = fs::create_dir_all(&session_dir);
            if let Ok(win) = build_main_window_attempt(app, &win_cfg, Some(&session_dir)) {
                apply_windows_caption_theme(&win, true);
                let _ = win.show();
                let _ = win.set_focus();
                return Ok(win);
            }
        }
    }

    Err(Box::new(last_err.unwrap_or_else(|| {
        tauri::Error::FailedToReceiveMessage
    })))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(server::HostServerManager::new())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            create_main_window(app)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            read_project_dir,
            write_project_dir,
            set_native_titlebar_theme,
            open_external_url,
            run_terminal_command,
            probe_url_security,
            server::start_host_server,
            server::stop_host_server,
            server::sync_host_files,
            server::get_host_server_status
        ])
        .run(tauri::generate_context!())
        .expect("error while running Kaalon desktop application");
}
