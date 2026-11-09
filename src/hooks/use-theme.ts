import { useColorScheme } from 'nativewind';

/** Couleurs pour les props qui n'acceptent pas de classes Tailwind (icônes, placeholders…). */
const palette = {
  light: {
    background: '#FBF9F4',
    card: '#FFFFFF',
    text: '#26211C',
    muted: '#7A6F62',
    border: '#E2D6BF',
    primary: '#4F6B3A',
    accent: '#B8693F',
    danger: '#B4412F',
  },
  dark: {
    background: '#110F0D',
    card: '#1E1A16',
    text: '#F5F0E6',
    muted: '#A89C8C',
    border: '#3A322A',
    primary: '#A3BC80',
    accent: '#E0A47E',
    danger: '#E37865',
  },
};

export function useTheme() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  return { isDark, colors: isDark ? palette.dark : palette.light };
}
