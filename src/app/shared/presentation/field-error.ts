import { AbstractControl } from '@angular/forms';

export function fieldError(control: AbstractControl, invalidMessage: string): string | null {
  if (!control.touched || control.valid) {
    return null;
  }
  return control.hasError('required') ? 'Este campo es obligatorio' : invalidMessage;
}
