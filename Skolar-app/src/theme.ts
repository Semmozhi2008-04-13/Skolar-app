import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: "#eef4ff" },
          100: { value: "#dce8ff" },
          500: { value: "#4263eb" },
          600: { value: "#3451c6" },
          700: { value: "#293f9c" },
        },
      },
      fonts: {
        heading: { value: "Inter, ui-sans-serif, system-ui, sans-serif" },
        body: { value: "Inter, ui-sans-serif, system-ui, sans-serif" },
      },
    },
    semanticTokens: {
      colors: {
        appBg: { value: { _light: "#f7f8fc", _dark: "#101522" } },
        panelBg: { value: { _light: "#ffffff", _dark: "#171f2e" } },
        panelBorder: { value: { _light: "#e8ebf2", _dark: "#293447" } },
        mutedText: { value: { _light: "#697586", _dark: "#a6b0c0" } },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
