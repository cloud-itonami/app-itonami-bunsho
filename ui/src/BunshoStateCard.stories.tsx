import type { ScreenState } from "./BunshoScreen.js";
import { Card, Heading, Status } from "@awai/ui/react";

const meta = {
  title: "Bunsho/BunshoStateCard",
  component: Card,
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
            <Card>
              <Heading level={2}>{state}</Heading>
              <Status>{state}</Status>
            </Card>
          </div>
        )),
      )}
    </div>
  ),
};
