// scenes/Box2.ts
import { BoxBase } from '../BoxBase/BoxBase';
import Phaser from 'phaser';

export class Box2 extends BoxBase {
  private img!: Phaser.GameObjects.Image;
  private betText!: Phaser.GameObjects.Text;
  private numberText!: Phaser.GameObjects.Text;

  private btnLeft!: Phaser.GameObjects.Graphics;
  private btnRight!: Phaser.GameObjects.Graphics;
  private btnLeftText!: Phaser.GameObjects.Text;
  private btnRightText!: Phaser.GameObjects.Text;

  private btnLeftHit!: Phaser.GameObjects.Rectangle;
  private btnRightHit!: Phaser.GameObjects.Rectangle;

  private currentValue: number = 0.13;
  private readonly step: number = 0.06;

  private sfxClick!: Phaser.Sound.BaseSound;

  /** Callback for when the bet changes */
  public onBetChanged?: (newBet: number) => void;

  constructor(scene: Phaser.Scene) {
    super(scene);
    // Add the click sound
    this.sfxClick = scene.sound.add('sfx_click');
  }

  setImage() {
    this.img = this.scene.add.image(0, 0, 'scroll-vertical').setOrigin(0.5, 0.5);
    this.container.add(this.img);

    this.betText = this.scene.add.text(0, 0, 'BET', {
      fontFamily: 'Arial',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#47230d',
    }).setOrigin(0.5);
    this.container.add(this.betText);

    this.numberText = this.scene.add.text(0, 0, this.currentValue.toFixed(2), {
      fontFamily: 'Arial',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#b58b37',
    }).setOrigin(0.5);
    this.container.add(this.numberText);

    // Buttons
    this.btnLeft = this.scene.add.graphics();
    this.btnRight = this.scene.add.graphics();
    this.container.add([this.btnLeft, this.btnRight]);

    this.btnLeftText = this.scene.add.text(0, 0, '-', { fontSize: '20px', fontStyle: 'bold', color: '#644404', fontFamily: 'Arial' }).setOrigin(0.5);
    this.btnRightText = this.scene.add.text(0, 0, '+', { fontSize: '20px', fontStyle: 'bold', color: '#644404', fontFamily: 'Arial' }).setOrigin(0.5);
    this.container.add([this.btnLeftText, this.btnRightText]);

    // Hit areas
    this.btnLeftHit = this.scene.add.rectangle(0, 0, 1, 1, 0, 0).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.btnRightHit = this.scene.add.rectangle(0, 0, 1, 1, 0, 0).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.container.add([this.btnLeftHit, this.btnRightHit]);

    // Hover effects
    this.btnLeftHit.on('pointerover', () => this.btnLeftText.setColor('#ffffff'));
    this.btnLeftHit.on('pointerout', () => this.btnLeftText.setColor('#644404'));
    this.btnRightHit.on('pointerover', () => this.btnRightText.setColor('#ffffff'));
    this.btnRightHit.on('pointerout', () => this.btnRightText.setColor('#644404'));

    // Click events with sound respecting Box5 volume state
    this.btnLeftHit.on('pointerdown', () => {
      if (!this.scene.sound.mute) this.sfxClick.play();
      this.changeValue(-1);
    });

    this.btnRightHit.on('pointerdown', () => {
      if (!this.scene.sound.mute) this.sfxClick.play();
      this.changeValue(1);
    });
  }

  /** Increase or decrease value */
  private changeValue(direction: 1 | -1) {
    if (direction === 1) {
      this.currentValue = parseFloat((this.currentValue + this.step).toFixed(2));
    } else {
      this.currentValue = Math.max(0.13, parseFloat((this.currentValue - this.step).toFixed(2)));
    }

    this.updateNumberText();

    // Trigger callback
    if (this.onBetChanged) {
      this.onBetChanged(this.currentValue);
    }
  }

  private updateNumberText() {
    this.numberText.setText(this.currentValue.toFixed(2));
  }

  public getCurrentValue(): number {
    return this.currentValue;
  }

  setNumber(value: number, color = '#b58b37', fontSize = 22) {
    this.numberText.setText(value.toFixed(2));
    this.numberText.setStyle({ fontSize: `${fontSize}px`, color });
  }

  override setSizeAndPosition(x: number, y: number, width: number, height: number) {
    super.setSizeAndPosition(x, y, width, height);

    if (!this.img) return;

    let scale = Math.min(width / this.img.width, height / this.img.height) * 0.85;
    if (this.scene.scale.width <= 768) scale *= 1.3;

    this.img.setScale(scale).setPosition(width / 2, height * 0.4);

    const imgTop = this.img.y - this.img.displayHeight / 2;
    const imgBottom = this.img.y + this.img.displayHeight / 2;

    this.betText.setStyle({ fontSize: `${Math.round(this.img.displayHeight * 0.12)}px` });
    this.betText.setPosition(this.img.x, imgTop + this.img.displayHeight * 0.38);

    this.numberText.setStyle({ fontSize: `${Math.round(this.img.displayHeight * 0.14)}px` });
    this.numberText.setPosition(this.img.x, imgTop + this.img.displayHeight * 0.55);

    const btnWidth = width * 0.35;
    const btnHeight = height * 0.15;
    const btnY = imgBottom + height * 0.05;
    const gap = width * 0.04;
    const leftX = width / 2 - btnWidth / 2 - gap / 2;
    const rightX = width / 2 + btnWidth / 2 + gap / 2;
    const radius = btnHeight / 2;

    this.btnLeft.clear().fillStyle(0xe9b54d, 1).lineStyle(5, 0xb08c2e, 1)
      .fillRoundedRect(leftX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, { tl: radius, bl: radius, tr: 0, br: 0 })
      .strokeRoundedRect(leftX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, { tl: radius, bl: radius, tr: 0, br: 0 });

    this.btnRight.clear().fillStyle(0xe9b64d, 1).lineStyle(5, 0xb08c2e, 1)
      .fillRoundedRect(rightX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, { tl: 0, bl: 0, tr: radius, br: radius })
      .strokeRoundedRect(rightX - btnWidth / 2, btnY - btnHeight / 2, btnWidth, btnHeight, { tl: 0, bl: 0, tr: radius, br: radius });

    this.btnLeftText.setPosition(leftX, btnY);
    this.btnRightText.setPosition(rightX, btnY);

    this.btnLeftHit.setPosition(leftX, btnY).setDisplaySize(btnWidth, btnHeight);
    this.btnRightHit.setPosition(rightX, btnY).setDisplaySize(btnWidth, btnHeight);
  }
}




