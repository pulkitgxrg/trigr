import BuilderPreview from "./BuilderPreview"
import SectionIntro from "./SectionIntro"

export default function BuilderSection() {
  return (
    <section id="builder" className="scroll-mt-16 border-b border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionIntro
          n={3}
          label="Workflow builder"
          lead="Drag it together."
          muted="Publish in a click."
          body="Pick a trigger, chain the actions, fill in the fields. No config files and no code."
        />
        <BuilderPreview />
      </div>
    </section>
  )
}
