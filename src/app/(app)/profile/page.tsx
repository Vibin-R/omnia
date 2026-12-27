import { HapticsSetting } from "@/components/HapticsSetting";
import { requireUser } from "@/lib/session";

export default async function ProfilePage() {
  await requireUser();
  return (
    <main className="space-y-3">
      <h1 className="text-xl font-bold">Profile</h1>
      <section className="card">
        <h2 className="mb-3 text-sm font-bold">Preferences</h2>
        <HapticsSetting />
      </section>
      <p className="card text-sm text-muted">Coming next: Your personal details, addresses and emergency contacts, stored encrypted.</p>
    </main>
  );
}
