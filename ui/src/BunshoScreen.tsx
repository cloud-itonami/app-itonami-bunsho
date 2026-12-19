import { useMemo, useState } from "react";
import type { Osdk } from "@osdk/client";
import { useOsdkObjects } from "@osdk/react";
import { ActionButton, Dialog, SkeletonBar } from "@osdk/react-components/primitives";
import {
  Button,
  Card,
  Container,
  Field,
  Heading,
  Navigation,
  SearchField,
  Stack,
  Status,
} from "@awai/ui/react";
import {
  BunshoDocument,
  archiveStorageBackup,
  createBunshoDocument,
  initiateCrossHostTransfer,
  promoteDocumentToDraft,
  runFormValidation,
} from "@bunsho/osdk";
import { newId, nowIso, useAction, useAwai } from "./awai-osdk/osdk.js";
import { saveThroughCanonicalConsent } from "./consent.js";

export type ScreenState = "loading" | "empty" | "denied" | "error" | "stale" | "unknown";

export interface BunshoScreenProps {
  forcedState?: ScreenState;
}

type BunshoObj = Osdk.Instance<BunshoDocument>;

const STATE_COPY: Record<ScreenState, { title: string; detail: string }> = {
  loading: { title: "文書を読み込んでいます。", detail: "読み込みが終わるまで、値は表示しません。" },
  empty: { title: "文書はまだありません。", detail: "最初の文書を作ると、ここに表示されます。" },
  denied: { title: "文書を表示できません。", detail: "この端末では、文書を見る許可がありません。" },
  error: { title: "文書を読み込めませんでした。", detail: "通信をやり直してください。" },
  stale: { title: "文書が古い可能性があります。", detail: "読み込み済みの内容は残していますが、最新とは確認できません。" },
  unknown: { title: "文書の状態を確認できません。", detail: "値が未確認のため、件数や内容を表示しません。" },
};

function stateFromError(error: unknown): ScreenState {
  const status = (error as { status?: number; code?: string } | null)?.status;
  const code = (error as { code?: string } | null)?.code;
  if (status === 401 || status === 403 || code === "PERMISSION_DENIED" || code === "DENIED") return "denied";
  if (status === 503 || status === 504 || code === "STALE") return "stale";
  if (status === 502 || code === "UNKNOWN") return "unknown";
  return "error";
}

function titleOf(document: Partial<BunshoObj>): string {
  return String(document.documentTitle ?? "無題の文書");
}

function documentParams(document: Partial<BunshoObj>, overrides: Record<string, unknown> = {}) {
  return {
    entityId: document.entityId,
    documentTitle: titleOf(document),
    contentCid: String(document.contentCid ?? "pending-editor-save"),
    headingCount: Number(document.headingCount ?? 0),
    isDraft: Boolean(document.isDraft ?? true),
    lastModifiedAt: String(document.lastModifiedAt ?? nowIso()),
    repositoryAnchorId: document.repositoryAnchorId ?? undefined,
    canonicalTargetId: document.canonicalTargetId ?? undefined,
    ontologyVerificationState: String(document.ontologyVerificationState ?? "hypothesis"),
    validationDigest: String(document.validationDigest ?? "governed"),
    executionMode: "VALIDATE_AND_EXECUTE",
    egressPermitted: false,
    governanceStatus: String(document.governanceStatus ?? "recorded"),
    createdAt: String(document.createdAt ?? nowIso()),
    updatedAt: nowIso(),
    ...overrides,
  };
}

function governanceParams(document: Partial<BunshoObj>, overrides: Record<string, unknown> = {}) {
  return {
    repositoryAnchorId: document.repositoryAnchorId ?? undefined,
    canonicalTargetId: document.canonicalTargetId ?? undefined,
    ontologyVerificationState: String(document.ontologyVerificationState ?? "hypothesis"),
    validationDigest: String(document.validationDigest ?? "governed"),
    executionMode: "VALIDATE_AND_EXECUTE",
    egressPermitted: false,
    governanceStatus: String(document.governanceStatus ?? "recorded"),
    createdAt: String(document.createdAt ?? nowIso()),
    updatedAt: nowIso(),
    ...overrides,
  };
}

export function BunshoScreen({ forcedState }: BunshoScreenProps) {
  if (forcedState) return <BunshoStateView state={forcedState} />;
  return <BunshoWorkspace />;
}

function BunshoStateView({ state }: { state: ScreenState }) {
  const copy = STATE_COPY[state];
  return (
    <Container className="bunsho-shell" data-state={state}>
      <Stack>
        <Heading level={1}>文書</Heading>
        <Status>{state}</Status>
        <Card>
          <Heading level={2}>{copy.title}</Heading>
          <p>{copy.detail}</p>
          {state === "loading" ? <SkeletonBar width="72%" height={16} /> : null}
          {state === "error" ? <Button onClick={() => window.location.reload()}>再読み込み</Button> : null}
          {state === "empty" ? <Button onClick={() => window.location.reload()}>最初の文書を作る</Button> : null}
        </Card>
      </Stack>
    </Container>
  );
}

function BunshoWorkspace() {
  const { me } = useAwai();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const { data, isLoading, error, refetch } = useOsdkObjects(BunshoDocument, { pageSize: 200, orderBy: { updatedAt: "desc" } });
  const state: ScreenState | "ready" = isLoading ? "loading" : error ? stateFromError(error) : data && data.length === 0 ? "empty" : "ready";
  const documents = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (data ?? []).filter((document) => !needle || titleOf(document).toLowerCase().includes(needle));
  }, [data, query]);
  const selected = documents.find((document) => document.entityId === selectedId) ?? documents[0];
  const create = useAction(createBunshoDocument);
  const promote = useAction(promoteDocumentToDraft);
  const transfer = useAction(initiateCrossHostTransfer);
  const validateForm = useAction(runFormValidation);
  const backup = useAction(archiveStorageBackup);

  async function createDocument() {
    const entityId = newId("doc");
    const createdAt = nowIso();
    const ok = await create.run(
      documentParams({ entityId }, {
        documentTitle: "無題の文書",
        contentCid: `draft-${entityId}`,
        headingCount: 1,
        isDraft: true,
        lastModifiedAt: createdAt,
        createdAt,
      }),
      "新しい文書を作りました。",
    );
    if (ok) setSelectedId(entityId);
  }

  async function saveDocument(document: BunshoObj, title: string) {
    const ok = await promote.run(
      documentParams(document, { documentTitle: title, isDraft: true, lastModifiedAt: nowIso() }),
      "文書の保存内容を記録しました。",
    );
    if (ok) setEditing(false);
  }

  async function saveWithConsent(document: BunshoObj) {
    await saveThroughCanonicalConsent(document.entityId, titleOf(document), async () => {
      await promote.run(documentParams(document, { isDraft: true, lastModifiedAt: nowIso() }), "文書を保存しました。");
    });
  }

  async function transferDocument(document: BunshoObj) {
    const transferId = newId("transfer");
    await transfer.run(
      governanceParams(document, {
        entityId: transferId,
        originHost: me,
        targetHost: "android",
        transferProgress: 0,
        isPrivate: true,
        startedAt: nowIso(),
      }),
      "端末間の転送を開始しました。",
    );
  }

  async function validateDocument(document: BunshoObj) {
    const formId = newId("form");
    await validateForm.run(
      governanceParams(document, {
        entityId: formId,
        formName: "BunshoDocument",
        fieldCount: 15,
        isImmutable: true,
        publishedAt: nowIso(),
      }),
      "文書の形式を確認しました。",
    );
  }

  async function backupStorage(document: BunshoObj) {
    const storageId = newId("storage");
    await backup.run(
      governanceParams(document, {
        entityId: storageId,
        storageBackend: "indexeddb",
        backupCount: 1,
        isRestartSafe: true,
        lastBackupAt: nowIso(),
      }),
      "バックアップを記録しました。",
    );
  }

  if (state === "empty") {
    return (
      <Container className="bunsho-shell awai-native-host" data-state="empty">
        <Stack>
          <Heading level={1}>文書</Heading>
          <Status>empty</Status>
          <Card>
            <Heading level={2}>文書はまだありません。</Heading>
            <p>最初の文書を作ると、ここに表示されます。</p>
            <ActionButton variant="primary" onClick={() => void createDocument()} disabled={create.isPending}>
              新しい文書
            </ActionButton>
          </Card>
        </Stack>
      </Container>
    );
  }
  if (state === "denied" || state === "error") return <BunshoStateView state={state} />;

  return (
    <Container className="bunsho-shell awai-native-host" data-state={state}>
      <Stack>
        <Heading level={1}>文書</Heading>
        <Status>{state}</Status>
        {state === "unknown" || state === "stale" ? (
          <Card>
            <p>{state === "stale" ? "読み込み済みの内容は古い可能性があります。" : "値が未確認のため、件数や内容を表示しません。"}</p>
            <Button onClick={() => void refetch()}>再読み込み</Button>
          </Card>
        ) : null}
        <SearchField id="bunsho-search" label="文書を検索" value={query} onInput={(event) => setQuery((event.target as HTMLInputElement).value)} />
        <div className="bunsho-toolbar">
          <ActionButton variant="primary" onClick={() => void createDocument()} disabled={create.isPending}>
            新しい文書
          </ActionButton>
          <Button variant="text" onClick={() => void refetch()}>再読み込み</Button>
        </div>
        <div className="bunsho-layout">
          <Card className="bunsho-list">
            <Heading level={2}>一覧</Heading>
            {state === "loading" ? <SkeletonBar width="100%" height={20} /> : null}
            {documents.length === 0 && state !== "loading" ? <p>見つかりませんでした。</p> : null}
            <ul className="bunsho-document-list">
              {documents.map((document) => (
                <li key={document.entityId}>
                  <button type="button" className="bunsho-document-row" aria-current={document.entityId === selected?.entityId ? "page" : undefined} onClick={() => setSelectedId(document.entityId)}>
                    <strong>{titleOf(document)}</strong>
                    <span>{String(document.isDraft === false ? "公開済み" : "下書き")}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="bunsho-detail">
            <Heading level={2}>文書の詳細</Heading>
            {selected ? (
              <>
                <p>{titleOf(selected)}</p>
                <p>{String(selected.contentCid ?? "内容は未確認です。")}</p>
                <div className="bunsho-actions">
                  <Button variant="tonal" onClick={() => setEditing(true)}>タイトルを編集</Button>
                  <Button variant="text" onClick={() => void saveWithConsent(selected)}>同意して保存</Button>
                  <Button variant="text" onClick={() => void validateDocument(selected)}>形式を確認</Button>
                  <Button variant="text" onClick={() => void backupStorage(selected)}>バックアップ</Button>
                  <Button variant="text" onClick={() => void transferDocument(selected)}>別の端末へ送る</Button>
                </div>
              </>
            ) : (
              <p>一覧から文書を選んでください。</p>
            )}
          </Card>
        </div>
        <Card className="bunsho-editor-frame">
          <Heading level={2}>エディタ</Heading>
          <p>既存の Kotoba エディタはそのまま利用します。下の読み込み操作から現在の文書を開いてください。</p>
          <Button variant="text" onClick={() => window.location.assign("./editor.html")}>エディタを開く</Button>
        </Card>
      </Stack>
      <Dialog isOpen={editing && selected !== undefined} onOpenChange={setEditing} title={selected ? titleOf(selected) : "文書"} footer={<Button onClick={() => setEditing(false)}>閉じる</Button>}>
        {selected ? <EditDocument document={selected} onSave={(title) => void saveDocument(selected, title)} /> : null}
      </Dialog>
      <Navigation label="文書の画面" current="documents" items={[{ id: "documents", label: "文書", href: "#documents" }]} />
    </Container>
  );
}

function EditDocument({ document, onSave }: { document: BunshoObj; onSave: (title: string) => void }) {
  const [title, setTitle] = useState(titleOf(document));
  return (
    <Stack>
      <Field id="bunsho-title" label="文書のタイトル">
        {(attributes) => <input {...attributes} type="text" value={title} onChange={(event) => setTitle(event.target.value)} />}
      </Field>
      <ActionButton variant="primary" onClick={() => onSave(title)}>保存する</ActionButton>
    </Stack>
  );
}
