export function money(cents: number): string {
  return `¥${(cents / 100).toFixed(2)}`;
}

export function optionText(options?: MilkTeaOptions): string {
  if (!options) return '';
  const size = options.size === 'large' ? '大杯' : '中杯';
  const temperatures: Record<string, string> = {
    standard_ice: '标准冰',
    hot: '热',
    less_ice: '少冰',
    no_ice: '去冰'
  };
  const sweetness: Record<string, string> = {
    standard_sugar: '标准糖',
    less_sugar: '少糖',
    half_sugar: '半糖',
    light_sugar: '微糖',
    no_extra_sugar: '不另外加糖'
  };
  return `${size} · ${temperatures[options.temperature]} · ${sweetness[options.sweetness]}`;
}
