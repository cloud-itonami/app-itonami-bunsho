import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { BunshoScreen, type ScreenState } from "../../src/BunshoScreen.js";
import { createSaveBroker, SAVE_SELECTOR } from "../../src/consent.js";
import { renderBunsho } from "./helpers.js";

const labels: Record<ScreenState, string> = {
  loading: "文書を読み込んでいます。",
  empty: "文書はまだありません。",
  denied: "文書を表示できません。",
  error: "文書を読み込めませんでした。",
  stale: "文書が古い可能性があります。",
  unknown: "文書の状態を確認できません。",
};

afterEach(cleanup);

describe("BunshoScreen", () => {
  it.each(Object.entries(labels) as Array<[ScreenState, string]>)("renders %s distinctly", (state, label) => {
    render(<BunshoScreen forcedState={state} />);
    expect(screen.getByRole("heading", { name: label })).toBeInTheDocument();
    expect(screen.getByText(state)).toBeInTheDocument();
  });

  it("does not show zero for an unconfirmed state", () => {
    render(<BunshoScreen forcedState="unknown" />);
    expect(screen.queryByText(/0 件|0件/)).not.toBeInTheDocument();
  });

  it("renders the Bunsho workspace through OsdkProvider and creates then saves a document", async () => {
    const r = renderBunsho();
    const user = userEvent.setup();
    expect(await screen.findByRole("heading", { name: "一覧" })).toBeTruthy();
    await user.click(await screen.findByRole("button", { name: "新しい文書" }));
    await waitFor(() => expect(r.engine.view.list("BunshoDocument")).toHaveLength(1));
    await user.click(await screen.findByRole("button", { name: "タイトルを編集" }));
    const editor = await screen.findByRole("textbox", { name: "文書のタイトル" });
    await user.clear(editor);
    await user.type(editor, "旅行の持ち物");
    await user.click(screen.getByRole("button", { name: "保存する" }));
    await waitFor(() => expect(r.engine.view.list("BunshoDocument")[0]).toMatchObject({ documentTitle: "旅行の持ち物" }));
  });

  it("declares the save operation through the canonical runtime broker", () => {
    const operation = createSaveBroker(async () => ({ saved: true })).operations[0] as { consent: string; endpoint: { "browser-action": string } };
    expect(SAVE_SELECTOR).toMatchObject({ capability: "awai.bunsho.save", service: "local-document-store", operation: "save-document" });
    expect(operation.consent).toBe("each-operation");
    expect(operation.endpoint["browser-action"]).toBe("save");
  });
});
