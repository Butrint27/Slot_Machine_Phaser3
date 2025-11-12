import Phaser from 'phaser';

export class BoxBase {
  protected scene: Phaser.Scene;
  public container: Phaser.GameObjects.Container;
  private border!: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.container = this.scene.add.container(0, 0);

    // Add border
   /* this.border = this.scene.add.graphics();
    this.border.lineStyle(1, 0xff0000); // red border, thickness 4
    this.container.add(this.border); */
  }

  setSizeAndPosition(x: number, y: number, width: number, height: number) {
    this.container.setPosition(x, y);

    // Draw border red
  /*  this.border.clear();
    this.border.lineStyle(1, 0xff0000);
    this.border.strokeRect(0, 0, width, height); */
  }
}



