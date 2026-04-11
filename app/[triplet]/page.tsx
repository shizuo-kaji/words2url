import { notFound, redirect } from "next/navigation";

import { resolveWordLink } from "../../lib/word-links";

type TripletPageProps = {
  params: Promise<{ triplet: string }>;
};

export default async function TripletPage({ params }: TripletPageProps) {
  const { triplet } = await params;
  const link = await resolveWordLink(triplet);

  if (!link) {
    notFound();
  }

  redirect(link.targetUrl);
}
