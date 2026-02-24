// src/constants/theme.js

export const theme = {
  colors: {
    white: '#FFFFFF',
    textDark: '#042026', // Deepest teal/near black for primary text
    primary: '#003B46', // Main app color (Buttons, active tabs, main titles)
    secondary: '#07575B', // Secondary accents, header backgrounds
    lightTeal: '#66A5AD', // Placeholder text, borders, subtle icons

    // Derived colors for UI elements not explicitly in the palette but needed for the design
    cardBackground: '#D1E5E7', // The light grey/blue used for the Sign In/Up form cards
    error: '#D9534F', // Standard red for form validation errors
    transparent: 'transparent',
  },

  typography: {
    sizes: {
      xs: 12,
      small: 14,
      medium: 16, // Standard body text & button text
      large: 20,
      xl: 26, // Screen titles (e.g., "SIGN IN")
      xxl: 32,
    },
    weights: {
      regular: '400',
      medium: '500',
      bold: 'bold',
    },
  },

  spacing: {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 30, // Used for standard card padding
    xxl: 40,
  },

  // Common reusable styles (like the card drop shadow)
  shadows: {
    card: {
      shadowColor: '#042026',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3, // For Android
    },
  },
};
