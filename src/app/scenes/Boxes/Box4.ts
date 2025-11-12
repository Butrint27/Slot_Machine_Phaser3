import { BoxBase } from '../BoxBase/BoxBase';
import Phaser from 'phaser';
import { Box2 } from './Box2';
import { Box5 } from './Box5';

export class Box4 extends BoxBase {
  private img!: Phaser.GameObjects.Image;

  private btnLeft!: Phaser.GameObjects.Graphics;
  private btnRight!: Phaser.GameObjects.Graphics;
  private btnLeftText!: Phaser.GameObjects.Text;
  private btnRightText!: Phaser.GameObjects.Text;

  private btnLeftHit!: Phaser.GameObjects.Rectangle;
  private btnRightHit!: Phaser.GameObjects.Rectangle;

  private btnLeftClicked = false;
  private btnRightClicked = false;

  private btnLeftRect = { x: 0, y: 0, w: 0, h: 0 };
  private btnRightRect = { x: 0, y: 0, w: 0, h: 0 };

  private box3Ref!: any;
  private box2Ref!: Box2;
  private box5Ref!: Box5;

  private sfxClick!: Phaser.Sound.BaseSound;

  constructor(scene: Phaser.Scene, box3: any, box2: Box2, box5: Box5) {
    super(scene);
    this.box3Ref = box3;
    this.box2Ref = box2;
    this.box5Ref = box5;

    // Add the click sound
    this.sfxClick = scene.sound.add('sfx_click');

    // Restore left button after modal closes
    window.addEventListener('autoplayModalClosed', () => {
      if (this.btnLeftClicked) {
        this.btnLeftClicked = false;
        this.updateButtonStyle(this.btnLeft, this.btnLeftText, this.btnLeftClicked, 0xe9b54d, true);
      }
    });
  }

  setImageAndButtons() {
    // --- SPIN BUTTON ---
    this.img = this.scene.add.image(0, 0, 'spin-button').setOrigin(0, 0);
    this.img.setInteractive({ useHandCursor: true });
    this.img.on('pointerdown', async () => {
      if (!this.box3Ref || !this.box2Ref || !this.box5Ref) return;

      const bet = this.box2Ref.getCurrentValue();

      if (this.box5Ref.getCreditValue() >= bet) {
        this.box5Ref.subtractCredit(bet); // deduct bet

        const duration = this.btnRightClicked ? 1000 : 4000; // FAST mode reduces spin duration
        await this.box3Ref.spinOnce(duration); // spin
      } else {
        console.warn('Not enough credit!');
      }
    });
    this.container.add(this.img);

    // --- BUTTONS ---
    this.btnLeft = this.scene.add.graphics();
    this.btnRight = this.scene.add.graphics();

    this.btnLeftText = this.scene.add.text(0, 0, 'AUTO', {
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#644404',
      fontFamily: 'Arial',
    }).setOrigin(0.5);

    this.btnRightText = this.scene.add.text(0, 0, 'FAST', {
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#644404',
      fontFamily: 'Arial',
    }).setOrigin(0.5);

    this.btnLeftHit = this.scene.add.rectangle(0, 0, 1, 1, 0x000000, 0)
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true });

    this.btnRightHit = this.scene.add.rectangle(0, 0, 1, 1, 0x000000, 0)
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true });

    this.setupButtonInteractions();

    this.container.add([
      this.img,
      this.btnLeft,
      this.btnRight,
      this.btnLeftHit,
      this.btnRightHit,
      this.btnLeftText,
      this.btnRightText
    ]);
  }

  private setupButtonInteractions() {
    // LEFT button hover & click
    this.btnLeftHit.on('pointerover', () => {
      this.scene.input.manager.canvas.style.cursor = 'pointer';
      if (!this.btnLeftClicked) this.btnLeftText.setColor('#ffffff');
    });
    this.btnLeftHit.on('pointerout', () => {
      this.scene.input.manager.canvas.style.cursor = 'default';
      if (!this.btnLeftClicked) this.btnLeftText.setColor('#644404');
    });
    this.btnLeftHit.on('pointerdown', () => {
      // Play click sound if volume not muted
      if (!this.scene.sound.mute) this.sfxClick.play();

      this.btnLeftClicked = !this.btnLeftClicked;
      this.updateButtonStyle(this.btnLeft, this.btnLeftText, this.btnLeftClicked, 0xe9b54d, true);
      window.dispatchEvent(new CustomEvent('openAutoplayModal'));
    });

    // RIGHT button hover & click
    this.btnRightHit.on('pointerover', () => {
      this.scene.input.manager.canvas.style.cursor = 'pointer';
      if (!this.btnRightClicked) this.btnRightText.setColor('#ffffff');
    });
    this.btnRightHit.on('pointerout', () => {
      this.scene.input.manager.canvas.style.cursor = 'default';
      if (!this.btnRightClicked) this.btnRightText.setColor('#644404');
    });
    this.btnRightHit.on('pointerdown', () => {
      // Play click sound if volume not muted
      if (!this.scene.sound.mute) this.sfxClick.play();

      this.btnRightClicked = !this.btnRightClicked;
      this.updateButtonStyle(this.btnRight, this.btnRightText, this.btnRightClicked, 0xe9b64d, false);
    });
  }

  private updateButtonStyle(
    btn: Phaser.GameObjects.Graphics,
    text: Phaser.GameObjects.Text,
    clicked: boolean,
    originalColor: number,
    isLeft: boolean
  ) {
    btn.clear();
    const rect = isLeft ? this.btnLeftRect : this.btnRightRect;
    const radius = rect.h / 2;
    const fillColor = clicked ? 0x000000 : originalColor;
    const lineColor = clicked ? 0x000000 : 0xb08c2e;

    btn.fillStyle(fillColor, 1);
    btn.lineStyle(5, lineColor, 1);

    const corners = isLeft
      ? { tl: radius, tr: 0, bl: radius, br: 0 }
      : { tl: 0, tr: radius, bl: 0, br: radius };

    btn.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, corners);
    btn.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, corners);

    text.setColor(clicked ? '#ffffff' : '#644404');
    text.setPosition(rect.x + rect.w / 2, rect.y + rect.h / 2);
  }

  override setSizeAndPosition(x: number, y: number, width: number, height: number) {
    super.setSizeAndPosition(x, y, width, height);
    if (!this.img) return;

    const scale = Math.min(width / this.img.width, height / this.img.height) * 0.7;
    this.img.setScale(scale);
    const displayWidth = this.img.width * scale;
    const displayHeight = this.img.height * scale;
    const offsetX = (width - displayWidth) / 2;
    const offsetY = height * 0.15;
    this.img.setPosition(offsetX, offsetY);

    const buttonWidth = width * 0.35;
    const buttonHeight = height * 0.15;
    const buttonY = offsetY + displayHeight + height * 0.08;
    const gap = width * 0.04;
    const startX = (width - (buttonWidth * 2 + gap)) / 2;

    this.btnLeftRect = { x: startX, y: buttonY, w: buttonWidth, h: buttonHeight };
    this.btnRightRect = { x: startX + buttonWidth + gap, y: buttonY, w: buttonWidth, h: buttonHeight };

    // Draw buttons with current state
    this.updateButtonStyle(this.btnLeft, this.btnLeftText, this.btnLeftClicked, 0xe9b54d, true);
    this.updateButtonStyle(this.btnRight, this.btnRightText, this.btnRightClicked, 0xe9b64d, false);

    // Position hitboxes
    this.btnLeftHit.setPosition(this.btnLeftRect.x, this.btnLeftRect.y).setDisplaySize(buttonWidth, buttonHeight);
    this.btnRightHit.setPosition(this.btnRightRect.x, this.btnRightRect.y).setDisplaySize(buttonWidth, buttonHeight);
  }
}

















