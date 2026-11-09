/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Palette organique : verts mousse, beiges lin, tons terre
        moss: {
          50: '#F3F6EE',
          100: '#E3EBD7',
          200: '#C6D6AE',
          300: '#A3BC80',
          400: '#7F9E58',
          500: '#62813F',
          600: '#4F6B3A',
          700: '#3D532D',
          800: '#2C3D21',
          900: '#1D2916',
        },
        linen: {
          50: '#FBF9F4',
          100: '#F5F0E6',
          200: '#EFE8DA',
          300: '#E2D6BF',
          400: '#CDBB98',
        },
        clay: {
          300: '#E0A47E',
          400: '#D08559',
          500: '#B8693F',
          600: '#94512F',
        },
        bark: {
          600: '#4A4036',
          700: '#3A322A',
          800: '#26211C',
          900: '#191613',
          950: '#110F0D',
        },
      },
      fontFamily: {
        sans: ['System'],
      },
    },
  },
  plugins: [],
};
