/** Textos do capítulo "Contribuições", o céu de contribuições no GitHub. */
export interface ContributionsContent {
  /** Nome do capítulo no trilho do topo. */
  readonly trilho: string;
  readonly titulo: string;
  readonly texto: string;
  /** Legenda do total, antes do ano. */
  readonly contador: string;
  /** Singular e plural da contagem no balão de cada dia ("1 contribuição", "3 contribuições"). */
  readonly contribuicao: readonly [string, string];
  /** Descrição do céu, para leitores de tela. */
  readonly descricao: string;
}

/** Atividade no GitHub, gerada por `npm run contributions`: um valor por dia a partir de 1º de janeiro. */
export interface ContributionsActivity {
  readonly usuario: string;
  readonly ano: number;
  /** Último dia baixado (AAAA-MM-DD); os dias depois dele ainda estão por vir. */
  readonly atualizadoEm: string;
  /** Contribuições em cada dia. */
  readonly contagens: readonly number[];
  /** Brilho de cada dia, de 0 (nada) a 4 (mais forte), nos quartis do próprio GitHub. */
  readonly niveis: readonly number[];
}
