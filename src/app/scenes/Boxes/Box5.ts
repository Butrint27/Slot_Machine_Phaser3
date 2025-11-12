import Phaser from 'phaser';
import { BoxBase } from '../BoxBase/BoxBase';

export class Box5 extends BoxBase {
  private wonText!: Phaser.GameObjects.Text;
  private wonValueText!: Phaser.GameObjects.Text;
  private creditText!: Phaser.GameObjects.Text;
  private creditNumber!: Phaser.GameObjects.Text;

  private creditValue: number = 1000;
  private wonValue: number = 0;

  private infoButton!: Phaser.GameObjects.Image;
  private volumeButton!: Phaser.GameObjects.Image;
  private volumeMuteButton!: Phaser.GameObjects.Image;

  private isMuted: boolean = false;

  constructor(scene: Phaser.Scene) {
    super(scene);

    // Listen for other sounds to automatically mute them
    window.addEventListener('volumeChanged', (e: any) => {
      this.isMuted = e.detail.isMuted;
      this.scene.sound.mute = this.isMuted;
    });

    window.addEventListener('spinComplete', (e: any) => {
    const winAmount = e.detail?.totalWin || 0;
    if (winAmount > 0) {
      this.addWon(winAmount);
      this.addCredit(winAmount);
    }
  });
  }

  setImage() {
    // Buttons
    this.infoButton = this.scene.add.image(0, 0, 'info-button').setOrigin(0.5);
    this.volumeButton = this.scene.add.image(0, 0, 'volumeUp-button').setOrigin(0.5);
    this.volumeMuteButton = this.scene.add.image(0, 0, 'volumeMute-button').setOrigin(0.5);

    this.container.add([this.infoButton, this.volumeButton, this.volumeMuteButton]);

    // Default: sound active
    this.volumeButton.setVisible(true);
    this.volumeMuteButton.setVisible(false);

    this.infoButton.setInteractive({ useHandCursor: true });
    this.volumeButton.setInteractive({ useHandCursor: true });
    this.volumeMuteButton.setInteractive({ useHandCursor: true });

    this.infoButton.on('pointerdown', () => {
      this.playSound('sfx_click');
      window.dispatchEvent(new CustomEvent('openInfoModal', {
        detail: {
          icons: [
            { key: 'assets/icons/bug-icon.png', label: '6-7,50$\n5-3,75$\n4-1,50$\n3-0,05$' },
            { key: 'assets/icons/anubis-icon.png', label: '6-9,50$\n5-5,75$\n4-1,50$\n3-0,50$' },
            { key: 'assets/icons/cat-icon.png', label: '6-2,50$\n5-1,75$\n4-1,00$\n3-0,75$' },
            { key: 'assets/icons/cross-icon.png', label: '6-15,00$\n5-10,75$\n4-5,00$\n3-3,00$' },
            { key: 'assets/icons/crown-icon.png', label: '6-8,00$\n5-6,00$\n4-2,50$\n3-1,50$' },
            { key: 'assets/icons/eye-icon.png', label: '6-20,00$\n5-10,00$\n4-5,50$\n3-3,50$' },
            { key: 'assets/icons/pyramid-icon.png', label: '6-18,50$\n5-15,75$\n4-10,00$\n3-5,00$' }
          ]
        }
      }));
    });

    // **Sound toggle fixed**
    this.volumeButton.on('pointerdown', () => this.toggleVolume(true));  // click speaker → mute
    this.volumeMuteButton.on('pointerdown', () => this.toggleVolume(false)); // click muted → unmute

    // Won text
    this.wonText = this.scene.add.text(0, 0, 'WON', { fontSize: '50px', fontStyle: 'bold', color: '#f3bb4b', fontFamily: 'Arial' }).setOrigin(0.5);
    this.wonValueText = this.scene.add.text(0, 0, this.formatNumber(this.wonValue), { fontSize: '35px', fontStyle: 'bold', color: '#ffffff', fontFamily: 'Arial' }).setOrigin(0.5);

    this.container.add([this.wonText, this.wonValueText]);

    // Credit text
    this.creditText = this.scene.add.text(0, 0, 'CREDIT', { fontSize: '50px', fontStyle: 'bold', color: '#f3bb4b', fontFamily: 'Arial' }).setOrigin(0.5);
    this.creditNumber = this.scene.add.text(0, 0, this.formatNumber(this.creditValue), { fontSize: '35px', fontStyle: 'bold', color: '#ffffff', fontFamily: 'Arial' }).setOrigin(0.5);

    this.container.add([this.creditText, this.creditNumber]);
  }

  override setSizeAndPosition(x: number, y: number, width: number, height: number) {
    super.setSizeAndPosition(x, y, width, height);

    const screenWidth = this.scene.scale.width;
    let scaleFactor = 1;
    if (screenWidth < 600) scaleFactor = 0.7;
    else if (screenWidth < 900) scaleFactor = 0.85;

    const buttonScaleFactor = scaleFactor * (screenWidth < 600 ? 0.7 : 1);

    const mainFontSize = height * 0.22 * scaleFactor;
    const subFontSize = height * 0.18 * scaleFactor;

    this.creditText.setFontSize(mainFontSize);
    this.creditNumber.setFontSize(subFontSize);
    this.wonText.setFontSize(mainFontSize);
    this.wonValueText.setFontSize(subFontSize);

    const buttonScale = (height * 0.45 / this.infoButton.height) * buttonScaleFactor;
    this.infoButton.setScale(buttonScale);
    this.volumeButton.setScale(buttonScale);
    this.volumeMuteButton.setScale(buttonScale);

    const centerY = height / 2 + height * 0.1;
    const sidePadding = 20 * scaleFactor;
    const spacing = 10 * scaleFactor;

    this.creditText.setPosition(sidePadding + this.creditText.displayWidth / 2, centerY - mainFontSize * 0.5);
    this.creditNumber.setPosition(sidePadding + this.creditText.displayWidth / 2, centerY + mainFontSize * 0.4);

    const centerX = screenWidth / 2;
    this.wonText.setPosition(centerX, centerY - mainFontSize * 0.5);
    this.wonValueText.setPosition(centerX, centerY + mainFontSize * 0.4);

    const buttonsXStart = screenWidth - sidePadding - this.infoButton.displayWidth - this.volumeButton.displayWidth - spacing;
    this.infoButton.setPosition(buttonsXStart + this.infoButton.displayWidth / 2, centerY);
    this.volumeButton.setPosition(buttonsXStart + this.infoButton.displayWidth + spacing + this.volumeButton.displayWidth / 2, centerY);
    this.volumeMuteButton.setPosition(this.volumeButton.x, centerY);
  }

  toggleVolume(isMuted: boolean) {
    this.isMuted = isMuted;

    this.volumeButton.setVisible(!isMuted);      
    this.volumeMuteButton.setVisible(isMuted);   

    this.scene.sound.mute = this.isMuted;

    window.dispatchEvent(new CustomEvent('volumeChanged', { detail: { isMuted: this.isMuted } }));
  }

  playSound(key: string) {
    if (!this.isMuted) {
      const sound = this.scene.sound.get(key) || this.scene.sound.add(key);
      sound.play();
    }
  }

  getIsMuted() { return this.isMuted; }

  // -------------------------
  // Box3 integration: Win / Credit
  // -------------------------
  /** Set the won value display */
  setWonValue(value: number) {
    this.scene.tweens.addCounter({
      from: this.wonValue,
      to: value,
      duration: 500,
      onUpdate: (tween) => this.wonValueText.setText(this.formatNumber(tween.getValue() as number)),
    });
    this.wonValue = value;
  }

  /** Add a won amount (used by Box3 after spin) */
  addWon(value: number) {
    this.setWonValue(this.wonValue + value);
  }

  clearWon() {
    this.setWonValue(0);
  }

  /** Credit management */
  setCreditValue(value: number) {
    this.scene.tweens.addCounter({
      from: this.creditValue,
      to: value,
      duration: 500,
      onUpdate: (tween) => this.creditNumber.setText(this.formatNumber(tween.getValue() as number)),
    });
    this.creditValue = value;
  }

  addCredit(amount: number) {
    this.setCreditValue(this.creditValue + amount);
  }

  subtractCredit(amount: number) {
    this.setCreditValue(Math.max(0, this.creditValue - amount));
  }

  getCreditValue(): number {
    return this.creditValue;
  }

  /** Format numbers like "1.234,56" */
  private formatNumber(value: number): string {
    return new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  }
}





























