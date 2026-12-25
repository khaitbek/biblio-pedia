import type { ReactNode } from "react";
import { PersonAvatar } from "@/components/widgets/person-avatar";
import {
  GENDER_LABELS,
  type UserProfileView,
} from "@/core/domain/entities/user-profile";
import { describeActivity } from "../model/activity";

function displayUrl(website: string) {
  return website.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function ProfileHeader({
  view: { user, profile, reviews, lastActiveAt },
  actions,
}: {
  view: UserProfileView;
  actions?: ReactNode;
}) {
  const details = [
    profile?.gender && GENDER_LABELS[profile.gender],
    profile?.location,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:gap-10">
      <div className="flex shrink-0 flex-col items-center gap-3">
        <PersonAvatar name={user.name} image={user.image} size={144} />
        <p className="text-sm text-muted-foreground">
          {reviews.count} {reviews.count === 1 ? "review" : "reviews"}
          {reviews.average !== null && ` (${reviews.average.toFixed(2)} avg)`}
        </p>
      </div>
      <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
        <div className="flex flex-col gap-4 border-b pb-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="min-w-0 break-words text-3xl font-bold tracking-tight">
            {user.name}
          </h1>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>
        <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[7rem_1fr] sm:gap-y-3">
          {details && <Row label="Details">{details}</Row>}
          {profile?.website && (
            <Row label="Website">
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer nofollow ugc"
                className="underline underline-offset-4"
              >
                {displayUrl(profile.website)}
              </a>
            </Row>
          )}
          <Row label="Activity">
            {describeActivity(user.createdAt, lastActiveAt)}
          </Row>
          {profile?.interests && (
            <Row label="Interests">{profile.interests}</Row>
          )}
          {user.bio && (
            <Row label="About">
              <span className="whitespace-pre-line">{user.bio}</span>
            </Row>
          )}
        </dl>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="font-semibold">{label}</dt>
      <dd className="mb-2 min-w-0 wrap-anywhere text-foreground/80 sm:mb-0">
        {children}
      </dd>
    </>
  );
}
