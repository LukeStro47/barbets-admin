import { LoginForm } from '@/components/auth/LoginForm';
import { BrandTile } from '@/components/ui/BrandMark';

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[400px] flex-col justify-center gap-8 px-5 py-8">
      <div className="flex flex-col gap-[18px]">
        <BrandTile size={56} />
        <div>
          <h1 className="mb-1.5 text-[32px] leading-[1.05] font-extrabold tracking-[-0.03em] text-ink">Barbets Admin</h1>
          <p className="text-[15px] leading-[1.55] text-muted">Sign in with your Barbets account. Only platform admins can get past this.</p>
        </div>
      </div>
      <LoginForm />
    </main>
  );
}
