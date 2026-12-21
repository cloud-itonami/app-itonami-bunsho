mod awai_apps;
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .runtime(tauri_runtime_wry::Wry::default())
        .plugin(tauri::plugin::Builder::<tauri::DynRuntime, ()>::new("awai-shell").setup(|_app, _api| {
            #[cfg(target_os = "android")]
            {
                use tauri::Manager;
                let apps = _api.register_android_plugin("network.awai.shell", "AwaiAppsPlugin")?;
                _app.manage(awai_apps::AwaiApps(apps));
            }
            Ok(())
        }).build())
        .invoke_handler(tauri::generate_handler![awai_apps::awai_open_object, awai_apps::awai_pick_person, awai_apps::awai_incoming_object])
        .run(tauri::generate_context!())
        .expect("Bunsho initialization failed");
}
