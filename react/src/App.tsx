import { useState } from "react";
import { ConnectForm } from "./components/ConnectForm";
import { Room } from "./components/Room";
import { DataNetProvider } from "./lib/useDataNet";
import { clearConfig, loadConfig, saveConfig } from "./lib/storage";
import type { SavedConfig } from "./lib/storage";

export default function App() {
  const [config, setConfig] = useState<SavedConfig | null>(() => loadConfig());

  const connect = (next: SavedConfig) => {
    saveConfig(next);
    setConfig(next);
  };
  const leave = () => {
    clearConfig();
    setConfig(null);
  };

  if (!config) return <ConnectForm initial={null} onConnect={connect} />;
  return <DataNetProvider config={config}><Room displayName={config.displayName} onLeave={leave} /></DataNetProvider>;
}
