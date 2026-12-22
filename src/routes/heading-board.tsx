import { useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download, Maximize } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const BOARD_HTML = "/heading-boards/Team-TATTSA-v2.html";
const BOARD_GLB = "/heading-boards/Team-TATTSA.glb";

export const Route = createFileRoute("/heading-board")({
  head: () => ({
    meta: [
      { title: "Heading Board — SmartCity Control" },
      { name: "description", content: "Explore the Team TATTSA Smart City Heading Board or download its HTML and GLB files." },
      { property: "og:title", content: "Heading Board" },
      { property: "og:description", content: "The interactive Team TATTSA Smart City Heading Board." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HeadingBoardPage,
});

function HeadingBoardPage() {
  const frameRef = useRef<HTMLIFrameElement | null>(null);

  const openFullscreen = async () => {
    const frame = frameRef.current;
    if (!frame?.requestFullscreen) {
      toast.info("Full-screen viewing isn't available in this browser.");
      return;
    }
    try {
      await frame.requestFullscreen();
    } catch {
      toast.error("Couldn't open the heading board full screen. Check your browser permissions.");
    }
  };

  return (
    <main className="flex h-[calc(100dvh-4rem)] min-h-[32rem] flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <Button variant="outline" size="icon" asChild>
          <Link to="/" aria-label="Back to Smart City Control"><ArrowLeft /></Link>
        </Button>
        <h1 className="min-w-0 flex-1 truncate font-display font-semibold">Heading Board</h1>
        <Button className="shrink-0" variant="outline" size="sm" onClick={() => { void openFullscreen(); }}>
          <Maximize /> Full screen
        </Button>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Button className="w-full sm:w-auto" variant="outline" size="sm" asChild>
            <a href={BOARD_HTML} download="Team-TATTSA-v2.html" aria-label="Download Team-TATTSA-v2.html"><Download /> Download HTML</a>
          </Button>
          <Button className="w-full sm:w-auto" variant="outline" size="sm" asChild>
            <a href={BOARD_GLB} download="Team-TATTSA.glb" aria-label="Download Team-TATTSA.glb"><Download /> Download GLB</a>
          </Button>
        </div>
      </header>
      <iframe
        ref={frameRef}
        data-testid="heading-board-frame"
        title="Team TATTSA heading board interactive view"
        src={BOARD_HTML}
        sandbox="allow-scripts"
        allowFullScreen
        className="min-h-0 w-full flex-1 border-0"
      />
    </main>
  );
}
