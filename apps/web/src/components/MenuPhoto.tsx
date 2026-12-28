'use client';
import Image from 'next/image';
import { useState } from 'react';

export function MenuPhoto({src}: {src:string}) {
  const [failed, setFailed] = useState('');
  if (failed === src || !/^(https:\/\/|\/(?!\/))/.test(src)) return null;
  return <Image src={src} unoptimized width={96} height={96} alt="" onError={() => setFailed(src)} />;
}
