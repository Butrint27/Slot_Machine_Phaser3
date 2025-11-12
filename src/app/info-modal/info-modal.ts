import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';

interface IconItem {
  key: string;
  label: string;
}

@Component({
  selector: 'app-info-modal',
  standalone: true,
  templateUrl: './info-modal.html',
  styleUrls: ['./info-modal.css'] // styling ignored
})
export class InfoModal implements OnInit, OnDestroy {
  visible = false;

  // Game icons
  icons: IconItem[] = [
    { key: 'assets/icons/bug-icon.png', label: '6-7,50$\n5-3,75$\n4-1,50$\n3-0,05$' },
    { key: 'assets/icons/anubis-icon.png', label: '6-9,50$\n5-5,75$\n4-1,50$\n3-0,50$' },
    { key: 'assets/icons/cat-icon.png', label: '6-2,50$\n5-1,75$\n4-1,00$\n3-0,75$' },
    { key: 'assets/icons/cross-icon.png', label: '6-15,00$\n5-10,75$\n4-5,00$\n3-3,00$' },
    { key: 'assets/icons/crown-icon.png', label: '6-8,00$\n5-6,00$\n4-2,50$\n3-1,50$' },
    { key: 'assets/icons/eye-icon.png', label: '6-20,00$\n5-10,00$\n4-5,50$\n3-3,50$' },
    { key: 'assets/icons/pyramid-icon.png', label: '6-18,50$\n5-15,75$\n4-10,00$\n3-5,00$' }
  ];

  private openHandler = (ev: Event) => {
    const detail = (ev as CustomEvent).detail;
    if (detail?.icons && Array.isArray(detail.icons)) {
      this.icons = detail.icons;
    }
    this.open();
  };

  ngOnInit(): void {
    window.addEventListener('openInfoModal', this.openHandler);
  }

  ngOnDestroy(): void {
    window.removeEventListener('openInfoModal', this.openHandler);
  }

  open() {
    this.visible = true;
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.visible = false;
    document.body.style.overflow = '';
    window.dispatchEvent(new CustomEvent('infoModalClosed', { detail: { closedAt: Date.now() } }));
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.visible) {
      this.close();
    }
  }

  formatLabel(label: string) {
    return label.split('\n').join('<br/>');
  }

  // -------------------------------
  // AUTOPLAY FUNCTIONALITY
  // -------------------------------

  autoplayActive = false;
  autoplayRemaining = 0; // remaining spins (Infinity allowed)
  stopOnWin = false;
  winThreshold = 0;
  balanceIncreaseTo = 0;
  balanceDecreaseTo = 0;
  currentCredit = 0; // updated via Box5 events

  // Start autoplay with number of spins
  async startAutoplay(spinCount: number) {
    this.autoplayRemaining = spinCount === Infinity ? Infinity : spinCount;
    this.autoplayActive = true;

    while (this.autoplayActive && (this.autoplayRemaining > 0 || this.autoplayRemaining === Infinity)) {
      const spinWin = await this.spinBox3Once();

      // Stop conditions
      if (this.stopOnWin && spinWin > 0) break;
      if (this.winThreshold && spinWin >= this.winThreshold) break;
      if (this.balanceIncreaseTo && this.currentCredit >= this.balanceIncreaseTo) break;
      if (this.balanceDecreaseTo && this.currentCredit <= this.balanceDecreaseTo) break;

      if (this.autoplayRemaining !== Infinity) this.autoplayRemaining--;
    }

    this.autoplayActive = false;
  }

  // Calls Box3 spin and returns total win
  private spinBox3Once(): Promise<number> {
    return new Promise(resolve => {
      const handler = (ev: any) => {
        window.removeEventListener('spinComplete', handler);
        resolve(ev.detail.totalWin);
      };
      window.addEventListener('spinComplete', handler);

      window.dispatchEvent(new CustomEvent('startSpinBox3'));
    });
  }

  // Methods to handle toggle buttons and text fields
  setStopOnWin(enabled: boolean) { this.stopOnWin = enabled; }
  setWinThreshold(value: number) { this.winThreshold = value; }
  setBalanceIncreaseTo(value: number) { this.balanceIncreaseTo = value; }
  setBalanceDecreaseTo(value: number) { this.balanceDecreaseTo = value; }

  // Update current credit (from Box5)
  updateCredit(newCredit: number) {
    this.currentCredit = newCredit;
  }

  // Stop autoplay manually
  stopAutoplay() {
    this.autoplayActive = false;
  }
}


