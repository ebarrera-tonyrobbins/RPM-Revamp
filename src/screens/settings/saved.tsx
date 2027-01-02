import { Facts } from "./part";

/** Where everything is right now, and what that means. Nothing here is a promise. */
export function Saved() {
  return (
    <Facts
      items={[
        ["Only in this browser, on this device.", "There’s no account yet, so nobody else can see your plans, and nobody can get them back for you."],
        ["Other devices don’t have them.", "Another browser on this same computer doesn’t either."],
        ["Clearing this browser erases them.", "Private windows forget them when they close, and Safari may clear them after a week without a visit."],
        ["Words leave only when you ask for something that needs it.", "Using AI sends the words it needs. In some browsers, talking instead of typing sends the sound to the browser’s own service."],
      ]}
    />
  );
}
