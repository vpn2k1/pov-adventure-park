import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { Key } from '@/i18n/locales';
import type { Family } from '../../reference-engine/src/engine';
import catalog from '../../levels/catalog.json';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export type Gradient = readonly [string, string];

export const colors = {
  bg: '#071E2C', bgDeep: '#041420', panel: '#123649', panelHi: '#1B4A62', border: '#2F6179',
  text: '#F4FBFF', muted: '#A5C7D3', accent: '#40D8E2', warn: '#FFC66D', danger: '#FF8C85',
  green: '#7AE5AA', gold: '#FFD05A', onAccent: '#06222F', scrim: '#05202CD9', hudBg: '#08283BC4',
  dangerBg: '#7C2E28E8',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;
export const minTouch = 48;

/** Baloo 2 đã nạp ở _layout (phủ đủ glyph tiếng Việt; Fredoka thiếu 102/134 chữ có dấu nên bị thay bằng font hệ thống); đặt cả fontFamily lẫn fontWeight: fontFamily chọn file Baloo 2, fontWeight để glyph CJK rơi về font hệ thống cùng độ đậm (nếu thiếu thì chữ Nhật/Trung/Hàn bị mảnh). */
export const fonts = { regular: 'Baloo2_400Regular', semi: 'Baloo2_600SemiBold', bold: 'Baloo2_700Bold' } as const;
export const typography = {
  display: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 38, lineHeight: 44 },
  title: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 22, lineHeight: 28 },
  label: { fontFamily: fonts.semi, fontWeight: '600', fontSize: 14, lineHeight: 18 },
  body: { fontFamily: fonts.regular, fontWeight: '400', fontSize: 16, lineHeight: 23 },
  caption: { fontFamily: fonts.regular, fontWeight: '400', fontSize: 13, lineHeight: 18 },
  button: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 17, lineHeight: 22 },
  huge: { fontFamily: fonts.bold, fontWeight: '700', fontSize: 96, lineHeight: 108 },
} as const;

export const shadows = {
  card: { shadowColor: '#000', shadowOpacity: 0.28, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  button: { shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
} as const;

export const buttonGradients = {
  primary: ['#44DCE4', '#1E9FD6'] as Gradient,
  secondary: ['#1B4A62', '#123649'] as Gradient,
  danger: ['#FF8C85', '#D9524B'] as Gradient,
};

export type World = 'water' | 'theme' | 'mountain';
// Gradient đủ tối để chữ trắng đạt tương phản đọc được.
export const worldGradients: Record<World, Gradient> = {
  water: ['#1B93CB', '#0D5CA3'],
  theme: ['#E8604C', '#A8287A'],
  mountain: ['#6F89B5', '#3B4D79'],
};
/** Khoá i18n tên world; dịch ở nơi gọi (theme không phải hook). */
export const worldKeys = { water: 'world.water', theme: 'world.theme', mountain: 'world.mountain' } as const satisfies Record<World, Key>;
export const familyIcons: Record<Family, IconName> = { slide: 'water', rail: 'train', raft: 'boat', ice: 'snow', fall: 'arrow-down-circle' };

const worldById = new Map<string, World>(catalog.levels.map(l => [l.id, l.world as World] as const));
export const worldOf = (levelId: string): World => worldById.get(levelId) ?? 'water';

/** Ảnh banner/hero render từ Blender (tools/blender/art.py). */
export const worldArt: Record<World, number> = {
  water: require('../../assets/art/water.webp'),
  theme: require('../../assets/art/theme.webp'),
  mountain: require('../../assets/art/mountain.webp'),
};
export const heroArt: number = require('../../assets/art/hero.webp');
