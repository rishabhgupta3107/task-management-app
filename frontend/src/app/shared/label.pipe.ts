import { Pipe, PipeTransform } from '@angular/core';

const LABELS: Record<string, string> = {
  TO_DO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  KPI: 'Number',
  LINE: 'Trend line',
  BAR: 'Bars by day',
  DONUT: 'Split by channel',
  TABLE: 'Table',
  SUM: 'Sum',
  AVG: 'Average',
  LAST: 'Latest',
  NONE: 'Off',
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  PAID_ADS: 'Paid ads',
  SEO: 'SEO',
  SOCIAL: 'Social',
  EMAIL: 'Email',
  BLANK: 'Blank',
};

/** Turns backend enum values (IN_PROGRESS, PAID_ADS) into sentence-case labels. */
@Pipe({ name: 'label' })
export class LabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    return LABELS[value] ?? value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, ' ');
  }
}
