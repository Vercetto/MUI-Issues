// Tema inspirado en el estilo de mui.com: azul brillante, grises fríos,
// tipografía IBM Plex Sans, tarjetas con borde fino y modo oscuro casi negro.

import { alpha, createTheme } from "@mui/material/styles";

export const blue = {
  50: "#F0F7FF",
  100: "#CEE5FD",
  200: "#9CCCFC",
  300: "#55A6F6",
  400: "#0A84FF",
  500: "#0073E6",
  600: "#0059B3",
  700: "#004C99",
  800: "#003A75",
  900: "#002952",
};

export const grey = {
  50: "#F3F6F9",
  100: "#E5EAF2",
  200: "#DAE2ED",
  300: "#C7D0DD",
  400: "#B0B8C4",
  500: "#9DA8B7",
  600: "#6B7A90",
  700: "#434D5B",
  800: "#303740",
  900: "#1C2025",
};

export const dark = {
  background: "#0B0D0E",
  paper: "#0F1214",
  border: "#1F262E",
};

// Colores de las series de los gráficos
export const chartColors = {
  created: blue[400],
  closed: "#A06FF5",
  open: blue[400],
};

const fontFamily = [
  '"IBM Plex Sans"',
  "-apple-system",
  "BlinkMacSystemFont",
  '"Segoe UI"',
  "Roboto",
  "sans-serif",
].join(",");

export const theme = createTheme({
  // Variables CSS + selector de clase: permite cambiar entre claro/oscuro sin parpadeo
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { light: blue[300], main: blue[500], dark: blue[700], contrastText: "#fff" },
        secondary: { main: "#7C4DDB" },
        grey,
        divider: grey[100],
        background: { default: "#FFFFFF", paper: "#FFFFFF" },
        text: { primary: grey[900], secondary: grey[700] },
        success: { main: "#1AA251" },
      },
    },
    dark: {
      palette: {
        primary: { light: blue[200], main: blue[400], dark: blue[700], contrastText: "#fff" },
        secondary: { main: "#A06FF5" },
        grey,
        divider: dark.border,
        background: { default: dark.background, paper: dark.paper },
        text: { primary: "#FFFFFF", secondary: grey[400] },
        success: { main: "#3DD178" },
      },
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily,
    h1: { fontSize: "clamp(2.25rem, 1.5rem + 3vw, 3.5rem)", fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.02em" },
    h4: { fontSize: "1.75rem", fontWeight: 600, letterSpacing: "-0.01em" },
    h5: { fontSize: "1.25rem", fontWeight: 600 },
    h6: { fontSize: "1.0625rem", fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    overline: { fontWeight: 700, letterSpacing: "0.1em" },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { WebkitFontSmoothing: "antialiased" },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: "none" },
      },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: (theme.vars ?? theme).palette.divider,
          background: `linear-gradient(180deg, ${grey[50]} 0%, #FFFFFF 100%)`,
          boxShadow: `0 1px 2px ${alpha(grey[200], 0.6)}`,
          ...theme.applyStyles("dark", {
            background: `linear-gradient(180deg, ${alpha(grey[900], 0.5)} 0%, ${dark.paper} 100%)`,
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.6)",
          }),
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 10,
          border: `1px solid ${(theme.vars ?? theme).palette.divider}`,
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 8 },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: alpha("#FFFFFF", 0.8),
          backdropFilter: "blur(8px)",
          borderBottom: `1px solid ${(theme.vars ?? theme).palette.divider}`,
          color: (theme.vars ?? theme).palette.text.primary,
          boxShadow: "none",
          ...theme.applyStyles("dark", {
            backgroundColor: alpha(dark.background, 0.8),
          }),
        }),
      },
    },
  },
});
