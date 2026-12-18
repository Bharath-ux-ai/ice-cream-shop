import Button from '../components/Button.jsx'
import ArtOfMeltingSection from '../sections/ArtOfMeltingSection.jsx'

export default function SecondVideoPage({ onFirstFrame, onProgress, onNavigate }) {
  return (
    <>
      <ArtOfMeltingSection
        deferLoad={false}
        onFirstFrame={onFirstFrame}
        onProgress={onProgress}
        onNavigate={onNavigate}
      />

      <section className="section-y bg-milk">
        <div className="container-x mx-auto max-w-3xl text-center">
          <span className="eyebrow-pill mb-5">Chapter II Complete</span>
          <h2 className="text-4xl font-black uppercase leading-[1.02] tracking-tight text-cocoa sm:text-5xl">
            Ready for a real scoop?
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-cocoa/80">
            Explore our six small-batch flavours or head back to the opening story.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Button
              href="/#flavours"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('/#flavours')
              }}
            >
              Explore Six Flavours
            </Button>
            <Button
              href="/"
              variant="outline"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('/')
              }}
            >
              Back to Home
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
