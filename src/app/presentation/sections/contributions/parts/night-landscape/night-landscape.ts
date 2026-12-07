import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Um cavalo do acampamento. */
interface CampHorse {
  /** Lugar (x a partir da borda direita, y no chão), tamanho e para onde olha (scale negativo = esquerda). */
  readonly transform: string;
  /** Baixa a cabeça até o cocho de tempos em tempos, para beber. */
  readonly drinking: boolean;
  /** O mais longe do fogo: sai no mobile, para o acampamento caber. */
  readonly outer: boolean;
  /** Atraso do abanar do rabo, para os três não abanarem juntos. */
  readonly swishDelay: string;
}

/**
 * Os cavalos do bando, da esquerda para a direita: o primeiro amarrado no tronco, o do meio bebendo no cocho e o
 * último, perto do fogo, olhando para os outros.
 */
const CAMP_HORSES: readonly CampHorse[] = [
  {
    transform: 'translate(-400 180) scale(1.5)',
    drinking: false,
    outer: true,
    swishDelay: '-1.2s',
  },
  {
    transform: 'translate(-330 179) scale(1.5)',
    drinking: true,
    outer: false,
    swishDelay: '-3.4s',
  },
  {
    transform: 'translate(-218 179) scale(-1.5 1.5)',
    drinking: false,
    outer: false,
    swishDelay: '0s',
  },
];

/**
 * Horizonte noturno do fim do capítulo "Contribuições": duas cordilheiras de mesas, o chão escuro, um cacto (à
 * esquerda) com uma ossada de boi no chão e, à direita, o acampamento do bando de pistoleiros: tronco de amarrar,
 * três cavalos, cocho com água, barraca e fogueira. De tempos em tempos, um rolo de feno passa com o vento.
 * Só decoração; o fogo crepita, solta faíscas e fumaça, os cavalos abanam o rabo, um deles bebe no cocho e a
 * água treme, tudo em CSS (parado com movimento reduzido).
 *
 * Uso: `<app-night-landscape />`
 */
@Component({
  selector: 'app-night-landscape',
  templateUrl: './night-landscape.html',
  styleUrl: './night-landscape.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fr-contrib-land', 'aria-hidden': 'true' },
})
export class NightLandscape {
  protected readonly horses = CAMP_HORSES;
}
