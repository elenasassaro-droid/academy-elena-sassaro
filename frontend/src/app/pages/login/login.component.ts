import { Component, DestroyRef, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { getErrorMessage } from '../../utils/api-error';
import { AuthService } from '../../services/auth.service';

// Se la consegna chiede "dopo N secondi resetta il form", cambia qui.
// Metti 0 per disattivare il timer.
const LOGIN_TIMEOUT_MS = 30_000;

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private authSrv = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  errorMessage = signal<string | null>(null);
  loading = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    // quando l'utente scrive tolgo il messaggio d'errore
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (!this.loading()) this.errorMessage.set(null);
    });
    this.startTimer();
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
  }

  private startTimer() {
    if (!LOGIN_TIMEOUT_MS) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.form.reset();
      this.errorMessage.set('Hai impiegato troppo tempo per effettuare il login. Riprova.');
      this.startTimer();
    }, LOGIN_TIMEOUT_MS);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    clearTimeout(this.timer);
    this.loading.set(true);

    const { email, password } = this.form.getRawValue();
    this.authSrv.login(email, password).subscribe({
      next: () => {
        // se arrivavo da una pagina protetta ci torno, altrimenti home
        const dest = this.route.snapshot.queryParamMap.get('dest') || '/home';
        this.router.navigateByUrl(dest);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(getErrorMessage(err));
        this.startTimer();
      },
    });
  }
}
