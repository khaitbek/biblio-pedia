"use client";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AsyncSearchMultiDropdown } from "@/components/widgets/async-search-dropdown/ui/multi-select";
import { AsyncSearchDropdown } from "@/components/widgets/async-search-dropdown/ui/widget";
import { Widget as ImageUploadWidget } from "@/components/widgets/image-upload/ui/widget";
import type { Book } from "@/core/domain/entities/book";
import type { Category } from "@/core/domain/entities/category";
import type { User } from "@/core/domain/entities/user";
import { openQuickCreate } from "@/features/quick-create";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { searchCategoriesAction, searchUsersAction } from "../api/actions";
import { mutation } from "../api/mutation";
import { FormFields, formSchema } from "../model/schema";

interface Props {
  authors: User[];
  categories: Category[];
  onSuccess?: (book: Book) => void;
}

export function Form(props: Props) {
  const queryClient = useQueryClient();
  const mutationResult = useMutation({
    mutationKey: ["add-new-book"],
    mutationFn: async (fields: FormFields) => {
      const result = await mutation({
        ...fields,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      queryClient.invalidateQueries({
        queryKey: ["books"],
      });
      form.reset();
      toast.success(`Book "${result.data.title}" added successfully!`);
      props.onSuccess?.(result.data);
    },
  });
  const form = useForm<FormFields>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      authorId: undefined,
      categoryIds: [],
      coverImage: undefined,
      description: "",
      title: "",
    },
  });

  function onSubmit(data: FormFields) {
    mutationResult.mutateAsync(data);
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
      <FieldGroup>
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input
                {...field}
                id="title"
                aria-invalid={fieldState.invalid}
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                {...field}
                id="description"
                aria-invalid={fieldState.invalid}
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="authorId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <AsyncSearchDropdown<User>
                id="author"
                label="Select the author of the book"
                shouldProvideCreateOption
                createButtonLabel="New author"
                handleCreateNewEntity={() =>
                  openQuickCreate("create-new-author")
                }
                value={field.value || null}
                onChange={(val) => field.onChange(val)}
                fetchPage={async ({ search }) => {
                  const result = await searchUsersAction(search);
                  if (result.success === false) {
                    return [];
                  }
                  return result.data;
                }}
                getOptionValue={(u) => u.id}
                getOptionLabel={(u) => u.name}
                placeholder="Select author"
                invalid={fieldState.invalid}
                initialItem={props.authors.find((a) => a.id === field.value)}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="categoryIds"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <AsyncSearchMultiDropdown<Category>
                id="category"
                label="Select categories for the book"
                shouldProvideCreateOption
                createButtonLabel="New category"
                handleCreateNewEntity={() =>
                  openQuickCreate("create-new-category")
                }
                value={field.value || []}
                onChange={(val) => field.onChange(val)}
                fetchPage={async ({ search }) => {
                  return searchCategoriesAction(search);
                }}
                getOptionValue={(c) => c.id}
                getOptionLabel={(c) => c.name}
                placeholder="Select categories"
                invalid={fieldState.invalid}
                initialItems={props.categories.filter((c) =>
                  field.value?.includes(c.id),
                )}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="coverImage"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldContent>
                <FieldLabel htmlFor="coverImage">Cover image</FieldLabel>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </FieldContent>
              <ImageUploadWidget
                onImageCropped={(image) => {
                  const title = form.getValues("title") || "book";
                  const file = new File(
                    [image],
                    `${title.toLowerCase()}-cover`,
                    {
                      type: image.type,
                      lastModified: new Date().getTime(),
                    },
                  );
                  field.onChange(file);
                }}
              />
            </Field>
          )}
        />
      </FieldGroup>
      <Button
        type="submit"
        className="mt-6"
        disabled={mutationResult.isPending}
      >
        {mutationResult.isPending && <Loader2 className="animate-spin" />}
        Save changes
      </Button>
    </form>
  );
}
