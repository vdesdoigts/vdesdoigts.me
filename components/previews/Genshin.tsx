import HoverVideoPreview from "./HoverVideoPreview";

export default function GenshinCompanion() {
  return (
    <HoverVideoPreview
      frameSrc="/images/genshin/genshin-browser.png"
      videoSrc="https://annl25wby5ov7nyc.public.blob.vercel-storage.com/genshin-preview.mp4"
      posterSrc="/images/genshin/genshin-preview-poster.jpg"
      videoWidth={960}
      videoHeight={540}
    />
  );
}
