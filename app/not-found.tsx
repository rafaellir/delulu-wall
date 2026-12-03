import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import DeluluFace from "@/components/DeluluFace";
import NightSkyBackdrop from "@/components/NightSkyBackdrop";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <NightSkyBackdrop />
      <div className="sticker-card relative z-10 max-w-md rounded-[28px] bg-[#12104a] p-8">
        <DeluluFace
          track={false}
          variant="dizzy"
          className="mx-auto h-28 w-36"
        />
        <p className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#ff7ab0]">
          404 · Lost in the night sky
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#fff3d6]">
          This sticker drifted away
        </h1>
        <p className="mt-2 text-sm text-[#fff3d6]/75">
          That goal either doesn&apos;t exist or was hidden by community reports.
        </p>
        <Link
          href="/"
          className="sticker-pill mt-6 inline-flex items-center gap-2 rounded-full bg-[#ffd23f] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#07060f] transition hover:bg-[#ff7ab0]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Delulu Wall</span>
        </Link>
      </div>
    </div>
  );
}
