// Microsoft 365 Copilot Design Tokens - Light Theme
export const copilotTokens = {
  // Typography
  typography: {
    fontFamily: {
      primary: '"Segoe UI", -apple-system, BlinkMacSystemFont, "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif',
      code: '"Consolas", "Monaco", "Courier New", monospace'
    },
    fontSize: {
      xs: '12px',
      sm: '13px',
      base: '14px',
      md: '15px',
      lg: '16px',
      xl: '18px',
      '2xl': '20px',
      '3xl': '24px'
    },
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75
    }
  },

  // Colors - Light Theme
  colors: {
    // Background colors
    background: {
      primary: '#FFFFFF',           // Pure white for cards
      secondary: '#F5F5F5',         // Light gray for main chat area
      tertiary: '#FAFAFA',          // Slightly lighter gray
      sidebar: '#F3F2F1',           // Light sidebar (Copilot uses light sidebar in light mode)
      hover: '#F3F2F1'              // Hover state background
    },
    
    // Text colors
    text: {
      primary: '#242424',           // Main text (dark gray/black)
      secondary: '#605E5C',         // Secondary text (medium gray)
      tertiary: '#8A8886',          // Tertiary text (light gray)
      disabled: '#C8C6C4',          // Disabled text
      inverse: '#FFFFFF'            // White text for dark backgrounds
    },
    
    // Message bubble colors
    message: {
      user: {
        background: '#E1DFDD',      // Very subtle gray (NOT blue like current)
        text: '#242424',
        border: 'transparent'
      },
      bot: {
        background: '#FFFFFF',      // White card
        text: '#242424',
        border: '#E1DFDD'           // Subtle border
      }
    },
    
    // Border colors
    border: {
      subtle: '#EDEBE9',            // Very light border
      default: '#E1DFDD',           // Default border
      strong: '#C8C6C4'             // Strong border
    },
    
    // Accent colors
    accent: {
      primary: '#0078D4',           // Microsoft blue
      hover: '#106EBE',             // Darker blue on hover
      active: '#005A9E'             // Active state
    },
    
    // Status colors
    status: {
      online: '#92C353',            // Green
      success: '#107C10',           
      warning: '#FFB900',           
      error: '#D13438'              
    }
  },

  // Spacing (8px base unit)
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    base: '16px',
    lg: '20px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '40px',
    '4xl': '48px'
  },

  // Border radius
  borderRadius: {
    none: '0',
    sm: '4px',
    md: '8px',
    lg: '12px',
    full: '9999px'
  },

  // Shadows
  shadows: {
    none: 'none',
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
  },

  // Transitions
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    base: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)'
  },

  // Message specific spacing
  message: {
    padding: {
      user: '10px 16px',            // Compact padding for user messages
      bot: '20px 24px'              // Generous padding for bot messages
    },
    maxWidth: {
      user: '75%',                  // User messages don't take full width
      bot: '100%'                   // Bot messages can use full width
    },
    gap: '16px'                     // Gap between consecutive messages
  },

  // Layout
  layout: {
    sidebarWidth: '280px',
    headerHeight: '60px',
    chatMaxWidth: '1200px'
  }
};

// Helper function to access nested tokens
export const getToken = (path) => {
  return path.split('.').reduce((obj, key) => obj?.[key], copilotTokens);
};

export default copilotTokens;
