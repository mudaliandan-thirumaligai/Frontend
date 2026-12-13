import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import { PageBreadcrumbComponent } from '../../../shared/components/common/page-breadcrumb/page-breadcrumb.component';

import {
  BANK_PAGE_CONTENT,
  BANK_TABS,
  BankSection
} from './bank-details.content';


interface DetailRow {
  key: string;
  label: string;
  value: string;
  copyable: boolean;
}


@Component({
  selector: 'app-bank-details',

  imports: [
    CommonModule,
    PageBreadcrumbComponent
  ],

  templateUrl: './bank-details.component.html',

  styles: ``
})


export class BankDetailsComponent {

  // ================= PAGE CONTENT =================

  pageContent = BANK_PAGE_CONTENT;


  // ================= BANK TABS =================

  tabs: BankSection[] = BANK_TABS;


  // ================= SELECTED TAB =================

  selectedTab: BankSection = this.tabs[0];

  rows: DetailRow[] = this.buildRows(this.selectedTab);


  // ================= COPY FUNCTIONALITY =================

  copiedKey: string | null = null;


  selectTab(tab: BankSection) {
    this.selectedTab = tab;

    this.rows = this.buildRows(tab);

    this.copiedKey = null;
  }


  async copy(row: DetailRow) {
    try {

      await navigator.clipboard.writeText(row.value);

      this.copiedKey = row.key;

      setTimeout(() => {
        if (this.copiedKey === row.key) {
          this.copiedKey = null;
        }
      }, 1800);

    } catch {
      // Clipboard API blocked (e.g. non-HTTPS)
    }
  }


  // ================= CONTACT HELPERS =================

  telHref(phone: string) {
    return 'tel:' + phone.replace(/\s+/g, '');
  }


  // ================= TRACK BY =================

  trackByKey = (_: number, row: DetailRow) => row.key;


  // ================= BUILD BANK DETAIL ROWS =================

  private buildRows(tab: BankSection): DetailRow[] {

    const d = tab.bankDetails;

    if (!d) {
      return [];
    }

    const all: {
      key: string;
      label: string;
      value?: string;
      copyable: boolean;
    }[] = [

      {
        key: 'bank',
        label: 'Bank',
        value: d.bank,
        copyable: false
      },

      {
        key: 'name',
        label: 'Account name',
        value: d.name,
        copyable: true
      },

      {
        key: 'account',
        label: 'Account number',
        value: d.account,
        copyable: true
      },

      {
        key: 'ifsc',
        label: 'IFSC',
        value: d.ifsc,
        copyable: true
      },

      {
        key: 'type',
        label: 'Account type',
        value: d.type,
        copyable: false
      },

      {
        key: 'micr',
        label: 'MICR',
        value: d.micr,
        copyable: false
      },

      {
        key: 'branch',
        label: 'Branch',
        value: d.branch,
        copyable: false
      },

      {
        key: 'address',
        label: 'Address',
        value: d.address,
        copyable: false
      }

    ];


    return all

      .filter((r) => !!r.value?.trim())

      .map((r) => ({
        ...r,
        value: r.value!.trim()
      }));

  }

}