import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MainPage } from '@presentation/sections/main-page/main-page';
import { AboutMe } from '@presentation/sections/about-me/about-me';
import { Contributions } from '@presentation/sections/contributions/contributions';

/** Raiz do site: as seções entram aqui, uma abaixo da outra, na ordem do menu. */
@Component({
  selector: 'app-root',
  imports: [MainPage, Contributions, AboutMe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main>
      <app-main-page />
      <app-contributions />
      <app-about-me />
    </main>
  `,
})
export class App {}
