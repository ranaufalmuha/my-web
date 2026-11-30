import { Container } from "@/shared/components/ui/Container";
import { ContainerCard } from "@/shared/components/ui/ContainerCard";
import { TypoH2 } from "@/shared/components/ui/TypoH2";

export default function AboutMeSection() {
  return (
    <div className="border-y">
      <Container className="bg-background relative">
        <section className="grid md:grid-cols-2 gap-12">
          <ContainerCard className="flex border-r bg-surface">
            <div className="w-full flex flex-col gap-12 my-auto">
              <TypoH2>
                About <span className="font-fraunces-italic">Me</span>
              </TypoH2>
              <div className="text-xl flex flex-col gap-4 text-paragraph">
                <p>
                  I build software from Padang, Indonesia, mostly for the
                  products at Antigane Labs: PeridotVault, a React marketplace
                  with a Tauri desktop launcher, and Peridotbase, a Rust database
                  prototype on Solana. Before that I shipped Web3 products with
                  ICP Hub Indonesia and Lost Club Toys, from smart contract apps
                  to wallet based event platforms. I studied Applied Computer
                  Science at Politeknik Negeri Padang and spent a summer at the
                  University of Zurich learning blockchain economics and law.
                </p>
              </div>
            </div>
          </ContainerCard>
          <div className="w-full md:aspect-3/5 aspect-6/7 border-t md:border-l">
            <img
              src="/images/me/3.webp"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        </section>
      </Container>
    </div>
  );
}
