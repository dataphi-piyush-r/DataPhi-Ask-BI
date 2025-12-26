export default {
  darkMode: "class", // Manual dark mode
  
  theme: {
    extend: {
      // NEW: Set Google Sans as the default font family
      fontFamily: {
        sans: [
          '"Google Sans Flex"',
          '"Google Sans"',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif'
        ],
      },
      
      // NEW: Optional - Add font size scale for better readability
      fontSize: {
        'xs': ['12px', { lineHeight: '1.5' }],
        'sm': ['14px', { lineHeight: '1.6' }],
        'base': ['15px', { lineHeight: '1.7' }], // Up from 16px
        'lg': ['17px', { lineHeight: '1.7' }],
        'xl': ['20px', { lineHeight: '1.6' }],
        '2xl': ['24px', { lineHeight: '1.5' }],
      },
    },
  },
  
  // NEW: Ensure plugins don't override fonts
  plugins: [],
};
