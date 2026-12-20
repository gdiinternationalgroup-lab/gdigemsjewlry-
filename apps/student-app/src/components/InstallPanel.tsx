"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, WifiOff } from "lucide-react";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export function InstallPanel() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [offline, setOffline] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    const available = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPrompt); };
    const complete = () => { setInstalled(true); setPrompt(null); };
    let hadController = Boolean(navigator.serviceWorker?.controller);
    const changed = () => {
      if (hadController) setMessage("An app update is ready. Reload when convenient.");
      hadController = true;
    };
    navigator.serviceWorker?.addEventListener("controllerchange", changed);
    update(); setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    window.addEventListener("online", update); window.addEventListener("offline", update);
    window.addEventListener("beforeinstallprompt", available); window.addEventListener("appinstalled", complete);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); window.removeEventListener("beforeinstallprompt", available); window.removeEventListener("appinstalled", complete); navigator.serviceWorker?.removeEventListener("controllerchange", changed); };
  }, []);
  async function install() {
    if (!prompt) return;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setPrompt(null);
      if (choice.outcome === "dismissed") setMessage("You can continue in your browser and install later.");
    } catch { setPrompt(null); setMessage("Installation was unavailable. Continue in your browser."); }
  }
  return <>
    {offline && <div className="offline-banner" role="status"><WifiOff size={17} /> You appear to be offline. Student records and updates require a connection.</div>}
    <div className="install-panel"><span className="install-icon"><Smartphone size={19} /></span><div><strong>{installed ? "GDI Student installed" : "Take GDI with you"}</strong><p>{installed ? "You’re using the standalone app." : "Open in your browser, or add GDI Student to your home screen."}</p><details><summary>Installation help</summary><p>Android: use the install button when available, or your browser menu’s install option. iPhone: in Safari, tap Share, then Add to Home Screen. No APK is available yet.</p></details>{message && <p role="status">{message}</p>}</div>{!installed && prompt && <button className="glass-blue install-button" onClick={() => void install()}><Download size={16} /> Install app</button>}</div>
  </>;
}
