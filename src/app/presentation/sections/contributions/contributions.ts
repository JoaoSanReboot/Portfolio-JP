import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { PortfolioRepository } from '@domain/repositories/portfolio.repository';
import { PaperTexture } from '@presentation/shared/paper-texture/paper-texture';
import { RailDivider } from '@presentation/shared/rail-divider/rail-divider';
import { followScroll } from '@presentation/shared/follow-scroll/follow-scroll';
import {
  COUNTER,
  NIGHTFALL,
  SKY,
  clamp,
  easeInOut,
  easeOut,
  monthLabel,
  skyDays,
} from './contributions.scene';
import { NightLandscape } from './parts/night-landscape/night-landscape';
import { StarSky } from './parts/star-sky/star-sky';

/**
 * Capítulo 1, "Contribuições": o ano de contribuições no GitHub como um céu noturno, uma estrela por dia.
 * Referência visual: docs/reference/git.html.
 *
 * Vem logo depois da página principal e anoitece junto com ela: conforme a seção entra na tela, sai do
 * entardecer para a noite e a lua nasce (`--night`, que segue a rolagem nos dois sentidos com a mesma
 * suavização do pôr do sol, `followScroll`). Quando o topo da seção chega ao topo da tela, já é noite: as
 * estrelas acendem de janeiro a dezembro e o contador sobe junto, semana a semana. Quando a seção sai da tela
 * (ou volta a ficar toda abaixo dela), o céu apaga, para acender de novo na próxima vez. A rolagem só é ouvida
 * com a seção na tela, e o loop para quando não há mais nada a mover.
 *
 * Os números vêm do domínio (data/content/contributions-activity.ts, gerado por `npm run contributions`).
 */
@Component({
  selector: 'app-contributions',
  imports: [PaperTexture, RailDivider, StarSky, NightLandscape],
  templateUrl: './contributions.html',
  styleUrl: './contributions.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contributions {
  // ---------- conteúdo (vem do domínio) ----------

  private readonly repository = inject(PortfolioRepository);
  protected readonly content = this.repository.contributions();
  protected readonly activity = this.repository.contributionsActivity();
  protected readonly days = skyDays(this.activity);
  protected readonly from = monthLabel(this.activity.ano, 0);
  protected readonly to = monthLabel(this.activity.ano, 11);
  private readonly totalCount = this.activity.contagens.reduce((sum, count) => sum + count, 0);
  protected readonly total = this.totalCount.toLocaleString('pt-BR');

  /** Movimento reduzido no sistema: já é noite, com a lua no lugar e o céu aceso; sem rolagem ouvida e sem loop. */
  protected readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- peças e elementos ----------

  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly sky = viewChild.required(StarSky);
  private readonly counter = viewChild.required<ElementRef<HTMLElement>>('counter');

  // ---------- estado do loop (muda a cada frame; fora de signals) ----------

  /** Anoitecer aplicado (0 = entardecer, 1 = noite). */
  private night = 0;
  /** A varredura das estrelas já começou (desde que a seção preencheu a tela)? */
  private sweeping = false;
  /** Segundos desde que a varredura começou (as estrelas e o contador contam a partir daqui). */
  private sweepTime = 0;
  /** Total que o contador mostra agora. */
  private shownTotal = 0;
  /** Quanto falta para o número novo do contador chegar ao lugar (1 = acabou de trocar, 0 = no lugar). */
  private tick = 0;
  private frame = 0;
  private lastFrame = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (this.reducedMotion) return;

      // A rolagem só é ouvida com a seção na tela; cada evento liga o loop (se ainda não estiver rodando).
      const follow = () => this.follow();
      const listen = (on: boolean) => {
        const method = on ? 'addEventListener' : 'removeEventListener';
        window[method]('scroll', follow, { passive: true } as AddEventListenerOptions);
        window[method]('resize', follow);
      };
      const observer = new IntersectionObserver((entries) => {
        const visible = entries[entries.length - 1].isIntersecting;
        listen(visible);
        if (visible) this.follow();
        else this.darkenSky();
      });
      observer.observe(this.section().nativeElement);

      destroyRef.onDestroy(() => {
        observer.disconnect();
        listen(false);
        cancelAnimationFrame(this.frame);
      });
    });
  }

  /** Liga o loop; ele mesmo para quando o anoitecer alcança a rolagem e a varredura termina. */
  private follow(): void {
    if (this.frame) return;
    this.lastFrame = performance.now();
    this.frame = requestAnimationFrame((now) => this.step(now));
  }

  /**
   * Um frame: o anoitecer (`--night`) desliza até o quanto a seção já subiu na tela; quando o topo dela
   * chega ao topo da tela, a varredura começa e acende as estrelas (e o contador) no seu próprio ritmo.
   */
  private step(now: number): void {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    const section = this.section().nativeElement;
    const top = section.getBoundingClientRect().top;
    const night = clamp((innerHeight - top) / (innerHeight * NIGHTFALL.span), 0, 1);
    this.night = followScroll(this.night, night, dt);
    section.style.setProperty('--night', this.night.toFixed(4));

    if (top >= innerHeight) this.darkenSky();
    else if (top <= SKY.startPx) this.sweeping = true;
    if (this.sweeping) this.sweep(dt);

    const counted = this.sweepTime >= COUNTER.countS && this.tick === 0;
    const settled = this.night === night && (!this.sweeping || counted);
    this.frame = settled ? 0 : requestAnimationFrame((next) => this.step(next));
  }

  /** Apaga o céu e zera o contador (a seção saiu da tela): a varredura volta a acontecer na próxima vez. */
  private darkenSky(): void {
    if (!this.sweeping) return;
    this.sweeping = false;
    this.sweepTime = 0;
    this.sky().light(0);
    this.count(0);
  }

  /**
   * Um frame da varredura: as estrelas acendem até o fim de `SKY.sweepS`; o contador conta de um em um até o
   * total em `COUNTER.countS`, e cada número novo desliza para o lugar (`--tick` no CSS).
   */
  private sweep(dt: number): void {
    this.sweepTime += dt;
    this.sky().light(easeInOut(Math.min(1, this.sweepTime / SKY.sweepS)));
    this.count(Math.round(this.totalCount * easeOut(Math.min(1, this.sweepTime / COUNTER.countS))));
    this.tick = Math.max(0, this.tick - dt / COUNTER.tickS);
    this.counter().nativeElement.style.setProperty('--tick', this.tick.toFixed(3));
  }

  /** Mostra `total` no contador (só escreve quando muda) e começa a subida do número novo. */
  private count(total: number): void {
    if (total === this.shownTotal) return;
    this.shownTotal = total;
    this.tick = total > 0 ? 1 : 0;
    this.counter().nativeElement.textContent = total.toLocaleString('pt-BR');
  }
}
