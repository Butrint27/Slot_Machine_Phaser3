import { Component, signal, ViewChild } from '@angular/core';
import { Game } from './game/game';
import { InfoModal } from './info-modal/info-modal';
import { AutoplayModal } from "./autoplay-modal/autoplay-modal";
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Game, InfoModal, AutoplayModal],
  template: `
    <app-game></app-game>
    <app-info-modal></app-info-modal>
    <app-autoplay-modal></app-autoplay-modal>
  `
})
export class App {
 
}

