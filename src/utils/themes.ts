import {
  ColorMode,
  PatternThemeId,
  SolidThemeId,
  ThemeCategory,
  ThemeId,
} from '../types/assignment';

export interface ThemeTokens {
  primary: string;
  primaryHover: string;
  onPrimary: string;
  primaryText: string;
  soft: string;
  softText: string;
  bg: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  divider: string;
  text: string;
  textMuted: string;
  patternImage: string;
  patternSize: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  category: ThemeCategory;
  name: string;
  description?: string;
  patternLabel?: string;
  swatchHex: string;
  patternAccentHex?: string;
  light: ThemeTokens;
  dark: ThemeTokens;
}

export const DEFAULT_THEME_ID: SolidThemeId = 'lavender';
export const DEFAULT_PATTERN_THEME_ID: PatternThemeId = 'strawberry-milk';
export const DEFAULT_COLOR_MODE: ColorMode = 'light';

function svgDataUrl(svg: string): string {
  const compact = svg.replace(/\s+/g, ' ').trim();
  return `url("data:image/svg+xml,${encodeURIComponent(compact)}")`;
}

// Staggered dot pattern (clean 70%, cute 30%)
function makeDotPattern(color: string, opacity: number): { image: string; size: string } {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <circle cx="12" cy="12" r="2.6" fill="${color}" fill-opacity="${opacity}"/>
    <circle cx="36" cy="36" r="2.6" fill="${color}" fill-opacity="${opacity}"/>
  </svg>`;
  return { image: svgDataUrl(svg), size: '48px 48px' };
}

// Staggered single-color star pattern
function makeStarPattern(color: string, opacity: number): { image: string; size: string } {
  const star1 = 'M16 10.6 L17.45 14.05 L21.2 14.38 L18.35 16.82 L19.22 20.5 L16 18.54 L12.78 20.5 L13.65 16.82 L10.8 14.38 L14.55 14.05 Z';
  const star2 = 'M48 42.6 L49.45 46.05 L53.2 46.38 L50.35 48.82 L51.22 52.5 L48 50.54 L44.78 52.5 L45.65 48.82 L42.8 46.38 L46.55 46.05 Z';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <path d="${star1}" fill="${color}" fill-opacity="${opacity}"/>
    <path d="${star2}" fill="${color}" fill-opacity="${opacity}"/>
  </svg>`;
  return { image: svgDataUrl(svg), size: '64px 64px' };
}

// Minimal flat cat silhouette + cat paw pattern for Lavender Cat
function makeLavenderCatPattern(
  catColor: string,
  pawColor: string,
  dotColor: string,
  opacityScale: number
): { image: string; size: string } {
  const catOpacity = (0.72 * opacityScale).toFixed(2);
  const pawOpacity = (0.34 * opacityScale).toFixed(2);
  const dotOpacity = (0.45 * opacityScale).toFixed(2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <g transform="translate(15, 15)" fill="${catColor}" fill-opacity="${catOpacity}">
      <path d="M2.2 6.8 L1.8 1.6 C1.7 1.1 2.3 0.8 2.7 1.1 L6.1 3.7 C7.1 3.4 8.2 3.4 9.2 3.7 L12.6 1.1 C13 0.8 13.6 1.1 13.5 1.6 L13.1 6.8 C13.7 7.6 14 8.6 14 9.6 C14 12.6 11.2 14.6 7.65 14.6 C4.1 14.6 1.3 12.6 1.3 9.6 C1.3 8.6 1.6 7.6 2.2 6.8 Z"/>
    </g>
    <g transform="translate(63, 63)" fill="${pawColor}" fill-opacity="${pawOpacity}">
      <ellipse cx="4.2" cy="4.4" rx="1.2" ry="1.6"/>
      <ellipse cx="7.5" cy="3.3" rx="1.2" ry="1.6"/>
      <ellipse cx="10.8" cy="4.4" rx="1.2" ry="1.6"/>
      <ellipse cx="2.5" cy="7.4" rx="1.05" ry="1.35" transform="rotate(-18 2.5 7.4)"/>
      <path d="M7.5 6.4 C5.4 6.4 3.9 7.9 3.9 9.6 C3.9 10.8 4.9 11.7 6.1 11.7 C6.6 11.7 7.1 11.5 7.5 11.5 C7.9 11.5 8.4 11.7 8.9 11.7 C10.1 11.7 11.1 10.8 11.1 9.6 C11.1 7.9 9.6 6.4 7.5 6.4 Z"/>
    </g>
    <circle cx="71" cy="23" r="1.9" fill="${dotColor}" fill-opacity="${dotOpacity}"/>
    <circle cx="23" cy="71" r="1.9" fill="${dotColor}" fill-opacity="${dotOpacity}"/>
  </svg>`;
  return { image: svgDataUrl(svg), size: '96px 96px' };
}

// Subtle diary pattern: small pink dots + tiny flat strawberry & star motif
function makeStrawberryMilkPattern(
  berryColor: string,
  leafColor: string,
  dotColor: string,
  starColor: string,
  opacityScale: number
): { image: string; size: string } {
  const berryOpacity = (0.62 * opacityScale).toFixed(2);
  const dotOpacity = (0.55 * opacityScale).toFixed(2);
  const starOpacity = (0.72 * opacityScale).toFixed(2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <circle cx="72" cy="24" r="2.2" fill="${dotColor}" fill-opacity="${dotOpacity}"/>
    <circle cx="24" cy="72" r="2.2" fill="${dotColor}" fill-opacity="${dotOpacity}"/>
    <path d="M72 65.8 L73.25 68.85 L76.5 69.15 L74.05 71.3 L74.8 74.5 L72 72.78 L69.2 74.5 L69.95 71.3 L67.5 69.15 L70.75 68.85 Z" fill="${starColor}" fill-opacity="${starOpacity}"/>
    <g transform="translate(17, 15)" fill-opacity="${berryOpacity}">
      <path d="M7 4.2 C4.2 4.2 2.4 6.2 2.9 9.1 C3.4 12.1 5.8 14.3 7 14.7 C8.2 14.3 10.6 12.1 11.1 9.1 C11.6 6.2 9.8 4.2 7 4.2 Z" fill="${berryColor}"/>
      <path d="M4.2 4.5 C5.2 2.7 6.3 2.5 7 3.7 C7.7 2.5 8.8 2.7 9.8 4.5 C8.6 4.7 7.6 4.5 7 4.2 C6.4 4.5 5.4 4.7 4.2 4.5 Z" fill="${leafColor}"/>
      <circle cx="5.6" cy="8.2" r="0.55" fill="#FFF8FA"/>
      <circle cx="8.4" cy="8.2" r="0.55" fill="#FFF8FA"/>
      <circle cx="7" cy="11" r="0.55" fill="#FFF8FA"/>
    </g>
  </svg>`;
  return { image: svgDataUrl(svg), size: '96px 96px' };
}

const NO_PATTERN = { patternImage: 'none', patternSize: 'auto' };

export const SOLID_THEMES: ThemeDefinition[] = [
  {
    id: 'mint',
    category: 'solid',
    name: '민트',
    swatchHex: '#66B7A3',
    light: {
      primary: '#66B7A3',
      primaryHover: '#53A591',
      onPrimary: '#17302A',
      primaryText: '#2A7A67',
      soft: '#E7F6F2',
      softText: '#216353',
      bg: '#F4FAF8',
      surface: '#FFFFFF',
      surfaceMuted: '#EFF7F5',
      border: '#D8ECE6',
      divider: '#E8F3EF',
      text: '#222D2A',
      textMuted: '#5B6D68',
      ...NO_PATTERN,
    },
    dark: {
      primary: '#66B7A3',
      primaryHover: '#77C5B2',
      onPrimary: '#122621',
      primaryText: '#7ED4BF',
      soft: '#1C302B',
      softText: '#92DFCC',
      bg: '#101514',
      surface: '#18201E',
      surfaceMuted: '#202A27',
      border: '#2A3935',
      divider: '#23302C',
      text: '#EDF5F3',
      textMuted: '#9CB3AD',
      ...NO_PATTERN,
    },
  },
  {
    id: 'sky',
    category: 'solid',
    name: '스카이블루',
    swatchHex: '#76ADE7',
    light: {
      primary: '#76ADE7',
      primaryHover: '#5E9BDD',
      onPrimary: '#152A40',
      primaryText: '#2968AA',
      soft: '#EBF4FD',
      softText: '#21568F',
      bg: '#F4F9FE',
      surface: '#FFFFFF',
      surfaceMuted: '#EFF6FD',
      border: '#D9E8F8',
      divider: '#E8F1FB',
      text: '#212A36',
      textMuted: '#5C6B7D',
      ...NO_PATTERN,
    },
    dark: {
      primary: '#76ADE7',
      primaryHover: '#8ABBF0',
      onPrimary: '#112233',
      primaryText: '#8EC1F5',
      soft: '#1A293B',
      softText: '#A4CEFA',
      bg: '#10141A',
      surface: '#181F29',
      surfaceMuted: '#202936',
      border: '#2A3647',
      divider: '#232D3C',
      text: '#EEF4FA',
      textMuted: '#9EB0C5',
      ...NO_PATTERN,
    },
  },
  {
    id: 'pink',
    category: 'solid',
    name: '핑크',
    swatchHex: '#E996B0',
    light: {
      primary: '#E996B0',
      primaryHover: '#DF809E',
      onPrimary: '#3A1924',
      primaryText: '#A84263',
      soft: '#FCEEF3',
      softText: '#8E3552',
      bg: '#FEF6F9',
      surface: '#FFFFFF',
      surfaceMuted: '#FDF1F5',
      border: '#F5DBE4',
      divider: '#FAEAF0',
      text: '#2E2227',
      textMuted: '#6E5B63',
      ...NO_PATTERN,
    },
    dark: {
      primary: '#E996B0',
      primaryHover: '#F0A8BF',
      onPrimary: '#30141E',
      primaryText: '#F2ACC2',
      soft: '#301F27',
      softText: '#F7C2D2',
      bg: '#161114',
      surface: '#20191D',
      surfaceMuted: '#292026',
      border: '#3B2D35',
      divider: '#30242B',
      text: '#F8EFF3',
      textMuted: '#BFA9B2',
      ...NO_PATTERN,
    },
  },
  {
    id: 'lavender',
    category: 'solid',
    name: '라벤더',
    swatchHex: '#A595D8',
    light: {
      primary: '#A595D8',
      primaryHover: '#9280CD',
      onPrimary: '#241D3D',
      primaryText: '#624EBD',
      soft: '#F0EDFC',
      softText: '#513EA5',
      bg: '#F9F8FE',
      surface: '#FFFFFF',
      surfaceMuted: '#F5F3FC',
      border: '#E5E0F5',
      divider: '#EFEBF9',
      text: '#24233B',
      textMuted: '#64627F',
      ...NO_PATTERN,
    },
    dark: {
      primary: '#A595D8',
      primaryHover: '#B6A8E4',
      onPrimary: '#1E1833',
      primaryText: '#BEB1EA',
      soft: '#25213A',
      softText: '#CFC5F5',
      bg: '#12111A',
      surface: '#1A1926',
      surfaceMuted: '#232132',
      border: '#312E45',
      divider: '#28253A',
      text: '#F2F1FA',
      textMuted: '#A7A4C0',
      ...NO_PATTERN,
    },
  },
  {
    id: 'peach',
    category: 'solid',
    name: '피치',
    swatchHex: '#EEA27E',
    light: {
      primary: '#EEA27E',
      primaryHover: '#E58E66',
      onPrimary: '#3A2013',
      primaryText: '#AD5024',
      soft: '#FDF0EA',
      softText: '#91401A',
      bg: '#FEF8F5',
      surface: '#FFFFFF',
      surfaceMuted: '#FCF3EE',
      border: '#F5DFD3',
      divider: '#FAECE4',
      text: '#2F2521',
      textMuted: '#726059',
      ...NO_PATTERN,
    },
    dark: {
      primary: '#EEA27E',
      primaryHover: '#F3B496',
      onPrimary: '#301A0E',
      primaryText: '#F4B698',
      soft: '#31231C',
      softText: '#F8CAB4',
      bg: '#161210',
      surface: '#201B18',
      surfaceMuted: '#29221E',
      border: '#3C302A',
      divider: '#302722',
      text: '#F9F2EE',
      textMuted: '#C2AEA4',
      ...NO_PATTERN,
    },
  },
  {
    id: 'butter',
    category: 'solid',
    name: '버터 병아리',
    swatchHex: '#F9DC83',
    light: {
      primary: '#F9DC83',
      primaryHover: '#F1CF66',
      onPrimary: '#353535',
      primaryText: '#876300',
      soft: '#FEF4D2',
      softText: '#6D4F00',
      bg: '#FFFBF0',
      surface: '#FFFFFF',
      surfaceMuted: '#FFF7DF',
      border: '#EFE3BE',
      divider: '#F6EED4',
      text: '#353535',
      textMuted: '#686357',
      ...NO_PATTERN,
    },
    dark: {
      primary: '#F9DC83',
      primaryHover: '#FBE49D',
      onPrimary: '#353535',
      primaryText: '#F9DC83',
      soft: '#2F2918',
      softText: '#FBE7AA',
      bg: '#15140F',
      surface: '#1E1C15',
      surfaceMuted: '#27241B',
      border: '#383324',
      divider: '#2E2A1E',
      text: '#F7F4EA',
      textMuted: '#BDB6A2',
      ...NO_PATTERN,
    },
  },
  {
    id: 'green',
    category: 'solid',
    name: '그린',
    swatchHex: '#87AD77',
    light: {
      primary: '#87AD77',
      primaryHover: '#749C64',
      onPrimary: '#1A2914',
      primaryText: '#446B34',
      soft: '#EEF5EB',
      softText: '#38592A',
      bg: '#F6FAF4',
      surface: '#FFFFFF',
      surfaceMuted: '#F1F7EE',
      border: '#DCE9D6',
      divider: '#EAF2E6',
      text: '#222B1F',
      textMuted: '#5D6B58',
      ...NO_PATTERN,
    },
    dark: {
      primary: '#87AD77',
      primaryHover: '#9ABD8B',
      onPrimary: '#14220F',
      primaryText: '#A3C894',
      soft: '#1F2C1C',
      softText: '#B7D6AA',
      bg: '#111511',
      surface: '#191F18',
      surfaceMuted: '#212920',
      border: '#2E3A2C',
      divider: '#253024',
      text: '#EFF5EE',
      textMuted: '#A1B39E',
      ...NO_PATTERN,
    },
  },
  {
    id: 'dark',
    category: 'solid',
    name: '다크',
    swatchHex: '#404756',
    light: {
      primary: '#404756',
      primaryHover: '#313744',
      onPrimary: '#FFFFFF',
      primaryText: '#333A47',
      soft: '#ECEEF2',
      softText: '#2F3642',
      bg: '#F5F6F8',
      surface: '#FFFFFF',
      surfaceMuted: '#F1F3F6',
      border: '#DFE3EA',
      divider: '#EBEEF3',
      text: '#1F242E',
      textMuted: '#5D6575',
      ...NO_PATTERN,
    },
    dark: {
      primary: '#566075',
      primaryHover: '#667189',
      onPrimary: '#FFFFFF',
      primaryText: '#C2CBE0',
      soft: '#242A37',
      softText: '#D2DAEC',
      bg: '#101217',
      surface: '#181B22',
      surfaceMuted: '#20242E',
      border: '#2E3443',
      divider: '#252A36',
      text: '#F0F3F9',
      textMuted: '#9EA6BA',
      ...NO_PATTERN,
    },
  },
];

const strawberryLight = makeStrawberryMilkPattern('#F29AB5', '#8DBB98', '#F29AB5', '#F7B7CC', 1);
const strawberryDark = makeStrawberryMilkPattern('#F29AB5', '#8DBB98', '#F29AB5', '#F7B7CC', 0.42);

const mintDotLight = makeDotPattern('#80675E', 0.38);
const mintDotDark = makeDotPattern('#B59A90', 0.25);

const greenStarLight = makeStarPattern('#FFF0F2', 0.85);
const greenStarDark = makeStarPattern('#DDE6D5', 0.22);

const skyStarLight = makeStarPattern('#F4A6D3', 0.78);
const skyStarDark = makeStarPattern('#F4A6D3', 0.28);

const creamDotLight = makeDotPattern('#93756A', 0.36);
const creamDotDark = makeDotPattern('#C9AE9E', 0.24);

const lavenderCatLight = makeLavenderCatPattern('#FFFFFF', '#9F7BC9', '#FFFFFF', 1);
const lavenderCatDark = makeLavenderCatPattern('#DFCCF5', '#BFA2DF', '#DFCCF5', 0.34);

export const PATTERN_THEMES: ThemeDefinition[] = [
  {
    id: 'strawberry-milk',
    category: 'pattern',
    name: '딸기우유',
    description: '밀크 핑크 도트와 작은 딸기·별 일러스트',
    patternLabel: '핑크 도트 · 딸기 & 별',
    swatchHex: '#F29AB5',
    patternAccentHex: '#F29AB5',
    light: {
      primary: '#F29AB5',
      primaryHover: '#E782A1',
      onPrimary: '#3D1523',
      primaryText: '#A8385C',
      soft: '#FCE7EE',
      softText: '#8C2D4C',
      bg: '#FFF1F5',
      surface: 'rgba(255, 255, 255, 0.93)',
      surfaceMuted: '#FFF7FA',
      border: '#F6D8E2',
      divider: '#FAE7EE',
      text: '#2E1F25',
      textMuted: '#6D5861',
      patternImage: strawberryLight.image,
      patternSize: strawberryLight.size,
    },
    dark: {
      primary: '#F29AB5',
      primaryHover: '#F6AFC5',
      onPrimary: '#35121E',
      primaryText: '#F6B2C7',
      soft: '#331F27',
      softText: '#FAD0DD',
      bg: '#171114',
      surface: 'rgba(33, 24, 29, 0.94)',
      surfaceMuted: '#2B2026',
      border: '#3F2D35',
      divider: '#33242B',
      text: '#F9EFF3',
      textMuted: '#C4AAB4',
      patternImage: strawberryDark.image,
      patternSize: strawberryDark.size,
    },
  },
  {
    id: 'mint-dot',
    category: 'pattern',
    name: '민트 도트',
    description: '연한 민트 배경 위 차분한 브라운 도트 패턴',
    patternLabel: '브라운 도트 (#80675E)',
    swatchHex: '#91B79E',
    patternAccentHex: '#80675E',
    light: {
      primary: '#91B79E',
      primaryHover: '#7DA88C',
      onPrimary: '#16291D',
      primaryText: '#325E42',
      soft: '#EBF5EF',
      softText: '#2A5138',
      bg: '#E5F3EC',
      surface: 'rgba(255, 255, 255, 0.93)',
      surfaceMuted: '#F3FAF6',
      border: '#CDE3D7',
      divider: '#E1EFE7',
      text: '#202B24',
      textMuted: '#54665B',
      patternImage: mintDotLight.image,
      patternSize: mintDotLight.size,
    },
    dark: {
      primary: '#91B79E',
      primaryHover: '#A4C7B0',
      onPrimary: '#132419',
      primaryText: '#A8CEB5',
      soft: '#1E2D24',
      softText: '#BEE0C9',
      bg: '#101613',
      surface: 'rgba(25, 34, 29, 0.94)',
      surfaceMuted: '#212D26',
      border: '#2F4036',
      divider: '#26352C',
      text: '#EEF5F0',
      textMuted: '#A1B6A9',
      patternImage: mintDotDark.image,
      patternSize: mintDotDark.size,
    },
  },
  {
    id: 'green-star',
    category: 'pattern',
    name: '그린 스타',
    description: '세이지 그린 바탕에 수놓인 아이보리 별 패턴',
    patternLabel: '아이보리 별 (#FFF0F2)',
    swatchHex: '#829D80',
    patternAccentHex: '#FFF0F2',
    light: {
      primary: '#829D80',
      primaryHover: '#6F8B6D',
      onPrimary: '#162415',
      primaryText: '#223F21',
      soft: '#EBF2E9',
      softText: '#264225',
      bg: '#9BAF91',
      surface: 'rgba(255, 253, 248, 0.93)',
      surfaceMuted: '#F5F7F1',
      border: '#CBD6C4',
      divider: '#E2EAE0',
      text: '#1B2418',
      textMuted: '#2D3B28',
      patternImage: greenStarLight.image,
      patternSize: greenStarLight.size,
    },
    dark: {
      primary: '#829D80',
      primaryHover: '#96B094',
      onPrimary: '#132112',
      primaryText: '#ACC7AA',
      soft: '#212B20',
      softText: '#C4DBC2',
      bg: '#121611',
      surface: 'rgba(27, 33, 26, 0.94)',
      surfaceMuted: '#232B22',
      border: '#323E30',
      divider: '#293327',
      text: '#EFF4EE',
      textMuted: '#A4B4A2',
      patternImage: greenStarDark.image,
      patternSize: greenStarDark.size,
    },
  },
  {
    id: 'sky-star',
    category: 'pattern',
    name: '스카이 스타',
    description: '산뜻한 스카이블루와 파스텔 핑크 별의 조화',
    patternLabel: '핑크 별 (#F4A6D3)',
    swatchHex: '#9FCBE8',
    patternAccentHex: '#F4A6D3',
    light: {
      primary: '#9FCBE8',
      primaryHover: '#87BCE0',
      onPrimary: '#142C3D',
      primaryText: '#24608C',
      soft: '#E7F4FC',
      softText: '#1F537A',
      bg: '#D9F5F8',
      surface: 'rgba(255, 255, 255, 0.93)',
      surfaceMuted: '#F1FAFC',
      border: '#C4E4EE',
      divider: '#DDF1F6',
      text: '#1E2C36',
      textMuted: '#4D6575',
      patternImage: skyStarLight.image,
      patternSize: skyStarLight.size,
    },
    dark: {
      primary: '#9FCBE8',
      primaryHover: '#B3D8F0',
      onPrimary: '#112636',
      primaryText: '#B0D8F2',
      soft: '#1B2C38',
      softText: '#CBE6F8',
      bg: '#10161A',
      surface: 'rgba(24, 33, 40, 0.94)',
      surfaceMuted: '#202B34',
      border: '#2D3E4A',
      divider: '#25333E',
      text: '#EDF5FA',
      textMuted: '#A0B7C7',
      patternImage: skyStarDark.image,
      patternSize: skyStarDark.size,
    },
  },
  {
    id: 'cream-dot',
    category: 'pattern',
    name: '크림 도트',
    description: '포근한 크림 베이지와 모카 브라운 도트 다이어리',
    patternLabel: '모카 도트 (#93756A)',
    swatchHex: '#D9BFA9',
    patternAccentHex: '#93756A',
    light: {
      primary: '#D9BFA9',
      primaryHover: '#CCA98D',
      onPrimary: '#36261B',
      primaryText: '#7A5438',
      soft: '#F7EFE7',
      softText: '#66452E',
      bg: '#FFF7ED',
      surface: 'rgba(255, 255, 255, 0.93)',
      surfaceMuted: '#FCF5EC',
      border: '#EBDCCB',
      divider: '#F4EAE0',
      text: '#2E241E',
      textMuted: '#6E5E53',
      patternImage: creamDotLight.image,
      patternSize: creamDotLight.size,
    },
    dark: {
      primary: '#D9BFA9',
      primaryHover: '#E3CEBC',
      onPrimary: '#2E1F15',
      primaryText: '#E5CCB7',
      soft: '#2E251F',
      softText: '#F0DFD0',
      bg: '#161310',
      surface: 'rgba(34, 29, 24, 0.94)',
      surfaceMuted: '#2B241E',
      border: '#3E342C',
      divider: '#322A23',
      text: '#F7F1EB',
      textMuted: '#BEB0A4',
      patternImage: creamDotDark.image,
      patternSize: creamDotDark.size,
    },
  },
  {
    id: 'lavender-cat',
    category: 'pattern',
    name: '고양이',
    description: '연보라 배경 위 고양이 실루엣과 발바닥 패턴',
    patternLabel: '고양이 & 발바닥 패턴',
    swatchHex: '#BFA2DF',
    patternAccentHex: '#E8D9F5',
    light: {
      primary: '#BFA2DF',
      primaryHover: '#AE8CD4',
      onPrimary: '#352647',
      primaryText: '#67488F',
      soft: '#E8D9F5',
      softText: '#51445E',
      bg: '#F2E8FA',
      surface: '#FFFFFF',
      surfaceMuted: '#FAF6FE',
      border: '#E2D2F2',
      divider: '#EFE5FA',
      text: '#51445E',
      textMuted: '#6E5F7D',
      patternImage: lavenderCatLight.image,
      patternSize: lavenderCatLight.size,
    },
    dark: {
      primary: '#BFA2DF',
      primaryHover: '#CEB6E8',
      onPrimary: '#231633',
      primaryText: '#D5BFEB',
      soft: '#2A2138',
      softText: '#E6D8F6',
      bg: '#131018',
      surface: '#1D1926',
      surfaceMuted: '#252030',
      border: '#372F47',
      divider: '#2C2639',
      text: '#F4EFFA',
      textMuted: '#B6A8C7',
      patternImage: lavenderCatDark.image,
      patternSize: lavenderCatDark.size,
    },
  },
];

export const THEMES: ThemeDefinition[] = SOLID_THEMES;
export const ALL_THEMES: ThemeDefinition[] = [...SOLID_THEMES, ...PATTERN_THEMES];

export function isSolidThemeId(id: string): id is SolidThemeId {
  return SOLID_THEMES.some((t) => t.id === id);
}

export function isPatternThemeId(id: string): id is PatternThemeId {
  return PATTERN_THEMES.some((t) => t.id === id);
}

export function getThemeDefinition(themeId?: ThemeId): ThemeDefinition {
  return ALL_THEMES.find((t) => t.id === themeId) ?? SOLID_THEMES[3]; // lavender default
}

export function getThemeTokens(
  themeId: ThemeId = DEFAULT_THEME_ID,
  colorMode: ColorMode = DEFAULT_COLOR_MODE
): ThemeTokens {
  const def = getThemeDefinition(themeId);
  return colorMode === 'dark' ? def.dark : def.light;
}

export function applyThemeToDocument(
  themeId: ThemeId = DEFAULT_THEME_ID,
  colorMode: ColorMode = DEFAULT_COLOR_MODE
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const tokens = getThemeTokens(themeId, colorMode);

  if (colorMode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.style.setProperty('--theme-primary', tokens.primary);
  root.style.setProperty('--theme-primary-hover', tokens.primaryHover);
  root.style.setProperty('--theme-on-primary', tokens.onPrimary);
  root.style.setProperty('--theme-primary-text', tokens.primaryText);
  root.style.setProperty('--theme-soft', tokens.soft);
  root.style.setProperty('--theme-soft-text', tokens.softText);
  root.style.setProperty('--theme-bg', tokens.bg);
  root.style.setProperty('--theme-surface', tokens.surface);
  root.style.setProperty('--theme-surface-muted', tokens.surfaceMuted);
  root.style.setProperty('--theme-border', tokens.border);
  root.style.setProperty('--theme-divider', tokens.divider);
  root.style.setProperty('--theme-text', tokens.text);
  root.style.setProperty('--theme-text-muted', tokens.textMuted);
  root.style.setProperty('--theme-pattern-image', tokens.patternImage);
  root.style.setProperty('--theme-pattern-size', tokens.patternSize);
}
