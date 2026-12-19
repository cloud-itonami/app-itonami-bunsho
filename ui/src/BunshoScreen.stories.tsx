import { BunshoScreen, type ScreenState } from "./BunshoScreen.js";

const meta = {
  title: "Bunsho/BunshoScreen",
  component: BunshoScreen,
  args: { forcedState: "empty" as ScreenState },
  parameters: { layout: "fullscreen" },
};

export default meta;

const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];

export const AllStates = {
  render: () => (
    <div className="bunsho-storybook-grid">
      {states.map((state) => (
        <div key={state} data-awai-theme="light" data-state={state}>
          <BunshoScreen forcedState={state} />
        </div>
      ))}
    </div>
  ),
};

export const LightAndDark = {
  render: () => (
    <div>
      {(["light", "dark"] as const).flatMap((theme) =>
        states.map((state) => (
          <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}>
            <BunshoScreen forcedState={state} />
          </div>
        )),
      )}
    </div>
  ),
};
