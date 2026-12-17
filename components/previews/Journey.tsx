import HoverVideoPreview from "./HoverVideoPreview";

export default function Journey() {
  return (
    <HoverVideoPreview
      frameSrc="/images/the-journey/journey-browser.png"
      videoSrc="https://annl25wby5ov7nyc.public.blob.vercel-storage.com/journey-preview.mp4"
      posterSrc="/images/the-journey/journey-preview-poster.jpg"
      videoWidth={1228}
      videoHeight={924}
    />
  );
}
