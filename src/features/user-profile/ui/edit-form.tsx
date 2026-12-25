"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";
import { useState } from "react";
import { type Control, Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  GENDER_LABELS,
  GENDERS,
  type UserProfileFields,
  userProfileInputSchema,
} from "@/core/domain/entities/user-profile";
import { refreshClientSession } from "@/lib/auth-client";
import { saveProfile } from "../api/actions";
import { IMAGE_TYPES, imageError } from "../model/image";

const NO_GENDER = "NONE";

export function EditProfileForm({
  initial,
  onDone,
}: {
  initial: UserProfileFields;
  onDone: () => void;
}) {
  const [image, setImage] = useState<File>();
  const invalidImage = image && imageError(image);
  const { control, formState, getValues, handleSubmit } =
    useForm<UserProfileFields>({
      resolver: zodResolver(userProfileInputSchema, undefined, { raw: true }),
      defaultValues: initial,
    });
  const { isSubmitting } = formState;

  async function submit() {
    if (invalidImage) return;
    const result = await saveProfile(getValues(), image).catch(() => ({
      success: false as const,
      error: "Couldn't save your profile. Please try again.",
    }));
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Profile updated");
    refreshClientSession();
    onDone();
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-6">
      <FieldGroup>
        <Field data-invalid={Boolean(invalidImage)}>
          <FieldLabel htmlFor="profile-image">New photo</FieldLabel>
          <Input
            id="profile-image"
            type="file"
            accept={IMAGE_TYPES.join(",")}
            disabled={isSubmitting}
            onChange={(event) => setImage(event.target.files?.[0])}
          />
          {invalidImage && <FieldError>{invalidImage}</FieldError>}
        </Field>
        <TextField control={control} name="name" label="Name" />
        <TextField
          control={control}
          name="username"
          label="Username"
          description="Used in the link to your profile. Changing it breaks links you've already shared."
          autoCapitalize="none"
          spellCheck={false}
        />
        <Controller
          name="gender"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="profile-gender">Gender</FieldLabel>
              <Select
                value={field.value || NO_GENDER}
                onValueChange={(value) =>
                  field.onChange(value === NO_GENDER ? "" : value)
                }
                disabled={isSubmitting}
              >
                <SelectTrigger id="profile-gender" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value={NO_GENDER}>Don't show</SelectItem>
                  {GENDERS.map((gender) => (
                    <SelectItem key={gender} value={gender}>
                      {GENDER_LABELS[gender]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        />
        <TextField
          control={control}
          name="location"
          label="Location"
          placeholder="e.g. Uzbekistan"
        />
        <TextField
          control={control}
          name="website"
          label="Website"
          placeholder="https://"
          inputMode="url"
          autoCapitalize="none"
        />
        <TextField
          control={control}
          name="interests"
          label="Interests"
          placeholder="e.g. football, psychology, programming"
        />
        <Controller
          name="bio"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="profile-bio">About</FieldLabel>
              <Textarea
                {...field}
                id="profile-bio"
                rows={4}
                aria-invalid={fieldState.invalid}
                disabled={isSubmitting}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="ghost"
          onClick={onDone}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting || Boolean(invalidImage)}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          Save changes
        </Button>
      </div>
    </form>
  );
}

function TextField({
  control,
  name,
  label,
  description,
  ...props
}: {
  control: Control<UserProfileFields>;
  name: Exclude<keyof UserProfileFields, "gender" | "bio">;
  label: string;
  description?: string;
} & Omit<ComponentProps<typeof Input>, "name">) {
  const id = `profile-${name}`;
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState, formState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Input
            {...props}
            {...field}
            id={id}
            aria-invalid={fieldState.invalid}
            disabled={formState.isSubmitting}
          />
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
