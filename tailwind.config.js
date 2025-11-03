/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Define your custom brand colors
        primary: {
          DEFAULT: '#8bc548', // Primary color for sections, buttons, accents
          'light': '#a8d975', // Lighter shade if needed, e.g., for background on hover
          'dark': '#6a9c33',  // Darker shade if needed
        },
        secondary: {
          DEFAULT: '#f1f7f1', // Background color
          'dark': '#e0e6e0',  // Slightly darker for borders/dividers
        },
        // You might want to keep some gray shades if you still use them
        // For example, if gray-800 is now primary-dark
        gray: {
          '50': '#f9fafb', // Or whatever default gray-50 is
          '100': '#f3f4f6',
          '200': '#e5e7eb',
          '300': '#d1d5db',
          // etc.
          '600': '#4b5563', // Example if you want to keep some standard grays
          '800': '#1f2937', // Example if you want to keep some standard grays
        }
      },
      fontFamily: {
        // Define your custom font family
        sans: ['"Open Sans"', 'sans-serif'], // Sets Open Sans as the default sans-serif font
      },
    },
  },
  plugins: [],
}