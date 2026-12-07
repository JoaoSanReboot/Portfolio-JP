import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { PortfolioRepository } from '@domain/repositories/portfolio.repository';
import { PaperTexture } from '@presentation/shared/paper-texture/paper-texture';
import { RailDivider } from '@presentation/shared/rail-divider/rail-divider';
import { CampfireFire, CampfireScene } from './parts/campfire-scene/campfire-scene';
import { Firelight } from './parts/firelight/firelight';

/**
 * Quando a fogueira pega: com `fireVisible` da cena na tela ou com o topo da seção chegando ao alto da tela
 * (`topMargin`, a margem de baixo da faixa observada; no mobile a fogueira fica abaixo do texto), o que vier
 * primeiro.
 */
const KINDLE = { fireVisible: 0.6, topMargin: '0px 0px -85% 0px' } as const;

/**
 * Capítulo 2, "Sobre mim": o lado pessoal, contado com vocabulário do Velho Oeste.
 * Referência visual: docs/reference/about-me.html.
 *
 * A banda chega no escuro, continuando a noite das Contribuições. Quando a fogueira aparece (ou a seção chega
 * ao alto da tela), uma faísca cai na lenha, o fogo pega e a luz dele clareia a banda; a abertura entra junto.
 * Acontece uma vez só, no tempo do CSS (`--kindle-s`); a seção só marca o momento (`kindled`) e diz onde fica o
 * fogo (`--fire-x`, `--fire-y`).
 *
 * A seção monta as peças (em `parts/` e em `presentation/shared/`) e conduz o único loop, o da chaleira, que roda
 * apenas enquanto a abertura está na tela. Todo o texto vem do domínio (data/content/about-me.ts).
 */
@Component({
  selector: 'app-about-me',
  imports: [PaperTexture, RailDivider, CampfireScene, Firelight],
  templateUrl: './about-me.html',
  styleUrl: './about-me.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutMe {
  protected readonly content = inject(PortfolioRepository).aboutMe();
  /** Título quebrado em linhas, uma por palavra. */
  protected readonly titleLines = this.content.titulo.split(' ');
  /** Movimento reduzido no sistema: sem escuro, com o fogo aceso e a abertura no lugar; sem loop. */
  protected readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** A fogueira já pegou (e a banda clareou)? Com movimento reduzido, desde o começo. */
  protected readonly kindled = signal(this.reducedMotion);
  protected readonly fire = computed<CampfireFire>(() => {
    if (this.reducedMotion) return 'lit';
    return this.kindled() ? 'catching' : 'out';
  });

  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly campfireHost = viewChild.required(CampfireScene, { read: ElementRef });
  private readonly opening = viewChild.required<ElementRef<HTMLElement>>('opening');
  private readonly campfire = viewChild.required(CampfireScene);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (this.reducedMotion) return;
      this.waitToKindle(destroyRef);

      let frameId = 0;
      let last = 0;
      const frame = (now: number) => {
        // dt limitado: depois de uma pausa, a cena retoma de onde parou.
        this.campfire().step(Math.min(0.05, Math.max(0, now - last) / 1000));
        last = now;
        frameId = requestAnimationFrame(frame);
      };
      const observer = new IntersectionObserver((entries) => {
        cancelAnimationFrame(frameId);
        if (!entries[entries.length - 1].isIntersecting) return;
        last = performance.now();
        frameId = requestAnimationFrame(frame);
      });
      observer.observe(this.opening().nativeElement);

      destroyRef.onDestroy(() => {
        observer.disconnect();
        cancelAnimationFrame(frameId);
      });
    });
  }

  /**
   * Espera a hora de a fogueira pegar (`KINDLE`) e então marca `kindled`, uma vez só. Antes, e sempre que a seção
   * muda de tamanho, põe nela onde fica o fogo (`--fire-x`, `--fire-y`, em px a partir do canto da seção).
   */
  private waitToKindle(destroyRef: DestroyRef): void {
    const section = this.section().nativeElement;
    const placeFire = () => {
      const point = this.campfire().firePoint();
      const box = section.getBoundingClientRect();
      section.style.setProperty('--fire-x', `${point.x - box.left}px`);
      section.style.setProperty('--fire-y', `${point.y - box.top}px`);
    };
    const resize = new ResizeObserver(placeFire);
    resize.observe(section);

    const kindle = (entries: IntersectionObserverEntry[]) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      placeFire();
      this.kindled.set(true);
      fireInView.disconnect();
      sectionAtTop.disconnect();
    };
    const fireInView = new IntersectionObserver(kindle, { threshold: KINDLE.fireVisible });
    const sectionAtTop = new IntersectionObserver(kindle, { rootMargin: KINDLE.topMargin });
    fireInView.observe(this.campfireHost().nativeElement);
    sectionAtTop.observe(section);

    destroyRef.onDestroy(() => {
      resize.disconnect();
      fireInView.disconnect();
      sectionAtTop.disconnect();
    });
  }
}
