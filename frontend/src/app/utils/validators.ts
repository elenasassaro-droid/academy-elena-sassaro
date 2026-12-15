import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Password: almeno 8 caratteri, una maiuscola, una minuscola, un numero, un simbolo.
 * Restituisce un errore per ogni regola mancante, così nel template puoi
 * mostrare messaggi precisi:  form.get('password')?.hasError('uppercase')
 */
export const passwordStrength: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: string = control.value ?? '';
  if (!value) return null; // se è vuota ci pensa Validators.required

  const errors: ValidationErrors = {};
  if (value.length < 8) errors['minLength'] = true;
  if (!/[A-Z]/.test(value)) errors['uppercase'] = true;
  if (!/[a-z]/.test(value)) errors['lowercase'] = true;
  if (!/\d/.test(value)) errors['number'] = true;
  if (!/[^A-Za-z0-9]/.test(value)) errors['symbol'] = true;

  return Object.keys(errors).length ? errors : null;
};

/**
 * Da mettere sul FormGroup: controlla che due campi siano uguali.
 *   this.fb.group({...}, { validators: matchFields('password', 'confirmPassword') })
 */
export function matchFields(field: string, confirmField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const a = group.get(field)?.value;
    const b = group.get(confirmField)?.value;
    return a === b ? null : { fieldsMismatch: true };
  };
}

