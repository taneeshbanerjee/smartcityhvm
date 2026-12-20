import { useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";

const board = "/heading-boards/Team-TATTS-Board.html";
const model = "/heading-boards/Team-TATTS-HVM.glb";

export const Route = createFileRoute("/heading-board")({
  head: () => ({ meta: [{ title: "Team TATTS Heading Board — SmartCity Control" }] }),
  component: HeadingBoardPage,
});

function HeadingBoardPage() {
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <main className="flex h-[calc(100dvh-4rem)] min-h-[32rem] flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <Button variant="outline" size="icon" asChild>
          <Link to="/" aria-label="Back to Smart City Control"><ArrowLeft /></Link>
        </Button>
        <h1 className="flex-1 whitespace-nowrap font-display font-semibold">Heading Board</h1>
        <Button variant="outline" size="sm" onClick={() => {
          if (frame.current?.requestFullscreen) {
            void frame.current.requestFullscreen().catch(() => window.location.assign(board));
          } else window.location.assign(board);
        }}><Maximize /> Full screen</Button>
        <Button variant="outline" size="sm" asChild>
          <a href={board} download="Team-TATTS-Board.html"><Download /> Download HTML</a>
        </Button>
        <Button size="sm" asChild>
          <a href={model} download="Team-TATTS-HVM.glb"><Download /> Download GLB</a>
        </Button>
      </header>
      <iframe ref={frame} title="Team TATTS heading board in 3D" src={board} sandbox="allow-scripts" allowFullScreen className="min-h-0 w-full flex-1 border-0" />
    </main>
  );
}
