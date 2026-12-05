use crate::ProjectFileEntry;
use serde::Serialize;
use std::collections::HashMap;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream, UdpSocket};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex, RwLock};
use std::thread::{self, JoinHandle};
use std::time::Duration;

#[derive(Debug, Clone, Serialize)]
pub struct HostServerStatus {
    pub running: bool,
    pub bind_host: String,
    pub port: u16,
    pub custom_domain: Option<String>,
    pub local_url: String,
    pub lan_ip: Option<String>,
    pub network_url: Option<String>,
    pub domain_url: Option<String>,
}

fn detect_lan_ip() -> Option<String> {
    let socket = UdpSocket::bind("0.0.0.0:0").ok()?;
    socket
        .connect("8.8.8.8:80")
        .or_else(|_| socket.connect("1.1.1.1:80"))
        .ok()?;
    let ip = socket.local_addr().ok()?.ip();
    if ip.is_loopback() {
        None
    } else {
        Some(ip.to_string())
    }
}

struct ServerHandle {
    running: Arc<AtomicBool>,
    files: Arc<RwLock<HashMap<String, Vec<u8>>>>,
    rev: Arc<AtomicU64>,
    bind_host: String,
    port: u16,
    lan_ip: Option<String>,
    custom_domain: Option<String>,
    thread: Option<JoinHandle<()>>,
}

pub struct HostServerManager {
    inner: Mutex<Option<ServerHandle>>,
}

impl HostServerManager {
    pub fn new() -> Self {
        Self {
            inner: Mutex::new(None),
        }
    }
}

fn content_type_for_path(path: &str) -> &'static str {
    let lower = path.to_ascii_lowercase();
    if lower.ends_with(".html") || lower.ends_with(".htm") {
        "text/html; charset=utf-8"
    } else if lower.ends_with(".css") {
        "text/css; charset=utf-8"
    } else if lower.ends_with(".js") || lower.ends_with(".mjs") {
        "application/javascript; charset=utf-8"
    } else if lower.ends_with(".json") || lower.ends_with(".kaalon") {
        "application/json; charset=utf-8"
    } else if lower.ends_with(".svg") {
        "image/svg+xml"
    } else if lower.ends_with(".png") {
        "image/png"
    } else if lower.ends_with(".jpg") || lower.ends_with(".jpeg") {
        "image/jpeg"
    } else if lower.ends_with(".webp") {
        "image/webp"
    } else if lower.ends_with(".woff2") {
        "font/woff2"
    } else if lower.ends_with(".mp4") {
        "video/mp4"
    } else if lower.ends_with(".webm") {
        "video/webm"
    } else if lower.ends_with(".mp3") {
        "audio/mpeg"
    } else {
        "application/octet-stream"
    }
}

fn sanitize_request_path(raw: &str) -> Option<String> {
    let path_only = raw.split('?').next().unwrap_or("/");
    let trimmed = path_only.trim_start_matches('/');
    let candidate = if trimmed.is_empty() { "index.html" } else { trimmed };
    if candidate.contains("..") || candidate.contains('\\') || candidate.contains('\0') {
        return None;
    }
    Some(candidate.to_string())
}

fn inject_live_reload_html(raw: &[u8], rev_str: &str) -> Vec<u8> {
    let text = String::from_utf8_lossy(raw);
    let snippet = format!(
        "<script>(function(){{var r=\"{}\";setInterval(function(){{fetch(\"/__kaalon_rev\",{{cache:\"no-store\"}}).then(function(x){{return x.text()}}).then(function(n){{if(n&&n!==r)location.reload()}}).catch(function(){{}})}},700);}})();</script>",
        rev_str
    );
    if let Some(pos) = text.rfind("</body>") {
        let mut out = String::with_capacity(text.len() + snippet.len() + 2);
        out.push_str(&text[..pos]);
        out.push_str(&snippet);
        out.push('\n');
        out.push_str(&text[pos..]);
        return out.into_bytes();
    }
    let mut out = text.into_owned();
    out.push_str(&snippet);
    out.into_bytes()
}

fn handle_client(
    mut stream: TcpStream,
    files: &Arc<RwLock<HashMap<String, Vec<u8>>>>,
    rev: &Arc<AtomicU64>,
) {
    let _ = stream.set_read_timeout(Some(Duration::from_secs(2)));
    let mut buf = [0u8; 4096];
    let n = match stream.read(&mut buf) {
        Ok(n) if n > 0 => n,
        _ => return,
    };

    let req = String::from_utf8_lossy(&buf[..n]);
    let first_line = req.lines().next().unwrap_or("");
    let mut parts = first_line.split_whitespace();
    let method = parts.next().unwrap_or("");
    let raw_target = parts.next().unwrap_or("/");

    if method != "GET" && method != "HEAD" {
        let resp = "HTTP/1.1 405 Method Not Allowed\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
        let _ = stream.write_all(resp.as_bytes());
        return;
    }

    let Some(rel_path) = sanitize_request_path(raw_target) else {
        let resp = "HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
        let _ = stream.write_all(resp.as_bytes());
        return;
    };

    if rel_path == "__kaalon_rev" {
        let rev_str = rev.load(Ordering::SeqCst).to_string();
        let header = format!(
            "HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n",
            rev_str.len()
        );
        let _ = stream.write_all(header.as_bytes());
        if method == "GET" {
            let _ = stream.write_all(rev_str.as_bytes());
        }
        return;
    }

    let guard = match files.read() {
        Ok(g) => g,
        Err(_) => return,
    };

    let resolved_key = if guard.contains_key(&rel_path) {
        Some(rel_path.clone())
    } else if !rel_path.contains('.') && guard.contains_key(&format!("{}.html", rel_path)) {
        Some(format!("{}.html", rel_path))
    } else {
        None
    };

    if let Some(key) = resolved_key {
        let raw_body = &guard[&key];
        let ctype = content_type_for_path(&key);
        let is_html = key.ends_with(".html") || key.ends_with(".htm");
        let rev_str = rev.load(Ordering::SeqCst).to_string();
        let injected = if is_html && method == "GET" {
            Some(inject_live_reload_html(raw_body, &rev_str))
        } else {
            None
        };
        let body_bytes: &[u8] = injected.as_deref().unwrap_or(raw_body);
        let header = format!(
            "HTTP/1.1 200 OK\r\nContent-Type: {}\r\nContent-Length: {}\r\nCache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n",
            ctype,
            body_bytes.len()
        );
        let _ = stream.write_all(header.as_bytes());
        if method == "GET" {
            let _ = stream.write_all(body_bytes);
        }
    } else {
        let not_found = b"404 Not Found";
        let header = format!(
            "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
            not_found.len()
        );
        let _ = stream.write_all(header.as_bytes());
        if method == "GET" {
            let _ = stream.write_all(not_found);
        }
    }
}

fn build_file_map(entries: Vec<ProjectFileEntry>) -> HashMap<String, Vec<u8>> {
    let mut map = HashMap::new();
    for entry in entries {
        if !entry.is_binary {
            map.insert(entry.path, entry.content.into_bytes());
        }
    }
    map
}

fn stop_existing(guard: &mut Option<ServerHandle>) {
    if let Some(mut handle) = guard.take() {
        handle.running.store(false, Ordering::SeqCst);
        if let Some(t) = handle.thread.take() {
            let _ = t.join();
        }
    }
}

#[tauri::command]
pub(crate) fn start_host_server(
    state: tauri::State<'_, HostServerManager>,
    bind_mode: String,
    port: u16,
    custom_domain: Option<String>,
    files: Vec<ProjectFileEntry>,
) -> Result<HostServerStatus, String> {
    if port < 1024 {
        return Err("Port must be between 1024 and 65535".into());
    }

    let bind_host = if bind_mode == "selfhost" || bind_mode == "lan" {
        "0.0.0.0".to_string()
    } else {
        "127.0.0.1".to_string()
    };
    let lan_ip = if bind_host == "0.0.0.0" {
        detect_lan_ip()
    } else {
        None
    };

    let clean_domain = custom_domain
        .map(|d| d.trim().trim_start_matches("http://").trim_start_matches("https://").trim_end_matches('/').to_string())
        .filter(|d| !d.is_empty());

    let mut guard = state
        .inner
        .lock()
        .map_err(|_| "Server lock poisoned".to_string())?;
    stop_existing(&mut guard);

    let listener = TcpListener::bind((bind_host.as_str(), port))
        .map_err(|e| format!("Could not bind {}:{}: {}", bind_host, port, e))?;
    listener
        .set_nonblocking(true)
        .map_err(|e| format!("Failed to configure listener: {}", e))?;

    let running = Arc::new(AtomicBool::new(true));
    let running_clone = Arc::clone(&running);
    let files_map = Arc::new(RwLock::new(build_file_map(files)));
    let files_clone = Arc::clone(&files_map);
    let rev = Arc::new(AtomicU64::new(1));
    let rev_clone = Arc::clone(&rev);

    let thread = thread::spawn(move || {
        while running_clone.load(Ordering::SeqCst) {
            match listener.accept() {
                Ok((stream, _)) => {
                    let f = Arc::clone(&files_clone);
                    let r = Arc::clone(&rev_clone);
                    thread::spawn(move || handle_client(stream, &f, &r));
                }
                Err(ref e) if e.kind() == std::io::ErrorKind::WouldBlock => {
                    thread::sleep(Duration::from_millis(80));
                }
                Err(_) => break,
            }
        }
    });

    let local_url = format!("http://127.0.0.1:{}", port);
    let network_url = lan_ip.as_ref().map(|ip| format!("http://{}:{}", ip, port));
    let domain_url = clean_domain.as_ref().map(|d| format!("http://{}:{}", d, port));

    *guard = Some(ServerHandle {
        running,
        files: files_map,
        rev,
        bind_host: bind_host.clone(),
        port,
        lan_ip: lan_ip.clone(),
        custom_domain: clean_domain.clone(),
        thread: Some(thread),
    });

    Ok(HostServerStatus {
        running: true,
        bind_host,
        port,
        custom_domain: clean_domain,
        local_url,
        lan_ip,
        network_url,
        domain_url,
    })
}

#[tauri::command]
pub(crate) fn sync_host_files(
    state: tauri::State<'_, HostServerManager>,
    files: Vec<ProjectFileEntry>,
) -> Result<bool, String> {
    let guard = state
        .inner
        .lock()
        .map_err(|_| "Server lock poisoned".to_string())?;
    let Some(handle) = guard.as_ref() else {
        return Ok(false);
    };
    let mut map_guard = handle
        .files
        .write()
        .map_err(|_| "Files lock poisoned".to_string())?;
    *map_guard = build_file_map(files);
    handle.rev.fetch_add(1, Ordering::SeqCst);
    Ok(true)
}

#[tauri::command]
pub(crate) fn stop_host_server(
    state: tauri::State<'_, HostServerManager>,
) -> Result<HostServerStatus, String> {
    let mut guard = state
        .inner
        .lock()
        .map_err(|_| "Server lock poisoned".to_string())?;
    stop_existing(&mut guard);

    Ok(HostServerStatus {
        running: false,
        bind_host: "127.0.0.1".into(),
        port: 4173,
        custom_domain: None,
        local_url: "http://127.0.0.1:4173".into(),
        lan_ip: detect_lan_ip(),
        network_url: None,
        domain_url: None,
    })
}

#[tauri::command]
pub(crate) fn get_host_server_status(
    state: tauri::State<'_, HostServerManager>,
) -> Result<HostServerStatus, String> {
    let guard = state
        .inner
        .lock()
        .map_err(|_| "Server lock poisoned".to_string())?;
    if let Some(handle) = guard.as_ref() {
        let local_url = format!("http://127.0.0.1:{}", handle.port);
        let network_url = handle
            .lan_ip
            .as_ref()
            .map(|ip| format!("http://{}:{}", ip, handle.port));
        let domain_url = handle
            .custom_domain
            .as_ref()
            .map(|d| format!("http://{}:{}", d, handle.port));
        Ok(HostServerStatus {
            running: handle.running.load(Ordering::SeqCst),
            bind_host: handle.bind_host.clone(),
            port: handle.port,
            custom_domain: handle.custom_domain.clone(),
            local_url,
            lan_ip: handle.lan_ip.clone(),
            network_url,
            domain_url,
        })
    } else {
        Ok(HostServerStatus {
            running: false,
            bind_host: "127.0.0.1".into(),
            port: 4173,
            custom_domain: None,
            local_url: "http://127.0.0.1:4173".into(),
            lan_ip: detect_lan_ip(),
            network_url: None,
            domain_url: None,
        })
    }
}
