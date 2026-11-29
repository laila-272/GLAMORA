import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { getSettings } from "../Services/settingsService.js";

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [settingsError, setSettingsError] = useState(null);

  const [language, setLanguage] = useState(
    localStorage.getItem("glamora-language") || "en",
  );

  const fetchSettings = useCallback(async () => {
    try {
      setLoadingSettings(true);
      setSettingsError(null);

      const data = await getSettings();
      setSettings(data);
    } catch (error) {
      console.error("Failed to fetch store settings:", error);
      setSettingsError(error);
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings, language]);

  useEffect(() => {
    const checkLanguage = () => {
      const currentLanguage = localStorage.getItem("glamora-language") || "en";

      setLanguage(currentLanguage);
    };

    window.addEventListener("storage", checkLanguage);
    window.addEventListener("languageChanged", checkLanguage);

    return () => {
      window.removeEventListener("storage", checkLanguage);
      window.removeEventListener("languageChanged", checkLanguage);
    };
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loadingSettings,
        settingsError,
        refreshSettings: fetchSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }

  return context;
}
