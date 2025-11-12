// scenes/Box3.ts
import Phaser from 'phaser';
import { BoxBase } from '../BoxBase/BoxBase';
import { Box5 } from './Box5';
import { Box2 } from './Box2';

type MatchCluster = {
  positions: { row: number; col: number }[];
  symbolKey: string;
};

export class Box3 extends BoxBase {
  private img!: Phaser.GameObjects.Image;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private icons: Phaser.GameObjects.Image[][] = [];
  private readonly iconKeys = [
    'bug-icon', 'anubis-icon', 'cat-icon', 
    'cross-icon', 'crown-icon', 'eye-icon', 'pyramid-icon'
  ];

  private readonly cols = 5;
  private readonly rows = 3;
  private iconsCreated = false;

  private box5Ref!: Box5;
  private box2Ref!: Box2;

  private prizes: Record<string, Record<number, number>> = {
    'bug-icon': { 3: 0.05, 4: 1.5, 5: 3.75 },
    'anubis-icon': { 3: 0.5, 4: 1.5, 5: 5.75 },
    'cat-icon': { 3: 0.75, 4: 1.0, 5: 1.75 },
    'cross-icon': { 3: 3.0, 4: 5.0, 5: 10.75 },
    'crown-icon': { 3: 1.5, 4: 2.5, 5: 6.75 },
    'eye-icon': { 3: 3.5, 4: 5.5, 5: 10.0 },
    'pyramid-icon': { 3: 5.0, 4: 10.0, 5: 15.75 }
  };

  private lastSpinWin = 0;

  // Modal settings
  private activeToggles: Record<string, boolean> = {};
  private activeInputs: Record<string, number> = {};

  constructor(scene: Phaser.Scene, box5: Box5, box2: Box2) {
    super(scene);
    this.box5Ref = box5;
    this.box2Ref = box2;

    // Listen for Angular autoplay modal
    window.addEventListener('autoplayConfirmed', (e: any) => {
      const detail = e.detail;
      this.applyAutoplaySettings(detail.toggles, detail.inputs);

      const autoplayCount = parseInt(detail.autoplay);
      if (!isNaN(autoplayCount) && autoplayCount > 0) {
        this.startAutoplay(autoplayCount);
      }
    });
  }

  private applyAutoplaySettings(
    toggles: { label: string; value: boolean }[],
    inputs: { label: string; value: number }[]
  ) {
    this.activeToggles = {};
    toggles.forEach(t => this.activeToggles[t.label] = t.value);

    this.activeInputs = {};
    inputs.forEach(i => this.activeInputs[i.label] = i.value);

    console.log('Applied toggles:', this.activeToggles);
    console.log('Applied inputs:', this.activeInputs);
  }

  // -------------------------------
  // Set slot frame & grid
  // -------------------------------
  setImage() {
    this.img = this.scene.add.image(0, 0, 'slot-frame-2').setOrigin(0, 0);
    this.container.add(this.img);

    this.gridGraphics = this.scene.add.graphics();
    this.container.add(this.gridGraphics);
  }

  override setSizeAndPosition(x: number, y: number, width: number, height: number) {
    super.setSizeAndPosition(x, y, width, height);
    if (!this.img) return;

    const scale = Math.min(width / this.img.width, height / this.img.height);
    this.img.setScale(scale);

    const displayW = this.img.width * scale;
    const displayH = this.img.height * scale;
    const offsetX = (width - displayW) / 2;
    const offsetY = (height - displayH) / 2;

    this.img.setPosition(offsetX, offsetY);
    this.drawGrid(offsetX, offsetY, displayW, displayH);

    if (!this.iconsCreated) {
      this.createIcons(offsetX, offsetY, displayW, displayH);
      this.iconsCreated = true;
    } else {
      this.updateIconPositions(offsetX, offsetY, displayW, displayH);
    }
  }

  private drawGrid(offsetX: number, offsetY: number, displayW: number, displayH: number) {
    const cellW = displayW / this.cols;
    this.gridGraphics.clear();
    this.gridGraphics.lineStyle(0.5, 0xFFD700, 1);
    for (let c = 0; c <= this.cols; c++) {
      const xPos = offsetX + c * cellW;
      this.gridGraphics.moveTo(xPos, offsetY);
      this.gridGraphics.lineTo(xPos, offsetY + displayH);
    }
    this.gridGraphics.strokePath();
  }

  private createIcons(offsetX: number, offsetY: number, displayW: number, displayH: number) {
    const cellW = displayW / this.cols;
    const cellH = displayH / this.rows;
    this.icons = [];

    for (let r = 0; r < this.rows; r++) {
      const rowIcons: Phaser.GameObjects.Image[] = [];
      for (let c = 0; c < this.cols; c++) {
        const key = Phaser.Utils.Array.GetRandom(this.iconKeys);
        const icon = this.scene.add.image(0, 0, key).setOrigin(0.5);
        this.container.add(icon);
        rowIcons.push(icon);
      }
      this.icons.push(rowIcons);
    }

    this.updateIconPositions(offsetX, offsetY, displayW, displayH);
  }

  private updateIconPositions(offsetX: number, offsetY: number, displayW: number, displayH: number) {
    const cellW = displayW / this.cols;
    const cellH = displayH / this.rows;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const icon = this.icons[r][c];
        if (!icon) continue;
        icon.setPosition(offsetX + c * cellW + cellW / 2, offsetY + r * cellH + cellH / 2);
        icon.setScale(Math.min(cellW, cellH) * 0.6 / icon.width);
      }
    }
  }

  // -------------------------------
  // Spin once
  // -------------------------------
  public spinOnce(durationPerColumn = 3000): Promise<number> {
    return new Promise(resolve => {
      if (!this.icons || this.icons.length === 0) return resolve(0);

      const cellH = this.img.displayHeight / this.rows;
      const offsetY = this.img.y - this.img.displayHeight * this.img.originY;
      let columnsFinished = 0;
      this.lastSpinWin = 0;

      for (let c = 0; c < this.cols; c++) {
        const colIcons = this.icons.map(row => row[c]);
        const spinStart = this.scene.time.now;
        const spinDuration = durationPerColumn + c * 400;

        const step = () => {
          const elapsed = this.scene.time.now - spinStart;
          if (elapsed >= spinDuration) {
            colIcons.forEach((icon, rowIdx) => {
              icon.y = offsetY + rowIdx * cellH + cellH / 2;
              icon.setTexture(Phaser.Utils.Array.GetRandom(this.iconKeys));
            });

            columnsFinished++;
            if (columnsFinished === this.cols) {
              const matches = this.checkMatches();
              if (matches.length > 0) this.animateMatchesAndPay(matches);
              resolve(this.lastSpinWin);
              window.dispatchEvent(new CustomEvent('spinComplete', { detail: { totalWin: this.lastSpinWin } }));
            }
            return;
          }

          colIcons.forEach(icon => {
            icon.y += cellH / 5;
            if (icon.y > offsetY + (this.rows - 1) * cellH + cellH / 2) {
              icon.y = offsetY + 0 * cellH + cellH / 2;
              icon.setTexture(Phaser.Utils.Array.GetRandom(this.iconKeys));
            }
          });

          this.scene.time.delayedCall(16, step);
        };

        step();
      }
    });
  }

  // -------------------------------
  // Autoplay (Box3-only, using modal toggles/inputs)
  // -------------------------------
  private async startAutoplay(times: number) {
    console.log(`Autoplay starting for ${times} spins`);

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    for (let i = 0; i < times; i++) {
      const win = await this.spinOnce();
      console.log(`Spin ${i + 1} win: ${win}`);

      // Stop conditions based on modal settings
      if (this.activeToggles['On any win'] && win > 0) break;
      if (this.activeInputs['If an individual win exceeds'] &&
          win >= this.activeInputs['If an individual win exceeds']) break;

      if (i < times - 1) await delay(2000);
    }

    console.log('Autoplay finished');
  }

  // -------------------------------
  // Matches
  // -------------------------------
  public checkMatches(): MatchCluster[] {
    const matches: MatchCluster[] = [];
    const visited: boolean[][] = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));

    const directions = [
      { dr: -1, dc: 0 }, { dr: 1, dc: 0 },
      { dr: 0, dc: -1 }, { dr: 0, dc: 1 }
    ];

    const inBounds = (r: number, c: number) => r >= 0 && r < this.rows && c >= 0 && c < this.cols;

    const floodFill = (r: number, c: number, key: string, cluster: { row: number; col: number }[]) => {
      if (!inBounds(r, c) || visited[r][c] || this.icons[r][c].texture.key !== key) return;
      visited[r][c] = true;
      cluster.push({ row: r, col: c });
      directions.forEach(d => floodFill(r + d.dr, c + d.dc, key, cluster));
    };

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!visited[r][c]) {
          const cluster: { row: number; col: number }[] = [];
          floodFill(r, c, this.icons[r][c].texture.key, cluster);
          if (cluster.length >= 3) matches.push({ positions: cluster, symbolKey: this.icons[r][c].texture.key });
        }
      }
    }

    return matches;
  }

  private animateMatchesAndPay(clusters: MatchCluster[]) {
    let totalWin = 0;
    clusters.forEach(cluster => {
      totalWin += this.getPrize(cluster.symbolKey, cluster.positions.length);
      cluster.positions.forEach(pos => {
        const icon = this.icons[pos.row][pos.col];
        if (!icon) return;
        this.scene.tweens.add({
          targets: icon,
          scale: icon.scale * 1.3,
          angle: 360,
          duration: 400,
          yoyo: true,
          ease: 'Cubic.easeOut'
        });
      });
    });
    this.lastSpinWin = totalWin;
  }

  private getPrize(key: string, count: number): number {
    const table = this.prizes[key];
    if (!table) return 0;
    if (count >= 5) return table[5] || 0;
    if (count === 4) return table[4] || 0;
    if (count === 3) return table[3] || 0;
    return 0;
  }
}












