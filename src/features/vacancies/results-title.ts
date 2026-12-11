const pluralRules = new Intl.PluralRules('uk')
const numberFormat = new Intl.NumberFormat('uk-UA')

const nouns: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: 'вакансію',
  few: 'вакансії',
  many: 'вакансій',
}

export function formatResultsTitle(total: number): string {
  return `Знайдено ${numberFormat.format(total)} ${nouns[pluralRules.select(total)] ?? 'вакансії'}`
}
