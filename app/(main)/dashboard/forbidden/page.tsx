import LinkButton from "@/components/link-button";

export default function Forbidden() {
  return (
    <main className="grid place-items-center gap-2 py-20 text-center">
      <h1 className="text-2xl font-bold">403 - Forbidden</h1>
      <p className="text-muted-foreground">
        You don't have access to this page.
      </p>
      <LinkButton href="/dashboard">Back to Home</LinkButton>
    </main>
  );
}
