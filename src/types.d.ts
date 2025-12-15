interface ClassConfig {
  color?: string;
  enabled?: boolean;
  fontWeight?:
  | 'normal'
  | 'bold'
  | 'lighter'
  | 'bolder'
  | 'thin'
  | 'extralight'
  | 'light'
  | 'medium'
  | 'semibold'
  | 'extrabold'
  | 'black'
  | '100'
  | '200'
  | '300'
  | '400'
  | '500'
  | '600'
  | '700'
  | '800'
  | '900';
  icon?: string;
  iconColor?: string;
  lightColor?: string;
  darkColor?: string;
}

interface Theme {
  arbitrary?: ClassConfig;
  important?: ClassConfig;
  prefix?: Record<string, ClassConfig>;
  base?: Record<string, ClassConfig>;
  groups?: Record<string, ClassConfig & { classes: string[] }>;
}

interface ExtensionAPI {
  registerTheme: (name: string, theme: Theme) => void;
}
