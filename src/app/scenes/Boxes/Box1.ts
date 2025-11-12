import { BoxBase } from '../BoxBase/BoxBase';
import Phaser from 'phaser';

export class Box1 extends BoxBase {
  private graphics!: Phaser.GameObjects.Graphics;
  private texts: Phaser.GameObjects.Text[] = []; // Store text objects

  private strokeWidth = 4;

  private colors = [
    { stroke: 0x00ff00, fill: 0x000000 }, // Green stroke, black background
    { stroke: 0x0000ff, fill: 0x000000 }, // Blue stroke, black background
    { stroke: 0x800080, fill: 0x000000 }, // Purple stroke, black background
    { stroke: 0xff0000, fill: 0x000000 }  // Red stroke, black background
  ];

  private labels = ['10,00 $', '100,00 $', '1.000,00 $', '10.000,00 $'];

  constructor(scene: Phaser.Scene) {
    super(scene);
  }

  // Initialize the graphics
  setRectangle() {
    this.graphics = this.scene.add.graphics();
    this.container.add(this.graphics); // Add graphics to container
  }

  override setSizeAndPosition(x: number, y: number, width: number, height: number) {
    super.setSizeAndPosition(x, y, width, height);

    if (!this.graphics) return;
    this.graphics.clear();

    const totalRects = 4;
    const gapBetweenPairs = width * 0.08; // Middle gap
    const smallGap = width * 0.02;        // Side gaps

    const availableWidth = width - gapBetweenPairs - (smallGap * (totalRects - 2));
    const rectWidth = availableWidth / totalRects;
    const rectHeight = height * 0.6;
    const rectY = (height - rectHeight) / 2;

    const rect1X = smallGap;
    const rect2X = rect1X + rectWidth + smallGap;
    const rect3X = rect2X + rectWidth + gapBetweenPairs -30;
    const rect4X = rect3X + rectWidth + smallGap -3;
    const positions = [rect1X, rect2X, rect3X, rect4X];

    for (let i = 0; i < totalRects; i++) {
      const { stroke, fill } = this.colors[i];
      const rectX = positions[i];

      // Draw the rectangle
      this.drawRect(rectX, rectY, rectWidth, rectHeight, stroke, fill);

      // Add or update text
      if (!this.texts[i]) {
        const textStyle = {
          fontSize: `${Math.floor(rectHeight * 0.35)}px`, // responsive font
          fontFamily: 'Arial',
          color: '#ffffff',
          align: 'center'
        };
        const text = this.scene.add.text(0, 0, this.labels[i], textStyle)
          .setOrigin(0.5);
        this.container.add(text); // Add text to container
        this.texts.push(text);
      }

      // Center text in rectangle
      this.texts[i].setPosition(rectX + rectWidth / 2, rectY + rectHeight / 2);
    }
  }

  private drawRect(x: number, y: number, w: number, h: number, strokeColor: number, fillColor: number) {
    const g = this.graphics;

    // Fill
    g.fillStyle(fillColor, 1);
    g.fillRect(x, y, w, h);

    // Stroke (inner)
    g.lineStyle(this.strokeWidth, strokeColor, 1);
    g.strokeRect(
      x + this.strokeWidth / 2,
      y + this.strokeWidth / 2,
      w - this.strokeWidth,
      h - this.strokeWidth
    );
  }
}




