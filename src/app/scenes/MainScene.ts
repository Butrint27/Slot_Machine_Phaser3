import Phaser from 'phaser';
import { Box1 } from './Boxes/Box1';
import { Box2 } from './Boxes/Box2';
import { Box3 } from './Boxes/Box3';
import { Box4 } from './Boxes/Box4';
import { Box5 } from './Boxes/Box5';
import { BoxBase } from './BoxBase/BoxBase';

export class MainScene extends Phaser.Scene {
  private boxes: BoxBase[] = [];
  private bg!: Phaser.GameObjects.Image;

  constructor() {
    super({ key: 'MainScene' });
  }

  preload() {
    // Preload all assets
    this.load.image('bg', 'assets/images/background-egypt.jpg');
    this.load.image('scroll-horizontal', 'assets/images/slot-frame-horizontal.png');
    this.load.image('scroll-vertical', 'assets/images/slot-frame-vertical.png');
    this.load.image('spin-button', 'assets/images/spin-button.png');
    this.load.image('info-button', 'assets/images/info-button.png');
    this.load.image('volumeUp-button', 'assets/images/volumeUp-button.png');
    this.load.image('slot-frame-2', 'assets/images/slot-frame-2.png');
    this.load.image('volumeMute-button', 'assets/images/volumeMute-button.png');

    // Icon images
    this.load.image('bug-icon', 'assets/icons/bug-icon.png');
    this.load.image('anubis-icon', 'assets/icons/anubis-icon.png');
    this.load.image('cat-icon', 'assets/icons/cat-icon.png');
    this.load.image('cross-icon', 'assets/icons/cross-icon.png');
    this.load.image('crown-icon', 'assets/icons/crown-icon.png');
    this.load.image('eye-icon', 'assets/icons/eye-icon.png');
    this.load.image('pyramid-icon', 'assets/icons/pyramid-icon.png');

    //Sound Effect
    this.load.audio('sfx_click', 'assets/sounds/button-click.wav');
  }

  create() {
    // 🏜️ Background setup
    this.bg = this.add.image(0, 0, 'bg').setOrigin(0, 0);
    this.scaleBackground(this.scale.width, this.scale.height);

    // Listen for resize to keep background scaled
    this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
        this.scaleBackground(gameSize.width, gameSize.height);
        this.setBoxLayout(gameSize.width, gameSize.height);
    });

    const w = this.scale.width;
    const h = this.scale.height;

    // 🧱 Create boxes in order
    const box1 = new Box1(this); // Top
    box1.setRectangle();

    const box2 = new Box2(this); // Left
    box2.setImage();

    const box5 = new Box5(this); // Bottom
    box5.setImage();

    const box3 = new Box3(this, box5, box2); // Middle (needs Box5 ref for won/credit updates)
    box3.setImage();

    const box4 = new Box4(this, box3, box2, box5); // Right
    box4.setImageAndButtons();

    // 🧩 Store boxes in order
    this.boxes = [box1, box2, box3, box4, box5];

    // 🧩 Layout placement
    this.setBoxLayout(w, h);
  }

  /**
   * 📐 Position and size boxes responsively
   */
  private setBoxLayout(width: number, height: number) {
    const [box1, box2, box3, box4, box5] = this.boxes;

    const topHeight = height * 0.15;
    const bottomHeight = height * 0.15;

    // 🟥 Top box full width
    box1.setSizeAndPosition(0, 0, width, topHeight);

    if (width > 800) {
      // 💻 Desktop layout
      const middleHeight = height - topHeight - bottomHeight;

      box2.setSizeAndPosition(0, topHeight, width * 0.2, middleHeight); // Left
      box3.setSizeAndPosition(width * 0.2, topHeight, width * 0.6, middleHeight); // Middle
      box4.setSizeAndPosition(width * 0.8, topHeight, width * 0.2, middleHeight); // Right
      box5.setSizeAndPosition(0, topHeight + middleHeight, width, bottomHeight); // Bottom
    } else {
      // 📱 Mobile/Tablet stacked
      const availableHeight = height - topHeight;

      let middleHeight: number;
      if (width > 500) {
        middleHeight = availableHeight * 0.5; // Tablet
      } else {
        middleHeight = availableHeight * 0.6; // Mobile
      }

      const remainingHeight = availableHeight - middleHeight;
      const sideHeight = remainingHeight * 0.4;
      const bottomHeightAdjusted = remainingHeight - sideHeight;

      // Middle (Box3)
      box3.setSizeAndPosition(0, topHeight, width, middleHeight);

      // Left (Box2)
      box2.setSizeAndPosition(0, topHeight + middleHeight, width / 2, sideHeight);

      // Right (Box4)
      box4.setSizeAndPosition(width / 2, topHeight + middleHeight, width / 2, sideHeight);

      // Bottom (Box5)
      box5.setSizeAndPosition(0, topHeight + middleHeight + sideHeight, width, bottomHeightAdjusted);
    }
  }

  private scaleBackground(width: number, height: number) {
    if (!this.bg) return;

    const scaleX = width / this.bg.width;
    const scaleY = height / this.bg.height;
    const scale = Math.max(scaleX, scaleY); // Cover entire screen

    this.bg.setScale(scale);
    this.bg.setPosition(0, 0);
  }
}



