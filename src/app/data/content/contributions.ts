import { ContributionsContent } from '@domain/entities/contributions';

/*
 * Textos do capítulo "Contribuições". Os números vêm de contributions-activity.ts (gerado por
 * `npm run contributions`). Os campos estão explicados em domain/entities/contributions.ts.
 */
export const CONTRIBUTIONS: ContributionsContent = {
  // ---------- Trilho e abertura ----------
  trilho: 'Contribuições',
  titulo: 'Contribuições',
  texto:
    'Cada estrela é um dia de contribuições no GitHub. Quanto mais forte o brilho, mais código saiu naquela noite.',

  // ---------- Total ----------
  contador: 'Contribuições sob as estrelas em',
  contribuicao: ['contribuição', 'contribuições'],

  // ---------- Acessibilidade ----------
  descricao:
    'Céu estrelado com um ponto por dia do ano: quanto mais contribuições, mais forte o brilho. Use as setas para percorrer os dias.',
};
