import type { Metadata } from "next";
import { TrackForm } from "@/components/store/track-form";

export const metadata: Metadata = { title: "Track your order" };

export default async function TrackPage({ searchParams }: PageProps<"/track">) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-10 sm:px-10 sm:pt-16">
      <h1 className="font-serif text-[clamp(3rem,7vw,6.5rem)] leading-[0.95]">Track your order</h1>
      <p className="mt-3 text-muted">Enter your order number and the phone number or email you used at checkout.</p>
      <TrackForm defaultOrder={typeof sp.order === "string" ? sp.order : undefined} />
    </div>
  );
}
