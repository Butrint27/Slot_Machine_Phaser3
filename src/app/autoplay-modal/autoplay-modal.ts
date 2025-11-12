import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-autoplay-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './autoplay-modal.html',
  styleUrls: ['./autoplay-modal.css']
})
export class AutoplayModal {
  isVisible = signal(false);

  autoplayOptions = ['10', '20', '50', '100', '∞'];
  selectedAutoplay = signal<string>('∞');

  toggleOptions = signal([
    { label: 'On any win', value: false },
    { label: 'When free spins are won', value: false },
  ]);

  inputFields = signal([
    { label: 'If an individual win exceeds', value: 0.00 },
    { label: 'If balance increases to', value: 0.00 },
    { label: 'If balance decreases to', value: 0.00 },
  ]);

  constructor() {
    window.addEventListener('openAutoplayModal', () => this.isVisible.set(true));
  }

  close() {
    this.isVisible.set(false);
    window.dispatchEvent(new CustomEvent('autoplayModalClosed'));
  }

  confirm() {
    const data = {
      autoplay: this.selectedAutoplay(),
      toggles: this.toggleOptions(),
      inputs: this.inputFields(),
    };

    window.dispatchEvent(new CustomEvent('autoplayConfirmed', { detail: data }));
    this.close();
  }

  selectAutoplay(option: string) {
    this.selectedAutoplay.set(option);
  }

  // Correct toggle update for Angular 20 signals
  toggleSwitch(label: string) {
    this.toggleOptions.set(
      this.toggleOptions().map(t =>
        t.label === label ? { ...t, value: !t.value } : t
      )
    );
  }

  // Correct input update for Angular 20 signals
  updateInput(label: string, value: number) {
    this.inputFields.set(
      this.inputFields().map(f =>
        f.label === label ? { ...f, value } : f
      )
    );
  }
}


