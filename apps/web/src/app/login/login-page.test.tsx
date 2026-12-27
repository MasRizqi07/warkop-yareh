import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AccessForm } from '@/features/account/access-form';
import { returnPath } from '@/features/account/return-path';

vi.mock('next/navigation', () => ({useRouter: () => ({ replace: vi.fn() })}));

describe('Login', () => {
  it('offers email and preserves the checkout destination for OTP and registration', () => {
    render(<AccessForm flow="login" destination="/checkout" />);
    expect(screen.getByLabelText('Alamat email')).toBeDefined();
    expect(screen.getByLabelText('Kata sandi')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Masuk' })).toBeDefined();
    expect(screen.getByRole('link',{name:/kode email/}).getAttribute('href')).toBe('/otp?returnTo=%2Fcheckout');
    expect(screen.getByRole('link',{name:/Daftar/}).getAttribute('href')).toBe('/register?returnTo=%2Fcheckout');
  });
  it('allows configured Google login through the API', () => {
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_LOGIN','true');
    try {
      render(<AccessForm flow="login" destination="/" />);
      expect(screen.getByRole('link',{name:/Google/}).getAttribute('href')).toMatch(/\/auth\/google$/);
    } finally { vi.unstubAllEnvs(); }
  });
  it.each(['//other.invalid','/\\other.invalid','https://other.invalid','/a/..//other.invalid','/\n/other.invalid'])('drops unsafe path %s', path => {
    expect(returnPath(path)).toBe('/');
    expect(returnPath('/menu?cabang=prapen')).toBe('/menu?cabang=prapen');
  });
});
