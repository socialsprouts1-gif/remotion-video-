"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { KeyRound, MailCheck } from "lucide-react";
import { api } from "@/lib/api";
import { Button, Field, Notice } from "@/components/ui";
import { Logo } from "@/components/shell/Logo";

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="panel p-7">{children}</div>
        <p className="mt-5 text-center text-sm"><Link className="text-accent-soft hover:underline" href="/login">Back to sign in</Link></p>
      </div>
    </div>
  );
}

function Icon({ of: I }: { of: typeof KeyRound }) {
  return <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15"><I className="h-6 w-6 text-accent-soft" /></div>;
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api("/api/auth/forgot", { method: "POST", body: { email } });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setLoading(false);
  }

  if (sent)
    return (
      <Card>
        <Icon of={MailCheck} />
        <h1 className="font-display text-2xl font-bold">Check your email</h1>
        <p className="mt-2 text-sm text-ink-300">If <span className="break-all text-ink-100">{email}</span> has an account, a reset link is on its way. Look in Spam too.</p>
        <Button className="mt-5 w-full" size="lg" onClick={() => setSent(false)}>Try another email</Button>
      </Card>
    );

  return (
    <Card>
      <Icon of={KeyRound} />
      <h1 className="font-display text-2xl font-bold">Forgot password?</h1>
      <p className="mt-1 text-sm text-ink-300">We&apos;ll email you a reset link.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label="Email"><input className="field" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@studio.com" /></Field>
        {error ? <Notice tone="danger" title={error} /> : null}
        <Button variant="primary" size="lg" className="w-full" loading={loading} type="submit">Send link</Button>
      </form>
    </Card>
  );
}

export function ResetForm() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => setToken(window.location.hash.slice(1)), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api("/api/auth/reset", { method: "POST", body: { token, password } });
      router.replace("/home");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }

  return (
    <Card>
      <Icon of={KeyRound} />
      <h1 className="font-display text-2xl font-bold">New password</h1>
      {token === "" ? (
        <div className="mt-5"><Notice tone="danger" title="This link is incomplete. Ask for a new one." /></div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="New password" hint="At least 8 characters."><input className="field" type={show ? "text" : "password"} required minLength={8} maxLength={200} autoFocus value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></Field>
          <label className="flex items-center gap-2 text-sm text-ink-300"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>
          {error ? <Notice tone="danger" title={error} /> : null}
          <Button variant="primary" size="lg" className="w-full" loading={loading} disabled={!token} type="submit">Save and sign in</Button>
        </form>
      )}
      {error || token === "" ? <Link href="/forgot" className="mt-4 block text-center text-sm text-accent-soft hover:underline">Get a new link</Link> : null}
    </Card>
  );
}
