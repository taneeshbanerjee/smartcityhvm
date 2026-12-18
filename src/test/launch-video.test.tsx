import type { ComponentType } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/launch-video";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <a href="/">{children}</a>,
}));

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const Page = Route.options.component as ComponentType;

describe("Launch films", () => {
  it("keeps the original first film and replaces only the second with the exhibition file", () => {
    render(<Page />);
    expect(screen.getByLabelText("Launch video · 1 minute", { selector: "video" })).toHaveAttribute("src", "/launch-video/Smart_City_Launch.mp4");
    expect(screen.getByLabelText("TATTS Exhibition Film · 1 minute", { selector: "video" })).toHaveAttribute("src", "/TATTS-Exhibition-1080p.mp4");
    expect(screen.getByRole("link", { name: "Download MP4 · 19.69 MB" })).toHaveAttribute("download", "TATTS-Exhibition-1080p.mp4");
  });

  it("pauses the other film in either direction when a player starts", () => {
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    render(<Page />);
    const original = screen.getByLabelText("Launch video · 1 minute", { selector: "video" });
    const exhibition = screen.getByLabelText("TATTS Exhibition Film · 1 minute", { selector: "video" });
    fireEvent.play(exhibition);
    expect(pause.mock.instances).toEqual([original]);
    pause.mockClear();
    fireEvent.play(original);
    expect(pause.mock.instances).toEqual([exhibition]);
  });
});