import { readFileSync, readdirSync } from "fs";
import yaml from 'yaml';
import Head from "next/head";
import path from "path";
import { type languageFile } from "./api/languages";
import { logger } from "~/utils/logger";
import Pack from "~/components/Pack";
import LearningProgress from "~/components/LearningProgress";

export type LanguageRes = Array<{
  id: string,
  name: string,
  file: string,
  numCards: number,
  type: string
}>
function Home({ langauges }: { langauges: LanguageRes; }) {

  return (
    <>
      <Head>
        <title>Spanish GPT — Learn Spanish with Flashcards</title>
        <meta name="description" content="Practice Spanish vocabulary with free flashcards, sentence games, and on-device learning progress." />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#003333] to-[#15162c]">
        <div className="container flex flex-col items-center justify-center gap-10 px-4 py-12 sm:py-16">
          <header className="text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-teal-200">Learn a little every day</p>
            <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-[5rem]">
              Spanish GPT
            </h1>
            <p className="mt-4 text-lg text-slate-300">Build your Spanish, one card at a time.</p>
          </header>

          <LearningProgress />

          <section aria-labelledby="packs-title" className="w-full max-w-5xl">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal-200">Pick up where you like</p>
                <h2 id="packs-title" className="mt-1 text-2xl font-bold text-white">Explore study packs</h2>
              </div>
              <p className="text-sm text-slate-400">{langauges.filter(l => l.type === "vocabulary").length} packs</p>
            </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {
              langauges.filter(l => l.type === "vocabulary").map(l => (
                <Pack key={l.id} name={l.name} id={l.id} numCards={l.numCards} />

              ))
            }
          </div>
          </section>
        </div>
      </main>
    </>
  );
}

export function getServerSideProps() {
  const files = readdirSync(path.join(process.cwd(), 'src', 'data'))

  const data = files.map(file => {
    const fileReadBuffer = readFileSync(path.join(process.cwd(), 'src', 'data', file))
    try {

      const yamlData: languageFile = yaml.parse(fileReadBuffer.toString()) as languageFile

      return {
        file,
        name: yamlData.name,
        id: yamlData.id,
        numCards: yamlData.spec.data.length,
        type: yamlData.type
      }
    } catch (e) {
      logger.error(`failed reading ${file}`)
      logger.error(e)
      return null
    }
  }).filter(a => a !== null)
  return { props: { langauges: data } };
}
export default Home;
