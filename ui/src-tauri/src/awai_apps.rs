// Cross-app jumps over the Awai Shell (codex:awai-apps-ui-osdk): the Android AwaiAppsPlugin sends
// explicit intents to network.awai.<wamei> with an object type and an opaque key only.
#[cfg(target_os = "android")]
pub struct AwaiApps(pub tauri::plugin::PluginHandle<tauri::DynRuntime>);

const APPS: [&str; 8] = ["yotei", "renrakusaki", "hozon", "chosei", "memo", "bunsho", "yoro", "ongaku"];
fn valid(app: &str, object_type: &str, primary_key: &str) -> bool {
    APPS.contains(&app)
        && (1..=64).contains(&object_type.len())
        && object_type.chars().next().is_some_and(|c| c.is_ascii_uppercase())
        && object_type.chars().all(|c| c.is_ascii_alphanumeric())
        && (1..=128).contains(&primary_key.len())
        && primary_key.chars().next().is_some_and(|c| c.is_ascii_alphanumeric())
        && primary_key.chars().all(|c| c.is_ascii_alphanumeric() || "_.:-".contains(c))
}

#[tauri::command]
pub async fn awai_open_object(_app: tauri::AppHandle, app: String, object_type: String, primary_key: String, draft: Option<String>) -> Result<(), String> {
    if !valid(&app, &object_type, &primary_key) { return Err("refused".into()); }
    if let Some(d) = &draft {
        let ok = d.len() <= 4096 && serde_json::from_str::<serde_json::Map<String, serde_json::Value>>(d).is_ok_and(|m| m.len() <= 32 && m.values().all(|v| v.is_string() || v.is_number() || v.is_boolean()));
        if !ok { return Err("refused".into()); }
    }
    #[cfg(target_os = "android")]
    {
        use tauri::Manager;
        let _: serde_json::Value = _app.state::<AwaiApps>().0
            .run_mobile_plugin_async("openObject", serde_json::json!({"app": app, "objectType": object_type, "primaryKey": primary_key, "draft": draft}))
            .await.map_err(|e| if e.to_string().contains("not-installed") { "not-installed".to_string() } else { "refused".to_string() })?;
        return Ok(());
    }
    #[cfg(not(target_os = "android"))]
    Err("no-host".into())
}

#[tauri::command]
pub async fn awai_pick_person(_app: tauri::AppHandle) -> Result<serde_json::Value, String> {
    #[cfg(target_os = "android")]
    {
        use tauri::Manager;
        return _app.state::<AwaiApps>().0.run_mobile_plugin_async("pickPerson", serde_json::json!({})).await
            .map_err(|e| if e.to_string().contains("not-installed") { "not-installed".to_string() } else { "cancelled".to_string() });
    }
    #[cfg(not(target_os = "android"))]
    Err("no-host".into())
}

#[tauri::command]
pub async fn awai_incoming_object(_app: tauri::AppHandle) -> Result<serde_json::Value, String> {
    #[cfg(target_os = "android")]
    {
        use tauri::Manager;
        return _app.state::<AwaiApps>().0.run_mobile_plugin_async("incomingObject", serde_json::json!({})).await.map_err(|_| "unavailable".to_string());
    }
    #[cfg(not(target_os = "android"))]
    Ok(serde_json::Value::Null)
}
