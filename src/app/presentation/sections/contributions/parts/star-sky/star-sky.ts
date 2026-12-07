import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { SKY, SkyDay } from '../../contributions.scene';

/** Quantos dias cada seta anda: as colunas são semanas, então os lados pulam 7. */
const ARROW_STEP: Record<string, number> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
};

/** Onde o balão aparece (centro da estrela, em px dentro da grade), para que lado se alinha e o que diz. */
interface Tip {
  readonly x: number;
  readonly y: number;
  /** Nas pontas do céu, o balão cresce para dentro, para não sair da tela. */
  readonly align: 'start' | 'center' | 'end';
  readonly text: string;
}

/** Fração da largura do céu, em cada ponta, em que o balão deixa de ficar centrado. */
const TIP_EDGE = 0.2;

/**
 * O céu do ano: uma estrela por dia, numa grade de semanas (colunas) por dias da semana (linhas), como o
 * gráfico do perfil no GitHub. O brilho é o nível do dia; os dias que ainda virão ficam vazios.
 *
 * Clicar (ou tocar) numa estrela, com ou sem contribuições, mostra um balão com a data e as contribuições do
 * dia; clicar de novo nela, fora das estrelas ou fora do céu esconde. Passar o mouse não faz nada. No teclado,
 * o céu recebe foco e as setas andam pelos dias.
 *
 * `light()` acende o céu até um ponto do ano (a seção chama conforme a rolagem); o CSS acende coluna a coluna.
 *
 * Uso: `<app-star-sky [days]="days" from="jan 2026" to="dez 2026" [unit]="['contribuição', 'contribuições']"
 * [description]="..." />`
 */
@Component({
  selector: 'app-star-sky',
  templateUrl: './star-sky.html',
  styleUrl: './star-sky.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fr-contrib-sky',
    '[style.--weeks]': 'weeks',
    '[style.--fade]': 'fade',
    '[style.--spread]': 'spread',
  },
})
export class StarSky {
  readonly days = input.required<readonly SkyDay[]>();
  /** Rótulos das pontas (começo e fim do ano). */
  readonly from = input.required<string>();
  readonly to = input.required<string>();
  /** Singular e plural da contagem no balão. */
  readonly unit = input.required<readonly [string, string]>();
  /** Descrição para leitores de tela. */
  readonly description = input.required<string>();

  protected readonly weeks = SKY.weeks;
  protected readonly fade = SKY.fadeWeeks;
  protected readonly spread = SKY.spreadWeeks;

  /** Dia sob o mouse ou o teclado, ou `null`. */
  protected readonly active = signal<number | null>(null);
  /** Dia escolhido pelo teclado (com contorno), ou `null`. */
  protected readonly cursor = signal<number | null>(null);
  protected readonly tip = signal<Tip | null>(null);
  /** Último dia que já aconteceu: onde o teclado começa e para. */
  private readonly lastDay = computed(
    () => this.days().filter((day) => day.count !== null).length - 1,
  );

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  /** Acende o céu de janeiro até `progress` do ano (0 = apagado, 1 = o ano todo). */
  light(progress: number): void {
    this.host.style.setProperty('--lit', progress.toFixed(4));
  }

  // =====================================================================================
  // Clique, toque e teclado
  // =====================================================================================

  /**
   * Clique ou toque: numa estrela, mostra o dia dela (e o teclado continua dali); na mesma estrela de novo, ou
   * fora das estrelas, esconde. Os dias por vir não têm `data-day`.
   */
  protected onClick(event: MouseEvent): void {
    const star = (event.target as HTMLElement).closest<HTMLElement>('[data-day]');
    const day = Number(star?.dataset['day']);
    if (star === null || day === this.active()) {
      this.cursor.set(null);
      this.hide();
      return;
    }
    this.cursor.set(day);
    this.show(day, star);
  }

  /** Só o foco do teclado escolhe um dia sozinho: o foco do clique ou do toque deixa isso para `onClick`. */
  protected onFocus(event: FocusEvent): void {
    if (!(event.target as HTMLElement).matches(':focus-visible')) return;
    this.moveCursor(this.cursor() ?? this.lastDay());
  }

  protected onBlur(): void {
    this.cursor.set(null);
    this.hide();
  }

  /** Setas andam pelos dias (lados = semanas, cima e baixo = dias); Home e End vão às pontas. */
  protected onKeydown(event: KeyboardEvent): void {
    const current = this.cursor() ?? this.lastDay();
    let next: number;
    if (event.key in ARROW_STEP) next = current + ARROW_STEP[event.key];
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = this.lastDay();
    else return;
    event.preventDefault(); // as setas não rolam a página
    this.moveCursor(Math.max(0, Math.min(this.lastDay(), next)));
  }

  private moveCursor(day: number): void {
    this.cursor.set(day);
    this.showCursor();
  }

  /** Volta o balão para o dia do teclado, se houver; senão, esconde. */
  private showCursor(): void {
    const day = this.cursor();
    const star = day === null ? null : this.host.querySelector<HTMLElement>(`[data-day="${day}"]`);
    if (day !== null && star) this.show(day, star);
    else this.hide();
  }

  private show(index: number, star: HTMLElement): void {
    const [one, many] = this.unit();
    const { label, count } = this.days()[index];
    const n = count ?? 0;
    const x = star.offsetLeft + star.offsetWidth / 2;
    const share = x / (star.offsetParent as HTMLElement).offsetWidth;
    this.active.set(index);
    this.tip.set({
      x,
      y: star.offsetTop,
      align: share < TIP_EDGE ? 'start' : share > 1 - TIP_EDGE ? 'end' : 'center',
      text: `${label} · ${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`,
    });
  }

  private hide(): void {
    this.active.set(null);
    this.tip.set(null);
  }
}
