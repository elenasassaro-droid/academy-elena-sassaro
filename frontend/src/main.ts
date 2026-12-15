import { registerLocaleData } from '@angular/common';
import localeIt from '@angular/common/locales/it';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

// date e valute in formato italiano (date: 'dd/MM/yyyy', currency: '€')
registerLocaleData(localeIt, 'it-IT');

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
