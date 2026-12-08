import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

const config = defineConfig({
  globalCss: {
    "html, body": {
      bg: "appBg",
      color: "fg",
    },
    ".dark": {
      colorScheme: "dark",
    },
    ".dark input, .dark textarea": {
      backgroundColor: "#162030",
      borderColor: "#374151",
      color: "#F9FAFB",
    },
    ".dark input::placeholder, .dark textarea::placeholder": {
      color: "#9CA3AF",
      opacity: 0.78,
    },
    ".dark input:hover:not(:disabled), .dark textarea:hover:not(:disabled)": {
      borderColor: "#4B5563",
    },
    ".dark input:focus-visible, .dark textarea:focus-visible": {
      borderColor: "#60A5FA",
      boxShadow: "0 0 0 1px #60A5FA",
      outline: "none",
    },
    ".dark input:disabled, .dark textarea:disabled": {
      backgroundColor: "#151D2B",
      color: "#6B7280",
      borderColor: "#293548",
      opacity: 0.7,
    },
    ".dark [data-scope='select'][data-part='trigger']": {
      backgroundColor: "#162030",
      borderColor: "#374151",
      color: "#F9FAFB",
    },
    ".dark [data-scope='select'][data-part='trigger']:hover": {
      borderColor: "#4B5563",
    },
    ".dark [data-scope='select'][data-part='trigger'][data-state='open'], .dark [data-scope='select'][data-part='trigger']:focus-visible":
      {
        borderColor: "#60A5FA",
        boxShadow: "0 0 0 1px #60A5FA",
      },
    ".dark [data-scope='dialog'][data-part='content'], .dark [data-scope='drawer'][data-part='content']":
      {
        backgroundColor: "#1F2937",
        borderColor: "#374151",
        borderWidth: "1px",
        color: "#F9FAFB",
        boxShadow: "0 20px 40px rgba(0, 0, 0, 0.45)",
      },
    ".dark [data-scope='menu'][data-part='content'], .dark [data-scope='select'][data-part='content'], .dark [data-scope='popover'][data-part='content']":
      {
        backgroundColor: "#273449",
        borderColor: "#374151",
        borderWidth: "1px",
        color: "#F9FAFB",
        boxShadow: "0 14px 30px rgba(0, 0, 0, 0.4)",
      },
    ".dark [data-scope='menu'][data-part='item'][data-highlighted], .dark [data-scope='select'][data-part='item'][data-highlighted]":
      {
        backgroundColor: "#32435D",
        color: "#F9FAFB",
      },
    ".dark [data-scope='select'][data-part='item'][data-state='checked']": {
      color: "#60A5FA",
    },
    ".dark [data-scope='accordion'][data-part='item-trigger']": {
      color: "#F9FAFB",
    },
    ".dark [data-scope='accordion'][data-part='item-trigger']:hover": {
      backgroundColor: "rgba(39, 52, 73, 0.55)",
    },
    ".dark [data-scope='tabs'][data-part='list']": {
      backgroundColor: "#151D2B",
      borderColor: "#374151",
    },
    ".dark [data-scope='tabs'][data-part='trigger']": {
      color: "#9CA3AF",
    },
    ".dark [data-scope='tabs'][data-part='trigger']:hover": {
      color: "#F9FAFB",
    },
    ".dark [data-scope='tabs'][data-part='trigger'][data-selected]": {
      backgroundColor: "#1F2937",
      color: "#60A5FA",
      borderColor: "#374151",
    },
    ".dark [data-scope='segment-group'][data-part='root']": {
      backgroundColor: "#151D2B",
      borderColor: "#374151",
      borderWidth: "1px",
    },
    ".dark [data-scope='segment-group'][data-part='indicator']": {
      backgroundColor: "#273449",
      boxShadow: "none",
    },
    ".dark [data-scope='segment-group'][data-part='item-text'][data-state='checked']":
      {
        color: "#60A5FA",
      },
    ".dark [data-scope='toast'][data-part='root']": {
      backgroundColor: "#273449",
      borderColor: "#374151",
      borderWidth: "1px",
      color: "#F9FAFB",
    },
    ".dark [data-scope='tooltip'][data-part='content']": {
      backgroundColor: "#273449",
      borderColor: "#374151",
      borderWidth: "1px",
      color: "#F9FAFB",
    },
    ".dark [data-scope='checkbox'][data-part='control']": {
      borderColor: "#4B5563",
      backgroundColor: "#162030",
    },
    ".dark [data-scope='checkbox'][data-part='control'][data-state='checked']": {
      borderColor: "#60A5FA",
      backgroundColor: "#3B82F6",
      color: "#F9FAFB",
    },
    ".dark [data-scope='progress'][data-part='track']": {
      backgroundColor: "#273449",
    },
    ".dark [data-scope='scroll-area'][data-part='thumb']": {
      backgroundColor: "#4B5563",
    },
    ".dark [data-scope='button']:disabled, .dark button:disabled": {
      opacity: 0.48,
    },
  },
  theme: {
    tokens: {
      colors: {
        brand: {
          50: { value: "#eef4ff" },
          100: { value: "#dce8ff" },
          400: { value: "#60A5FA" },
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
        /* Skolar layout & surface hierarchy */
        appBg: { value: { _light: "#f7f8fc", _dark: "#111827" } },
        sidebarBg: { value: { _light: "#ffffff", _dark: "#151D2B" } },
        panelBg: { value: { _light: "#ffffff", _dark: "#1F2937" } },
        elevatedBg: { value: { _light: "#ffffff", _dark: "#273449" } },
        inputBg: { value: { _light: "#ffffff", _dark: "#162030" } },
        panelBorder: { value: { _light: "#e8ebf2", _dark: "#374151" } },
        mutedText: { value: { _light: "#697586", _dark: "#9CA3AF" } },

        /* Chakra v3 built-in semantic tokens (light preserved, dark tuned to slate) */
        bg: {
          DEFAULT: { value: { _light: "{colors.white}", _dark: "#111827" } },
          subtle: { value: { _light: "{colors.gray.50}", _dark: "#273449" } },
          muted: { value: { _light: "{colors.gray.100}", _dark: "#1E293B" } },
          emphasized: {
            value: { _light: "{colors.gray.200}", _dark: "#334155" },
          },
          inverted: { value: { _light: "{colors.black}", _dark: "#F9FAFB" } },
          panel: { value: { _light: "{colors.white}", _dark: "#273449" } },
          error: {
            value: {
              _light: "{colors.red.50}",
              _dark: "rgba(239, 68, 68, 0.14)",
            },
          },
          warning: {
            value: {
              _light: "{colors.orange.50}",
              _dark: "rgba(251, 146, 60, 0.14)",
            },
          },
          success: {
            value: {
              _light: "{colors.green.50}",
              _dark: "rgba(34, 197, 94, 0.14)",
            },
          },
          info: {
            value: {
              _light: "{colors.blue.50}",
              _dark: "rgba(96, 165, 250, 0.14)",
            },
          },
        },
        fg: {
          DEFAULT: { value: { _light: "{colors.black}", _dark: "#F9FAFB" } },
          muted: { value: { _light: "{colors.gray.600}", _dark: "#9CA3AF" } },
          subtle: { value: { _light: "{colors.gray.400}", _dark: "#6B7280" } },
          inverted: { value: { _light: "{colors.gray.50}", _dark: "#111827" } },
          error: { value: { _light: "{colors.red.500}", _dark: "#FCA5A5" } },
          warning: {
            value: { _light: "{colors.orange.600}", _dark: "#FDBA74" },
          },
          success: {
            value: { _light: "{colors.green.600}", _dark: "#86EFAC" },
          },
          info: { value: { _light: "{colors.blue.600}", _dark: "#60A5FA" } },
        },
        border: {
          DEFAULT: {
            value: { _light: "{colors.gray.200}", _dark: "#374151" },
          },
          muted: { value: { _light: "{colors.gray.100}", _dark: "#2D3748" } },
          subtle: { value: { _light: "{colors.gray.50}", _dark: "#263244" } },
          emphasized: {
            value: { _light: "{colors.gray.300}", _dark: "#4B5563" },
          },
        },
        gray: {
          contrast: { value: { _light: "{colors.white}", _dark: "#F9FAFB" } },
          fg: { value: { _light: "{colors.gray.800}", _dark: "#E5E7EB" } },
          subtle: { value: { _light: "{colors.gray.100}", _dark: "#273449" } },
          muted: { value: { _light: "{colors.gray.200}", _dark: "#334155" } },
          emphasized: {
            value: { _light: "{colors.gray.300}", _dark: "#475569" },
          },
          solid: { value: { _light: "{colors.gray.900}", _dark: "#374151" } },
          focusRing: {
            value: { _light: "{colors.gray.400}", _dark: "#60A5FA" },
          },
          border: { value: { _light: "{colors.gray.200}", _dark: "#374151" } },
        },
        blue: {
          contrast: { value: { _light: "white", _dark: "#F9FAFB" } },
          fg: { value: { _light: "{colors.blue.700}", _dark: "#60A5FA" } },
          subtle: {
            value: {
              _light: "{colors.blue.100}",
              _dark: "rgba(96, 165, 250, 0.16)",
            },
          },
          muted: {
            value: {
              _light: "{colors.blue.200}",
              _dark: "rgba(96, 165, 250, 0.25)",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.blue.300}",
              _dark: "rgba(96, 165, 250, 0.35)",
            },
          },
          solid: { value: { _light: "{colors.blue.600}", _dark: "#3B82F6" } },
          focusRing: {
            value: { _light: "{colors.blue.500}", _dark: "#60A5FA" },
          },
          border: { value: { _light: "{colors.blue.500}", _dark: "#60A5FA" } },
        },
        green: {
          contrast: { value: { _light: "white", _dark: "#F9FAFB" } },
          fg: { value: { _light: "{colors.green.700}", _dark: "#86EFAC" } },
          subtle: {
            value: {
              _light: "{colors.green.100}",
              _dark: "rgba(34, 197, 94, 0.16)",
            },
          },
          muted: {
            value: {
              _light: "{colors.green.200}",
              _dark: "rgba(34, 197, 94, 0.25)",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.green.300}",
              _dark: "rgba(34, 197, 94, 0.35)",
            },
          },
          solid: { value: { _light: "{colors.green.600}", _dark: "#16A34A" } },
          focusRing: {
            value: { _light: "{colors.green.500}", _dark: "#4ADE80" },
          },
          border: { value: { _light: "{colors.green.500}", _dark: "#4ADE80" } },
        },
        orange: {
          contrast: { value: { _light: "white", _dark: "#FFFBEB" } },
          fg: { value: { _light: "{colors.orange.700}", _dark: "#FDBA74" } },
          subtle: {
            value: {
              _light: "{colors.orange.100}",
              _dark: "rgba(251, 146, 60, 0.16)",
            },
          },
          muted: {
            value: {
              _light: "{colors.orange.200}",
              _dark: "rgba(251, 146, 60, 0.25)",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.orange.300}",
              _dark: "rgba(251, 146, 60, 0.35)",
            },
          },
          solid: { value: { _light: "{colors.orange.600}", _dark: "#D97706" } },
          focusRing: {
            value: { _light: "{colors.orange.500}", _dark: "#FBBF24" },
          },
          border: {
            value: { _light: "{colors.orange.500}", _dark: "#FBBF24" },
          },
        },
        purple: {
          contrast: { value: { _light: "white", _dark: "#F9FAFB" } },
          fg: { value: { _light: "{colors.purple.700}", _dark: "#C4B5FD" } },
          subtle: {
            value: {
              _light: "{colors.purple.100}",
              _dark: "rgba(167, 139, 250, 0.16)",
            },
          },
          muted: {
            value: {
              _light: "{colors.purple.200}",
              _dark: "rgba(167, 139, 250, 0.25)",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.purple.300}",
              _dark: "rgba(167, 139, 250, 0.35)",
            },
          },
          solid: { value: { _light: "{colors.purple.600}", _dark: "#7C3AED" } },
          focusRing: {
            value: { _light: "{colors.purple.500}", _dark: "#A78BFA" },
          },
          border: {
            value: { _light: "{colors.purple.500}", _dark: "#A78BFA" },
          },
        },
        red: {
          contrast: { value: { _light: "white", _dark: "#F9FAFB" } },
          fg: { value: { _light: "{colors.red.700}", _dark: "#FCA5A5" } },
          subtle: {
            value: {
              _light: "{colors.red.100}",
              _dark: "rgba(239, 68, 68, 0.16)",
            },
          },
          muted: {
            value: {
              _light: "{colors.red.200}",
              _dark: "rgba(239, 68, 68, 0.26)",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.red.300}",
              _dark: "rgba(239, 68, 68, 0.36)",
            },
          },
          solid: { value: { _light: "{colors.red.600}", _dark: "#DC2626" } },
          focusRing: {
            value: { _light: "{colors.red.500}", _dark: "#F87171" },
          },
          border: { value: { _light: "{colors.red.500}", _dark: "#F87171" } },
        },
        teal: {
          contrast: { value: { _light: "white", _dark: "#F9FAFB" } },
          fg: { value: { _light: "{colors.teal.700}", _dark: "#5EEAD4" } },
          subtle: {
            value: {
              _light: "{colors.teal.100}",
              _dark: "rgba(45, 212, 191, 0.16)",
            },
          },
          muted: {
            value: {
              _light: "{colors.teal.200}",
              _dark: "rgba(45, 212, 191, 0.25)",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.teal.300}",
              _dark: "rgba(45, 212, 191, 0.35)",
            },
          },
          solid: { value: { _light: "{colors.teal.600}", _dark: "#0D9488" } },
          focusRing: {
            value: { _light: "{colors.teal.500}", _dark: "#2DD4BF" },
          },
          border: { value: { _light: "{colors.teal.500}", _dark: "#2DD4BF" } },
        },
        cyan: {
          contrast: { value: { _light: "white", _dark: "#F9FAFB" } },
          fg: { value: { _light: "{colors.cyan.700}", _dark: "#67E8F9" } },
          subtle: {
            value: {
              _light: "{colors.cyan.100}",
              _dark: "rgba(34, 211, 238, 0.16)",
            },
          },
          muted: {
            value: {
              _light: "{colors.cyan.200}",
              _dark: "rgba(34, 211, 238, 0.25)",
            },
          },
          emphasized: {
            value: {
              _light: "{colors.cyan.300}",
              _dark: "rgba(34, 211, 238, 0.35)",
            },
          },
          solid: { value: { _light: "{colors.cyan.600}", _dark: "#0891B2" } },
          focusRing: {
            value: { _light: "{colors.cyan.500}", _dark: "#22D3EE" },
          },
          border: { value: { _light: "{colors.cyan.500}", _dark: "#22D3EE" } },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
