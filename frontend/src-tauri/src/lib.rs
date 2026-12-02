use std::{fs, path::PathBuf};
use tauri::Manager;

// <AppData>/com.hani.prisonbreakout/saves/slot_<id>.json
fn slot_path(app: &tauri::AppHandle, id: &str) -> Result<PathBuf, String> {
  // only these ids are allowed, so the frontend can never write outside the saves folder
  if !matches!(id, "auto" | "1" | "2" | "3") {
    return Err("bad slot id".into());
  }
  let dir = app
    .path()
    .app_data_dir()
    .map_err(|e| e.to_string())?
    .join("saves");
  fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
  Ok(dir.join(format!("slot_{id}.json")))
}

#[tauri::command]
fn save_slot(app: tauri::AppHandle, id: String, json: String) -> Result<(), String> {
  // refuse anything that is not valid JSON
  serde_json::from_str::<serde_json::Value>(&json).map_err(|e| e.to_string())?;
  let path = slot_path(&app, &id)?;
  // write to a temp file first, then replace: a crash mid-write can't corrupt the old save
  let tmp = path.with_extension("json.tmp");
  fs::write(&tmp, json).map_err(|e| e.to_string())?;
  fs::rename(&tmp, &path).map_err(|e| e.to_string())
}

#[tauri::command]
fn load_slot(app: tauri::AppHandle, id: String) -> Result<Option<String>, String> {
  let path = slot_path(&app, &id)?;
  if !path.exists() {
    return Ok(None);
  }
  fs::read_to_string(path).map(Some).map_err(|e| e.to_string())
}

#[tauri::command]
fn delete_slot(app: tauri::AppHandle, id: String) -> Result<(), String> {
  let path = slot_path(&app, &id)?;
  if path.exists() {
    fs::remove_file(path).map_err(|e| e.to_string())?;
  }
  Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![save_slot, load_slot, delete_slot])
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
