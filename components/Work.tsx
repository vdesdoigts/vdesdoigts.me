import Heading from "@/components/Heading";
import ShowItem from "@/components/ShowItem";
import Playgrounds from "@/components/previews/Playgrounds";
import PremierOctet from "@/components/previews/PremierOctet";
import ToyLovers from "@/components/previews/ToyLovers";
import Link from "next/link";

export default function Work() {
  return (
    <div className="pt-20 xl:pt-40">
      <div className="container mx-auto px-4">
        <div className="pb-6">
          <Heading title="Work" subtitle="In production" />
        </div>
        <div className="grid w-full grid-cols-1 gap-x-8 gap-y-14 pt-8 lg:grid-cols-3">
          <div className="col-span-1">
            <a
              href="https://premieroctet.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <ShowItem
                desc="Web and mobile application development"
                title="Premier Octet"
                url="premieroctet.com"
              >
                <PremierOctet />
              </ShowItem>
            </a>
          </div>
          <div className="col-span-1">
            <Link href="/work/playgrounds" className="group">
              <ShowItem
                desc="Find the best streetball court around you"
                title="Playgrounds"
                url="vdesdoigts.me/playgrounds"
              >
                <Playgrounds />
              </ShowItem>
            </Link>
          </div>
          <div className="col-span-1">
            <a
              href="https://toylovers.club"
              className="group"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ShowItem
                desc="Online magazine about toy photography"
                title="Toy Lovers"
                url="toylovers.club"
              >
                <ToyLovers />
              </ShowItem>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
