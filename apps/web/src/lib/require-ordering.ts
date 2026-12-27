import { redirect } from 'next/navigation';
import { customer } from './feature-flags';

export function requirePublicOrdering(): void {
  if (!customer.checkout) redirect('/menu');
}

export function requireQrOrdering(): void {
  if (!customer.scan) redirect('/menu');
}

export function requireTableOrdering(): void {
  if (!customer.table) redirect('/menu');
}
