"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AsyncSearchMultiDropdown } from "@/components/widgets/async-search-dropdown/ui/multi-select";
import { ROLE_LABELS, USER_ROLES } from "@/core/domain/entities/user";
import { mutate } from "../api/mutation";
import { type FormFields, formSchema } from "../model/schema";
import type { ManagedUser } from "../model/types";

type Props = {
  user: ManagedUser;
  onSuccess?: () => void;
  onCancel?: () => void;
};

export function Form(props: Props) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const form = useForm<FormFields>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      name: props.user.name,
      email: props.user.email,
      role: [...props.user.role],
      bio: props.user.bio ?? "",
      industry: props.user.industry ?? "",
      image: undefined,
    },
  });

  const { isSubmitting, isDirty } = form.formState;
  const roles = form.watch("role");
  const showProfileFields =
    roles.includes("AUTHOR") || roles.includes("INFLUENCER");

  async function onSubmit(data: FormFields) {
    const response = await mutate(props.user.id, data);
    if (!response.success) {
      toast.error(response.error || "Failed to update user");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["users"] });
    toast.success(`User "${response.user.name}" updated successfully!`);
    router.refresh();
    props.onSuccess?.();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup>
        <Controller
          name="role"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <AsyncSearchMultiDropdown<FormFields["role"][number]>
                id="edit-user-role"
                label="Role"
                value={field.value}
                onChange={(next) => field.onChange(next as FormFields["role"])}
                fetchPage={async ({ search }) =>
                  USER_ROLES.filter((role) =>
                    (ROLE_LABELS[role] ?? role)
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                  )
                }
                getOptionValue={(role) => role}
                getOptionLabel={(role) => ROLE_LABELS[role] ?? role}
                initialItems={field.value}
                placeholder="Select roles"
                searchPlaceholder="Search roles..."
                disabled={isSubmitting}
                invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="edit-user-name">Full Name</FieldLabel>
              <Input
                {...field}
                id="edit-user-name"
                aria-invalid={fieldState.invalid}
                autoComplete="off"
                disabled={isSubmitting}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="edit-user-email">
                Email{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                {...field}
                value={field.value ?? ""}
                onChange={(event) => field.onChange(event.target.value || null)}
                id="edit-user-email"
                type="email"
                aria-invalid={fieldState.invalid}
                autoComplete="off"
                disabled={isSubmitting}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {showProfileFields && (
          <>
            <Controller
              name="industry"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-user-industry">Industry</FieldLabel>
                  <Input
                    {...field}
                    id="edit-user-industry"
                    placeholder="e.g. Finance, Philosophy, Technology"
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    disabled={isSubmitting}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="bio"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-user-bio">
                    Bio{" "}
                    <span className="font-normal text-muted-foreground">
                      (optional)
                    </span>
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="edit-user-bio"
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                    disabled={isSubmitting}
                    rows={4}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </>
        )}

        <Controller
          name="image"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="edit-user-image">
                New image{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                type="file"
                accept="image/*"
                id="edit-user-image"
                disabled={isSubmitting}
                onChange={(event) => field.onChange(event.target.files?.[0])}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          className="w-full sm:w-auto"
          onClick={props.onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="w-full sm:w-auto"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save changes
        </Button>
      </div>
    </form>
  );
}
