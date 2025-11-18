import { NextRequest, NextResponse } from "next/server";
import { researchTopic } from "@lib/research";
import { buildThumbnailSvg } from "@lib/thumbnail";
import { buildZip, toBase64 } from "@lib/zip";
import { generateSineWav, generateWhooshWav } from "@lib/audio";
import { generateIdeas, buildOutline, writeScript, generateSrtFromScript } from "@lib/generator";

export const runtime = "nodejs"; // JSZip needs Node runtime

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const niche = String(body?.niche ?? "AI tools");
    const targetDuration = Number(body?.targetDuration ?? 180);
    const style = String(body?.style ?? "faceless listicle");
    const persona = String(body?.persona ?? "curious creator");

    const research = await researchTopic(niche);
    const { idea, altIdeas } = generateIdeas({ niche, targetDuration, style, persona }, research);
    const outline = buildOutline({ niche, targetDuration, style, persona }, research, idea);
    const script = await writeScript({ niche, targetDuration, style, persona }, research, outline);
    const captionsSrt = generateSrtFromScript(script);
    const thumbnailSvg = buildThumbnailSvg(idea);

    const ping = generateSineWav(0.15, 880);
    const whoosh = generateWhooshWav(0.7);

    const manifest = {
      idea,
      altIdeas,
      research,
      outline,
      script,
      captionsSrt,
      assets: {
        thumbnail: "assets/thumbnail.svg",
        sfx: ["assets/sfx/ping.wav", "assets/sfx/whoosh.wav"],
      },
      createdAt: new Date().toISOString(),
    };

    const files = [
      { path: "manifest.json", data: JSON.stringify(manifest, null, 2) },
      { path: "ideas.txt", data: [idea, ...altIdeas].join("\n") },
      { path: "research.json", data: JSON.stringify(research, null, 2) },
      { path: "outline.txt", data: outline.map((x, i) => `${i + 1}. ${x}`).join("\n") },
      { path: "script.md", data: script },
      { path: "captions.srt", data: captionsSrt },
      { path: "assets/thumbnail.svg", data: thumbnailSvg },
      { path: "assets/sfx/ping.wav", data: ping },
      { path: "assets/sfx/whoosh.wav", data: whoosh },
    ];

    const zipBytes = await buildZip(files as any);
    const base64 = toBase64(zipBytes);

    return NextResponse.json({
      idea,
      altIdeas,
      research,
      outline,
      script,
      captionsSrt,
      thumbnailSvg,
      assetsZipBase64: base64,
    });
  } catch (e: any) {
    return new NextResponse(e?.message || "Failed", { status: 500 });
  }
}
