import Link from 'next/link';
import {readDsaLearnEnvDefault} from '@/lib/feature-flags';
import {BrandMark} from '@/components/ui/BrandMark';
import {FirstProgramDemo} from '@/components/learn/FirstProgramDemo';
import {MarketingNav} from '@/components/marketing/MarketingNav';
import styles from './Home.module.scss';

const questions = [
  ['Can I start without coding experience?', 'Yes. C++ Foundations begins with your first program. You’ll need a computer and a C++ compiler for the exercises. The first lesson helps you get set up.'],
  ['What is included in the guided curriculum?', 'Choose foundations, a 30-week internship plan or longer-term placement preparation. Practise with 300 data structures and algorithms problems and 50 SQL exercises. Adjust your study time and exam breaks in Settings.'],
  ['Does Gradient run or grade my code?', 'Visual labs can run Python and trace a teaching subset of C++ in your browser. Lessons are self-assessed. Use your own development environment for full projects.'],
  ['How do I review a lesson?', 'Open the Review queue for scheduled questions or choose Flashcards for a quick self-test. Try answering a question from memory before you look at your notes.'],
  ['Where is my progress saved?', 'Your study progress and notes stay in this browser. Export a JSON backup in Settings to move or restore them. Automatic cloud sync is not available. Signing in on another device does not transfer your progress.'],
  ['What if a lesson takes more than one session?', 'Keep going at your own pace. Your progress is saved as you finish activities. The time shown is an estimate.'],
];

export default function HomePage() {
  const showDsaLearn = readDsaLearnEnvDefault();
  return <div className={styles.home}>
    <a className={styles.skip} href="#main">Skip to content</a>
    <MarketingNav/>
    <main id="main" tabIndex={-1}>
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>C++ · Java · Interview practice</span>
          <h1 id="hero-heading" className={styles['heading-1']}>Learn to code.<br/><span>Get ready for internships.</span></h1>
          <p className={styles['body-3']}>Start with a small program. Practise one idea at a time, build a project and learn to explain your choices in an interview.</p>
          <Link href="/sign-up" className={styles.primary}>Start learning <span aria-hidden="true">↗</span></Link>
          <p className={styles.heroNote}>New to coding? Start with lesson one.</p>
          <div className={styles.proof} aria-label="Guided curriculum"><div><strong>30</strong><span>weeks of prep</span></div><div><strong>300</strong><span>coding problems</span></div></div>
        </div>
        <div className={styles.heroPreview}>
          <div className={styles.previewNote}><span className={styles.eyebrow}>Try your first example</span></div>
          <FirstProgramDemo/>
          <p className={styles.demoCaption}><span aria-hidden="true">↳</span> Choose an answer to see how the program works.</p>
        </div>
      </section>

      <section id="curriculum" className={styles.section} aria-labelledby="curriculum-heading">
        <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>The learning path</span><h2 id="curriculum-heading" className={styles['heading-2']}>Build from the basics.</h2></div><p>Start with programming fundamentals, then practise algorithms and build a project.</p></div>
        <div className={showDsaLearn ? styles.courses : `${styles.courses} ${styles.coursesTwo}`}>
          <Link href="/app/subjects/cpp" className={styles.course}><div className={styles.courseTop}><span className={styles.eyebrow}>01 / Start here</span><span aria-hidden="true">↗</span></div><span className={styles.courseSymbol} aria-hidden="true">C++</span><h3 className={styles['heading-4']}>C++ Foundations</h3><p>Start with hello, world. Learn the language through programs you can test and explain.</p><span className={styles.courseMeta}>30 guided lessons <span>View course <span aria-hidden="true">↗</span></span></span></Link>
          <Link href="/app/subjects/dsa" className={styles.course}><div className={styles.courseTop}><span className={styles.eyebrow}>02 / Practice tracker</span><span aria-hidden="true">↗</span></div><span className={`${styles.courseSymbol} ${styles.dsaSymbol}`} aria-hidden="true">[ → ]</span><h3 className={styles['heading-4']}>Data structures &amp; algorithms</h3><p>Learn a pattern, solve a problem and revisit it later to check your understanding.</p><span className={styles.courseMeta}>37 patterns · 300 problems <span>View practice <span aria-hidden="true">↗</span></span></span></Link>
          {showDsaLearn && <Link href="/app/subjects/dsa/learn" className={styles.course}><div className={styles.courseTop}><span className={styles.eyebrow}>03 / Interactive DSA course</span><span aria-hidden="true">↗</span></div><span className={`${styles.courseSymbol} ${styles.dsaLearnSymbol}`} aria-hidden="true">{'{ ↗ }'}</span><h3 className={styles['heading-4']}>DSA Learn Course</h3><p>Structured 44-chapter curriculum with AlgoMaster video walkthroughs, visual diagrams, interactive trace labs and guided drills.</p><span className={styles.courseMeta}>44 chapters · 11 phases <span>Open DSA Learn <span aria-hidden="true">↗</span></span></span></Link>}
        </div>
        <div className={styles.roadmap}><p><span>Beyond the guided courses</span> Practise SQL, explore computer science and build APIs with FastAPI or Spring Boot.</p><Link href="/explore">Explore the roadmap <span aria-hidden="true">↗</span></Link></div>
      </section>

      <section id="how-it-works" className={styles.section} aria-labelledby="approach-heading">
        <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>A rhythm for learning</span><h2 id="approach-heading" className={styles['heading-2']}>Read it. Try it. Recall it.</h2></div><p>Each learning step gives an idea somewhere to go, from understanding to practice.</p></div>
        <div className={styles.steps}>{[
          ['01', 'Understand one idea', 'Read a focused lesson and work through the example. Start with a question you can answer.'],
          ['02', 'Put it into practice', 'Explore an algorithm in Visual labs. Change an input, step through the result and save what you learned in Notebook.'],
          ['03', 'Bring it back to mind', 'Use Review to revisit earlier lessons. Try each question from memory, then check your answer.'],
        ].map(([number, title, text]) => <article key={number}><span className={styles.stepNumber}>{number}</span><h3 className={styles['heading-6']}>{title}</h3><p>{text}</p></article>)}</div>
      </section>

      <section className={styles.statement} aria-labelledby="statement-heading"><span className={styles.eyebrow}>Progress without the pressure</span><h2 id="statement-heading" className={styles['heading-2']}>A little more understanding.<br/><span>A foundation you can build on.</span></h2><p>No streak to rescue. No missed day penalties. Finish a learning step, then move forward. Your notes and progress stay in this browser, with backup export in Settings.</p></section>

      <section id="questions" className={`${styles.section} ${styles.faqSection}`} aria-labelledby="faq-heading"><div><span className={styles.eyebrow}>Before you begin</span><h2 id="faq-heading" className={styles['heading-2']}>Good questions.<br/>Clear answers.</h2><Link href="/setup/cpp" className={styles.textLink}>Set up C++ <span aria-hidden="true">↗</span></Link></div><div className={styles.faq}>{questions.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>

      <section className={styles.closing} aria-labelledby="closing-heading"><span className={styles.eyebrow}>Your first learning step</span><h2 id="closing-heading" className={styles['heading-2']}>Start with one program.<br/>Give yourself room to grow.</h2><Link href="/sign-up" className={styles.primary}>Start learning <span aria-hidden="true">↗</span></Link></section>
    </main>
    <footer className={styles.footer}><Link href="/" className={styles.brand}><BrandMark/>Gradient</Link><p>One idea. Then the next.</p><nav aria-label="Footer navigation"><Link href="/explore">Roadmap</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/sign-in">Sign in</Link></nav></footer>
  </div>;
}
