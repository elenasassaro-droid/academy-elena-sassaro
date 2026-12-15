import { Component, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

/**
 * Menu laterale (sidebar). Le voci dipendono dal ruolo dell'utente.
 * open/closed servono solo su schermi piccoli, dove la sidebar si apre e si chiude.
 */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  protected authSrv = inject(AuthService);
  protected user = this.authSrv.currentUser;

  open = input(false);
  closed = output<void>();

  logout() {
    this.closed.emit();
    this.authSrv.logout();
  }
}
