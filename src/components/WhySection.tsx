import {ScrollReveal, SplitTextReveal, TextScramble, useSpotlightRef} from '../motion';

const BRAND_PILLARS = [
  {
    index: '01',
    title: 'Prepared From Scratch In-House',
    body: 'Since opening in Amman in 2012, 99Grill has hand-prepared its beef patties, chicken cuts, and recipes inside its own kitchens rather than relying on pre-made shortcuts.',
    meta: 'Beef · Chicken · Prep Kitchen',
  },
  {
    index: '02',
    title: 'Signature House Sauces',
    body: 'Every burger is anchored by proprietary house blends: 99 Sauce, Special Black Brisket Sauce, Creamy White Mushroom Sauce, Honey Mustard, and spicy Dynamite glaze.',
    meta: '99 Sauce · Black Sauce · Dynamite',
  },
  {
    index: '03',
    title: 'Five Amman Neighborhood Kitchens',
    body: 'Serving Abdoun, 7th Circle, Mecca Street, Marj Al-Hamam, and 5B Mall daily—with Abdoun staying open late until 4:00 AM for Amman night owls.',
    meta: 'Daily Service · Abdoun Until 4 AM',
  },
  {
    index: '04',
    title: 'Amman Roots, Global Footprint',
    body: 'What began as a determined local burger and wings concept in Jordan now operates beyond Amman across Iraq, Oman, Morocco, and the United States.',
    meta: 'Jordan · Iraq · Oman · Morocco · US',
  },
];

function GlassSpotlightCard({
  index,
  title,
  body,
  meta,
}: {
  index: string;
  title: string;
  body: string;
  meta: string;
}) {
  const cardRef = useSpotlightRef<HTMLElement>();

  return (
    <article
      ref={cardRef}
      className="pillar-card spotlight-card relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] p-6 sm:p-8 backdrop-blur-xl shadow-[0_20px_40px_-12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] transition-colors duration-300 hover:border-[#EA580C]/45"
    >
      <div className="relative z-10 flex flex-col justify-between h-full gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono-tabular">
            <span className="text-[#F59E0B]">
              <TextScramble text={index} trigger="view" durationMs={480} />
            </span>
            <span className="text-[#F5F2EB]/55">{meta}</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
            {title}
          </h3>
          <p className="text-sm sm:text-base text-[#F5F2EB]/75 leading-relaxed">{body}</p>
        </div>
      </div>
    </article>
  );
}

export function WhySection() {
  return (
    <section
      id="why-99grill"
      className="relative bg-[#151311] text-[#F5F2EB] py-20 sm:py-28 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3 mb-12">
          <div className="text-xs font-mono-tabular text-[#F59E0B]">06. Why 99Grill</div>
          <SplitTextReveal
            text="Crafted for Amman since 2012."
            variant="mask-lines"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight"
          />
          <p className="text-sm sm:text-base text-[#F5F2EB]/75 leading-relaxed">
            Four verifiable commitments that turned a local Amman grill into one of Jordan&apos;s
            most recognized burger houses.
          </p>
        </div>

        <ScrollReveal
          preset="scale-depth"
          selector=".pillar-card"
          stagger={0.09}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {BRAND_PILLARS.map((pillar) => (
            <GlassSpotlightCard key={pillar.index} {...pillar} />
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
