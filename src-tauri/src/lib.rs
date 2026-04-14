// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

use tauri_plugin_shell::ShellExt;

#[tauri::command]
async fn call_java_bridge(app: tauri::AppHandle, command: String, args: Vec<String>) -> Result<String, String> {
    let sidecar = app.shell().sidecar("java-bridge").map_err(|e| e.to_string())?;
    let (mut rx, _child) = sidecar
        .args(&[command])
        .args(args)
        .spawn()
        .map_err(|e| e.to_string())?;

    let mut output = String::new();
    while let Some(event) = rx.recv().await {
        if let tauri_plugin_shell::process::CommandEvent::Stdout(line) = event {
            output.push_str(&String::from_utf8_lossy(&line));
        }
    }
    Ok(output.trim().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![greet, call_java_bridge])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
