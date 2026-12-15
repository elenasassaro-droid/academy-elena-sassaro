import { Component } from '@angular/core';
import { MainLayoutComponent } from './components/main-layout/main-layout.component';

// Componente radice: mostra solo il layout (sidebar, topbar e pagine)
@Component({
  selector: 'app-root',
  imports: [MainLayoutComponent],
  template: `<app-main-layout />`,
})
export class App {}