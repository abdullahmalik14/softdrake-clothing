"use client";

import * as React from "react";
import type { ActionState } from "@/app/actions/admin";

/**
 * Runs a server action from onSubmit (instead of <form action>) so React does
 * not reset the form fields — edits stay in place when the server says "no".
 */
export function useFormAction(action: (prev: ActionState, fd: FormData) => Promise<ActionState>) {
  const [state, setState] = React.useState<ActionState>({});
  const [pending, startTransition] = React.useTransition();
  const onSubmit = React.useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      startTransition(async () => {
        const next = await action(state, fd);
        setState(next ?? {});
      });
    },
    [action, state],
  );
  return { state, pending, onSubmit };
}
