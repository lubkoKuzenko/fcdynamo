import type { Block } from 'payload'

/** Lexical-блок «Результат матчу» для новин (план 003). */
export const MatchResult: Block = {
  slug: 'matchResult',
  interfaceName: 'MatchResultBlock',
  labels: { singular: 'Результат матчу', plural: 'Результати матчів' },
  fields: [
    { name: 'competition', label: 'Турнір / тур', type: 'text' },
    {
      type: 'row',
      fields: [
        { name: 'homeTeam', label: 'Господарі', type: 'text', required: true },
        { name: 'homeScore', label: 'Голи господарів', type: 'number', required: true, min: 0 },
        { name: 'awayScore', label: 'Голи гостей', type: 'number', required: true, min: 0 },
        { name: 'awayTeam', label: 'Гості', type: 'text', required: true },
      ],
    },
    { name: 'penalties', label: 'Пенальті (напр. 4:3)', type: 'text' },
    { name: 'goals', label: 'Голи', type: 'textarea' },
    { name: 'lineup', label: 'Склад', type: 'textarea' },
    {
      type: 'row',
      fields: [
        { name: 'headCoach', label: 'Головний тренер', type: 'text' },
        { name: 'coach', label: 'Тренер', type: 'text' },
      ],
    },
  ],
}
