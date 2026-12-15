import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { AuthService } from '../../services/auth.service';

// nome della pagina da mostrare nella topbar ("Academy > ...")
const TITOLI: Record<string, string> = {
  home: 'Dashboard',
  'miei-corsi': 'I miei corsi',
  corsi: 'Catalogo corsi',
  assegnazioni: 'Assegnazioni',
  statistiche: 'Statistiche',
};

/**
 * Layout dell'app (usato in app.ts).
 * - utente loggato: sidebar (app-sidebar) + topbar + contenuto
 * - non loggato (login/registrazione): sfondo verde con il logo
 * C'è un solo <router-outlet>: cambiano solo le classi e le parti intorno.
 */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, SidebarComponent],
  styleUrl: './main-layout.component.css',
  template: `
    @if (user(); as u) {
      <app-sidebar [open]="menuOpen()" (closed)="menuOpen.set(false)" />
    }

    <div [class]="user() ? 'main' : 'auth-page'">
      @if (user(); as u) {
        <header class="topbar">
          <button class="menu-toggle btn btn-light" (click)="menuOpen.set(true)" aria-label="Apri il menu">☰</button>
          <nav class="breadcrumb-app">Academy <span class="mx-2">›</span> <strong>{{ pagina() }}</strong></nav>
          <div class="user-box">
            <div class="avatar">{{ u.firstName[0] }}{{ u.lastName[0] }}</div>
            <div class="user-text">
              <div class="user-name">{{ u.fullName }}</div>
              <div class="user-role">{{ u.ruolo === 'Referente' ? 'Referente Academy' : 'Dipendente' }}</div>
            </div>
          </div>
        </header>
      } @else {
        <div class="auth-brand">
          <div class="brand-logo">A</div>
          <div>
            <div class="brand-name">Academy</div>
            <div class="brand-sub">Learning hub</div>
          </div>
        </div>
      }

      <main [class.content]="!!user()">
        <router-outlet />
      </main>
    </div>
  `,
})
export class MainLayoutComponent {
  private router = inject(Router);
  user = inject(AuthService).currentUser;

  // menu laterale aperto (serve solo su schermi piccoli)
  menuOpen = signal(false);

  // indirizzo corrente, aggiornato a ogni cambio pagina
  private url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => (e as NavigationEnd).urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  // '/miei-corsi/123?x=1' -> 'miei-corsi' -> 'I miei corsi'
  pagina = computed(() => TITOLI[this.url().split('/')[1]?.split('?')[0]] ?? 'Dashboard');
}
