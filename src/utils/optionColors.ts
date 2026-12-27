export interface OptionColorTheme {
  headerBg: string;
  headerBorder: string;
  titleText: string;
  accentText: string;
  tableHeaderBg: string;
  activeTab: string;
  barBg: string;
  labelText: string;
  frameBorder: string;
}

const OPTION_PALETTES: OptionColorTheme[] = [
  {
    headerBg: 'bg-forest-50',
    headerBorder: 'border-forest-200',
    titleText: 'text-forest-900',
    accentText: 'text-forest-700',
    tableHeaderBg: 'bg-forest-100/80 text-forest-900',
    activeTab: 'bg-forest-900 text-white',
    barBg: 'bg-forest-700',
    labelText: 'text-forest-700',
    frameBorder: 'border-t-2 border-t-forest-800',
  },
  {
    headerBg: 'bg-gold-50',
    headerBorder: 'border-gold-200',
    titleText: 'text-gold-900',
    accentText: 'text-gold-800',
    tableHeaderBg: 'bg-gold-100/90 text-gold-900',
    activeTab: 'bg-gold-500 text-forest-950',
    barBg: 'bg-gold-600',
    labelText: 'text-gold-800',
    frameBorder: 'border-t-2 border-t-gold-500',
  },
];

export function getOptionTheme(index: number): OptionColorTheme {
  return OPTION_PALETTES[index % OPTION_PALETTES.length];
}
