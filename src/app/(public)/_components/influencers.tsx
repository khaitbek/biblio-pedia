import type { Result } from "neverthrow";
import Link from "next/link";
import { use } from "react";
import { Influencer } from "@/components/widgets/influencer";
import type { InfluencerWithRecommendationCount } from "@/core/domain/entities/influencer";
import { FavouritePersonButtons } from "@/features/save-to-library";
import { personHref } from "@/lib/routes";

export function Influencers({
  promise,
}: {
  promise: Promise<Result<InfluencerWithRecommendationCount[], string>>;
}) {
  const result = use(promise);

  if (result.isErr())
    return <p className="text-muted-foreground">Failed to load people.</p>;

  const influencers = result.value;
  if (influencers.length === 0)
    return <p className="text-muted-foreground">No data available</p>;

  return (
    // Two columns even on phones, so a screen shows several people, not one face.
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-6 md:grid-cols-4 xl:grid-cols-5">
      {influencers.map((influencer) => (
        <li key={influencer.id} className="relative">
          <Link
            href={personHref(influencer.id)}
            className="group flex flex-col gap-2"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted shadow-sm">
              <Influencer.Image
                fill
                sizes="(min-width: 1280px) 20vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                src={influencer.image}
                alt={influencer.name}
              />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-medium underline-offset-4 group-hover:underline">
                {influencer.name}
              </span>
              <span className="text-sm text-muted-foreground">
                {influencer.numberOfRecommendations}{" "}
                {influencer.numberOfRecommendations === 1
                  ? "recommendation"
                  : "recommendations"}
              </span>
            </div>
          </Link>
          <FavouritePersonButtons person={influencer} kinds={["INFLUENCER"]} />
        </li>
      ))}
    </ul>
  );
}
