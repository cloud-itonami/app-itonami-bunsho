import { ActionButton, Dialog } from "@osdk/react-components/primitives";
import { Field, Stack } from "@awai/ui/react";
import type { ScreenState } from "./BunshoScreen.js";

const meta = {
  title: "Bunsho/BunshoSave",
  component: Field,
  parameters: { layout: "padded" },
};
export default meta;

const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];

export const LightAndDark = {
  render: () => (
    <div>
      {(["light", "dark"] as const).flatMap((theme) =>
        states.map((state) => (
          <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}>
            <Dialog isOpen onOpenChange={() => undefined} title={`文書を保存（${state}）`} footer={<ActionButton variant="primary">保存する</ActionButton>}>
              <Stack>
                <Field id={`bunsho-save-${theme}-${state}`} label="文書のタイトル">
                  {(attributes) => <input {...attributes} type="text" defaultValue="無題の文書" />}
                </Field>
              </Stack>
            </Dialog>
          </div>
        )),
      )}
    </div>
  ),
};
