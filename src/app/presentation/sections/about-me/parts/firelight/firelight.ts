import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * O escuro que cobre o "Sobre mim" até a fogueira pegar, e a faísca que a acende. A banda chega apagada,
 * continuando a noite das Contribuições, quase sem dar para ver; quando a seção manda (`kindling`), uma faísca
 * cai na lenha, a brasa acende, o fogo pega e a luz dele se abre em círculo até clarear a banda toda. Tudo em
 * CSS, no tempo da seção (`--kindle-s`); o lugar do fogo vem da seção (`--fire-x`, `--fire-y`). Cobre a seção
 * por cima de tudo e não recebe cliques; com movimento reduzido, não aparece.
 *
 * Uso: `<app-firelight [kindling]="kindled()" />` como último filho da seção.
 */
@Component({
  selector: 'app-firelight',
  templateUrl: './firelight.html',
  styleUrl: './firelight.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // .fr-night: as cores do escuro e da luz são as da noite (o mesmo chão do fim das Contribuições)
  host: {
    class: 'fr-about-firelight fr-night',
    'aria-hidden': 'true',
    '[class.is-kindling]': 'kindling()',
  },
})
export class Firelight {
  readonly kindling = input(false);
}
