import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PageBreadcrumbComponent } from '../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';
import { SAMASHRAYANAM_CONTENT } from './samashrayanam.content';

@Component({
  selector: 'app-samashrayanam',
  imports: [CommonModule, PageBreadcrumbComponent],
  templateUrl: './samashrayanam.component.html',
  styles: ``,
})
export class SamashrayanamComponent {
  readonly content = SAMASHRAYANAM_CONTENT;
  readonly s = this.content.samskarams;
}