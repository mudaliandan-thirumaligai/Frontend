import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PageBreadcrumbComponent } from '../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';

import { ABOUT_CONTENT } from './about-thirumaligai.content';

@Component({
  selector: 'app-about-thirumaligai',
  imports: [
    CommonModule,
    PageBreadcrumbComponent,
  ],
  templateUrl: './about-thirumaligai.component.html',
  styles: ``
})
export class AboutThirumaligaiComponent {

  // Static content
  aboutContent = ABOUT_CONTENT;

  // Image modal
  showImageModal: boolean = false;

  openModal() {
    this.showImageModal = true;
  }

  closeModal() {
    this.showImageModal = false;
  }

  // PDF URLs
  oldPhotosPdf = 'https://drive.google.com/file/d/1T_8CKbC5SbyhrGTntTuYraB7tHTy-Mt2/view?usp=drive_link';

  yatirajaPadukaPdf = 'https://drive.google.com/file/d/1Zyd5wkJJhraOIxTIZwSgPIAcgLkHmNKb/view?usp=drive_link';

  sadabhishekaPdf = 'https://drive.google.com/file/d/1Au45MErn2zPC2cZrPOEVWo41p_BF6N3s/view?usp=drive_link';

  mudaliandanVaibhavamPdf = 'https://drive.google.com/file/d/1NYYb7KXbtzqUyJrLT4YbVRu0bii9amEW/view?usp=drive_link';

  // Resolve document URLs dynamically
  getDocumentUrl(key: string): string {
    const documents: Record<string, string> = {
      oldPhotosPdf: this.oldPhotosPdf,
      yatirajaPadukaPdf: this.yatirajaPadukaPdf,
      sadabhishekaPdf: this.sadabhishekaPdf,
      mudaliandanVaibhavamPdf: this.mudaliandanVaibhavamPdf
    };

    return documents[key] || '';
  }

}