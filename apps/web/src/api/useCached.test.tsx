import "fake-indexeddb/auto";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "../offline/db.js";
import { enqueue, flush } from "../offline/outbox.js";
import { useCached } from "./useCached.js";

describe("lecture gardée sur l'appareil", () => {
  beforeEach(async () => {
    localStorage.clear();
    await db.outbox.clear();
  });

  it("relit le serveur quand la file d'envoi se vide, pour remplacer ce qui a été ajouté d'avance", async () => {
    const charger = vi.fn(async () => ["serveur"]);
    const { result } = renderHook(() => useCached("essai", charger, [] as string[], true));
    await waitFor(() => expect(result.current.pret).toBe(true));
    expect(charger).toHaveBeenCalledTimes(1);

    await act(async () => {
      await enqueue({ method: "POST", path: "/x", body: {}, label: "Ajout" });
    });
    await act(async () => {
      await flush(async () => ({ kind: "ok" }));
    });
    await waitFor(() => expect(charger).toHaveBeenCalledTimes(2));
  });

  it("ne relit rien tant que la file reste vide", async () => {
    const charger = vi.fn(async () => ["serveur"]);
    const { result } = renderHook(() => useCached("essai2", charger, [] as string[], true));
    await waitFor(() => expect(result.current.pret).toBe(true));
    await act(async () => {
      await flush(async () => ({ kind: "ok" }));
    });
    expect(charger).toHaveBeenCalledTimes(1);
  });
});

describe("lecture sans relecture après envoi", () => {
  it("garde la copie locale par défaut", async () => {
    localStorage.clear();
    await db.outbox.clear();
    const charger = vi.fn(async () => ["serveur"]);
    const { result } = renderHook(() => useCached("essai3", charger, [] as string[]));
    await waitFor(() => expect(result.current.pret).toBe(true));
    await act(async () => {
      await enqueue({ method: "POST", path: "/x", body: {}, label: "Ajout" });
      await flush(async () => ({ kind: "ok" }));
    });
    expect(charger).toHaveBeenCalledTimes(1);
  });
});
