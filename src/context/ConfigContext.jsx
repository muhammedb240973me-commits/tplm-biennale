import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { EVENT_CONFIG } from "../config/eventConfig";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

const ConfigContext = createContext(null);

export function mergeEventConfig(base, override) {
  if (!override || typeof override !== "object") return base;

  return {
    ...base,
    ...override,
    assets: {
      ...base.assets,
      ...(override.assets || {}),
    },
    rocketIntro: {
      ...base.rocketIntro,
      ...(override.rocketIntro || {}),
    },
    xp: {
      ...base.xp,
      ...(override.xp || {}),
      ranks: Array.isArray(override.xp?.ranks)
        ? override.xp.ranks
        : base.xp.ranks,
    },
    features: {
      registrationOpen: true,
      ...base.features,
      ...(override.features || {}),
    },
    manifesto: {
      ...base.manifesto,
      ...(override.manifesto || {}),
      paragraphs: Array.isArray(override.manifesto?.paragraphs)
        ? override.manifesto.paragraphs
        : base.manifesto.paragraphs,
      etchedBackgroundLines: Array.isArray(override.manifesto?.etchedBackgroundLines)
        ? override.manifesto.etchedBackgroundLines
        : base.manifesto.etchedBackgroundLines,
    },
    tickerItems: Array.isArray(override.tickerItems)
      ? override.tickerItems
      : base.tickerItems,
    heroPills: Array.isArray(override.heroPills)
      ? override.heroPills
      : base.heroPills,
    programHighlights: Array.isArray(override.programHighlights)
      ? override.programHighlights
      : base.programHighlights,
    arenaModules: Array.isArray(override.arenaModules)
      ? override.arenaModules
      : base.arenaModules,
    registration: {
      ...base.registration,
      ...(override.registration || {}),
      classes: Array.isArray(override.registration?.classes)
        ? override.registration.classes
        : base.registration.classes,
      streams: Array.isArray(override.registration?.streams)
        ? override.registration.streams
        : base.registration.streams,
      // Replace sectors cleanly so deleting a sector in Admin actually removes it
      sectors:
        override.registration?.sectors &&
        typeof override.registration.sectors === "object"
          ? override.registration.sectors
          : base.registration.sectors,
    },
    sectorTargets:
      override.sectorTargets && typeof override.sectorTargets === "object"
        ? override.sectorTargets
        : base.sectorTargets || {},
  };
}

export function ConfigProvider({ children }) {
  const [config, setConfig] = useState(() => mergeEventConfig(EVENT_CONFIG, {}));
  const [rawOverride, setRawOverride] = useState({});
  const [configLoaded, setConfigLoaded] = useState(false);

  const refreshConfig = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setConfigLoaded(true);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("config_json")
        .eq("id", 1)
        .maybeSingle();

      if (!error && data?.config_json) {
        setRawOverride(data.config_json);
        setConfig(mergeEventConfig(EVENT_CONFIG, data.config_json));
      }
    } catch {
      // Fall back to static EVENT_CONFIG silently
    } finally {
      setConfigLoaded(true);
    }
  }, []);

  const applyLocalOverride = useCallback((nextOverride) => {
    setRawOverride(nextOverride || {});
    setConfig(mergeEventConfig(EVENT_CONFIG, nextOverride || {}));
  }, []);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  return (
    <ConfigContext.Provider
      value={{
        config,
        rawOverride,
        configLoaded,
        refreshConfig,
        applyLocalOverride,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
}

export function useEventConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) {
    throw new Error("useEventConfig must be used inside ConfigProvider");
  }
  return ctx;
}