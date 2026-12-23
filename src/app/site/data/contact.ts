import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';

/** A request to POST /contact, the same endpoint the old Contact Us page used (CreateContactDto). */
export interface ContactRequest {
  name: string;
  type: 'shishya' | 'abhimani';
  /** What it is about, for the admin's list of requests. */
  kind: 'group' | 'samashrayanam' | 'message';
  mobile: string;
  whatsappNumber?: string;
  postalAddress?: string;
  query?: string;
}

/** A 10-digit Indian mobile number from what was typed ("+91 98408 56233" → "9840856233"), or '' when it is not one. */
export function mobileOf(v: string): string {
  let d = (v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}

/** Words for the toast; the pages pass Transloco's translate for the root `contact.*` keys. English if none is given. */
type T = (key: string, params?: Record<string, unknown>) => string;
const EN: Record<string, string> = { name: 'Please write your name', write: 'Please write your {{what}}', short: 'A {{what}} has 10 digits. This one has {{n}}.', check: 'Please check the {{what}}. It should be 10 digits.', mobile: 'mobile number', whatsapp: 'WhatsApp number' };
const en: T = (k, p = {}) => EN[k].replace(/\{\{(\w+)\}\}/g, (_, x) => String(p[x]));

/** The first problem with a name and mobile number, in words for the toast, or '' when both are fine. */
export function problemOf(name: string, mobile: string, kind: 'mobile' | 'whatsapp' = 'mobile', t: T = en): string {
  const what = t(kind);
  if (!name.trim()) return t('name');
  if (!mobile.trim()) return t('write', { what });
  const d = mobile.replace(/\D/g, '');
  if (!mobileOf(mobile)) return d.length && d.length < 10 ? t('short', { what, n: d.length }) : t('check', { what });
  return '';
}

@Injectable({ providedIn: 'root' })
export class ContactSender {
  private http = inject(HttpClient);
  /** POST /contact, without the admin's debug toasts. */
  send(r: ContactRequest): Observable<unknown> {
    return this.http.post(environment.apiUrl + '/contact', r, { context: new HttpContext().set(QUIET, true) });
  }
}
