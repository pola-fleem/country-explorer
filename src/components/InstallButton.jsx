import { useEffect, useState } from "react";

export default function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const installed = window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone;
    if (installed) return undefined;

    const onBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!installPrompt) return null;

  const install = async () => {
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <button type="button" onClick={install} className="press shrink-0 whitespace-nowrap rounded-lg bg-accent px-2 py-2 text-xs font-semibold text-white hover:bg-accent/90 min-[380px]:px-2.5 min-[380px]:text-[13px] sm:px-3 sm:py-2 sm:text-sm">
      Install app
    </button>
  );
}
