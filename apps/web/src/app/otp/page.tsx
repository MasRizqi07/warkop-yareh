import { returnPath } from '@/features/account/return-path';
import { AccessForm } from '@/features/account/access-form';
import { PRIVATE_METADATA } from '@/lib/seo';

export const metadata = { ...PRIVATE_METADATA, title: 'Kode masuk' };

export default async function Page({searchParams}: PageProps<'/otp'>) {
  const params = await searchParams;
  const requested = params.returnTo ?? params.redirect_url;
  return <AccessForm flow="otp" destination={returnPath(typeof requested === 'string' ? requested : '')} />;
}
