import { Component, input, linkedSignal } from '@angular/core';
import { AdIconComponent } from './ad-icon.component';

/** YouTube's picture of a video. Many of ours are talks over a black screen: a black or missing picture is not shown, a light cover is. */
@Component({
  selector: 'ad-video-cover',
  imports: [AdIconComponent],
  host: { class: 'vcover' },
  template: `<ad-icon name="play" />@if (id()) { <img crossorigin="anonymous" [src]="'https://i.ytimg.com/vi/' + id() + '/mqdefault.jpg'" alt="" [hidden]="!good()" (load)="look($any($event.target))"> }`,
})
export class VideoCoverComponent {
  /** The YouTube id, or '' for a video elsewhere. */
  id = input.required<string>();
  good = linkedSignal({ source: this.id, computation: () => false });

  look(img: HTMLImageElement) {
    // For a video it does not have, YouTube sends a small grey picture
    if (img.naturalWidth <= 120) return;
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    c.drawImage(img, 0, 0, 32, 18);
    const d = c.getImageData(0, 0, 32, 18).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
    this.good.set(sum / (d.length / 4) / 3 > 10);
  }
}
