"use client";

import { useDeleteUserStore } from "../model/store";
import { Form } from "./form";
import { Modal } from "./modal";

export function Root() {
  const store = useDeleteUserStore();

  return (
    <Modal>
      {store.isModalOpen && (
        <Form
          key={store.payload.user.id}
          user={store.payload.user}
          redirectTo={store.payload.redirectTo}
        />
      )}
    </Modal>
  );
}
