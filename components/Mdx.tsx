import LinksBox from "@/components/LinksBox";
import { MDXContent } from "@content-collections/mdx/react";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const mainLinkClassName =
  "inline-flex items-center gap-2 text-primary-500 transition-all hover:translate-x-1";

function Info({ label }: { label: string }) {
  return (
    <div className="pt-2">
      <div className="not-prose rounded-md bg-primary-50 px-6 py-4 prose-p:text-sm">
        <div className="flex">
          <div className="flex-1 md:flex md:justify-between">
            <p className="text-base font-light text-primary-600">{label}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CustomLink({ href = "", children, ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }

  if (href.startsWith("#")) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}

function MainLink({ href, label }: { href: string; label: string }) {
  const content = (
    <>
      <span className="inline-block text-lg">→</span>{" "}
      <span className="inline-block text-lg font-light">{label}</span>
    </>
  );

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={mainLinkClassName}>
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={mainLinkClassName}
    >
      {content}
    </a>
  );
}

function RoundedImage({ alt, ...props }: ComponentProps<typeof Image>) {
  return <Image alt={alt} className="rounded-lg" {...props} />;
}

function MarkdownImage({
  src,
  alt = "",
  width,
  height,
}: ComponentProps<"img">) {
  if (typeof src !== "string" || !width || !height) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img loading="lazy" decoding="async" src={src} alt={alt} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={Number(width)}
      height={Number(height)}
      sizes="(min-width: 1024px) 1000px, 100vw"
    />
  );
}

function Inner({ children }: { children: ReactNode }) {
  return <div className="container mx-auto max-w-[780px] px-4">{children}</div>;
}

function LargeInner({ children }: { children: ReactNode }) {
  return (
    <div className="container mx-auto max-w-[1000px] px-4">{children}</div>
  );
}

function Box(props: ComponentProps<"div">) {
  return <div {...props} />;
}

function ImageGrid({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={clsx(
        "mx-auto grid max-w-[1000px] grid-cols-1 gap-2 pb-6 pt-4 prose-p:my-0 prose-img:my-0 md:grid-cols-2",
        className
      )}
    >
      {children}
    </div>
  );
}

function Video({
  mp4Src,
  oggSrc,
  width = 320,
  height = 240,
}: {
  mp4Src?: string;
  oggSrc?: string;
  width?: number;
  height?: number;
}) {
  return (
    <video
      width={width}
      height={height}
      controls
      preload="metadata"
      className="w-full"
    >
      {mp4Src && <source src={mp4Src} type="video/mp4" />}
      {oggSrc && <source src={oggSrc} type="video/ogg" />}
      Your browser does not support the video tag.
    </video>
  );
}

function FolderGrid({
  links,
  children,
}: {
  links: ComponentProps<typeof LinksBox>["links"];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-2 pb-6 pt-4 prose-p:my-0 prose-img:my-0 md:grid-cols-7">
      <div className="col-span-1 md:col-span-2">
        <LinksBox links={links} />
      </div>
      <div className="col-span-1 md:col-span-5">{children}</div>
    </div>
  );
}

function VimeoEmbed({ id }: { id: string }) {
  return (
    <div className="relative aspect-video">
      <iframe
        className="absolute h-full w-full"
        src={`https://player.vimeo.com/video/${id}`}
        title="Vimeo video"
        loading="lazy"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

const components = {
  Info,
  Image: RoundedImage,
  img: MarkdownImage,
  a: CustomLink,
  MainLink,
  Inner,
  LargeInner,
  ImageGrid,
  Box,
  LinksBox,
  FolderGrid,
  Video,
  VimeoEmbed,
};

export function Mdx({ code }: { code: string }) {
  return <MDXContent code={code} components={components} />;
}
