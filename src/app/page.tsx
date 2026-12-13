import { PaperLoader } from "@/components/paper/paper-loader";
import { PaperHeader } from "@/components/paper/paper-header";
import { TrainMount } from "@/components/train/train-mount";
import { TrainScroll } from "@/components/train/train-scroll";
import { MobileBoard } from "@/components/train/mobile-board";
import { HiddenContent } from "@/components/studio/hidden-content";

export default function Home() {
  return (
    <>
      <PaperLoader />
      <PaperHeader />

      {/* An ink-drawn train ride: scrolling drives the train from station to station. */}
      <TrainMount />
      {/* phones: the station's board content as a readable paper card */}
      <MobileBoard />

      <main className="relative z-10">
        <HiddenContent />
        <TrainScroll />
      </main>
    </>
  );
}
