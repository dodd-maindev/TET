#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(target_os = "windows")]
#[no_mangle]
pub static NvOptimusEnablement: u32 = 0x0000_0001;

#[cfg(target_os = "windows")]
#[no_mangle]
pub static AmdPowerXpressRequestHighPerformance: i32 = 1;

/// Configures dedicated-GPU WebView2/driver flags and starts the Tauri v2 desktop window.
fn main() {
    #[cfg(target_os = "windows")]
    std::env::set_var(
        "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS",
        "--force_high_performance_gpu --ignore-gpu-blocklist --enable-gpu-rasterization --autoplay-policy=no-user-gesture-required",
    );

    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running Tet Doan Vien 3D");
}
