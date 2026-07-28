// Цвета взяты из макетов, которые мы согласовали в чате.
// Меняй смело — это единственное место, откуда цвета расходятся по всему приложению.
export const colors = {
  bg: '#FAFAF8',
  surface1: '#F1F0EC',
  surface2: '#FFFFFF',

  textPrimary: '#1A1A18',
  textSecondary: '#6B6A66',
  textMuted: '#9B9A95',

  border: '#E5E3DC',
  borderStrong: '#D3D1C7',

  accent: '#1D9E75',
  accentBg: '#E1F5EE',
  accentDark: '#0F6E56',

  danger: '#E24B4A',
  dangerDark: '#A32D2D',

  blueBg: '#E6F1FB',
  blueDark: '#0C447C',

  purpleBg: '#EEEDFE',
  purpleDark: '#3C3489',

  amberBg: '#FAEEDA',
  amberDark: '#854F0B',
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
};

// Палитра стикеров календаря — пользователь выбирает цвет для заметки
// (СПА, бассейн, кардио и т.д.), тренировка по умолчанию зелёная.
export const stickerColors = [
  { c: colors.accent, n: 'Тренировка' },
  { c: '#378ADD', n: 'Бассейн' },
  { c: '#7F77DD', n: 'СПА' },
  { c: '#EF9F27', n: 'Кардио' },
  { c: '#D4537E', n: 'Другое' },
];
