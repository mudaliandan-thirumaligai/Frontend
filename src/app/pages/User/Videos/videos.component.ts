import { CommonModule } from '@angular/common';
import { PageBreadcrumbComponent } from '../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { Component, HostListener, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MediaService } from '../../../service/media.service';
import { videoEmbedUrl } from './video-embed';

@Component({
  selector: 'app-videos',
  imports: [PageBreadcrumbComponent, CommonModule],
  templateUrl: './videos.component.html',
  styleUrls: ['./videos.component.css'],
})
export class VideosComponent implements OnInit {

  videos: any[] = [];
  selectedVideo: SafeResourceUrl | null = null;

  constructor(
    private sanitizer: DomSanitizer,
    private mediaService: MediaService
  ) {}

  ngOnInit(): void {
    this.loadVideos();
  }

  private loadVideos() {
    this.mediaService.getVideos().subscribe({
      next: (data) => {
        this.videos = data.map(video => {
          const embedUrl = video.youtubeLink
            ? this.getEmbedUrl(video.youtubeLink)
            : '';

          return {
            title: video.eventName,
            description: video.description,
            url: embedUrl ? this.safe(embedUrl) : null
          };
        });
      },
      error: (err) => {
        console.error('Error loading videos', err);
      }
    });
  }

  private safe(embedUrl: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
  }

  /** See videoEmbedUrl in video-embed.ts (shared with the new site's Videos page). */
  private getEmbedUrl(rawUrl: string): string {
    return videoEmbedUrl(rawUrl);
  }

  openVideo(video: any) {
    this.selectedVideo = video.url;
  }

  closeVideo() {
    this.selectedVideo = null;
  }

  // 🔑 ESC KEY BINDING
  @HostListener('document:keydown.escape')
  onEscPressed() {
    if (this.selectedVideo) {
      this.closeVideo();
    }
  }
}