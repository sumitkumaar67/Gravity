import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import NoticeBox from "../components/NoticeBox";
import HeroOrbital from "../components/HeroOrbital";
import offerLecturesImg from "../assets/offer-lectures.jpg";
import offerMentorsImg from "../assets/offer-mentors.jpg";
import offerLibraryImg from "../assets/offer-library.jpg";

const OFFER_ROWS = [
  {
    id: "lectures",
    eyebrow: "Structured Learning",
    title: "Topic-wise lectures for every subject",
    description:
      "Follow a clear path from exam to subject to chapter. Every topic brings together hand-picked lectures, notes, and exercises in one distraction-free place.",
    image: offerLecturesImg,
    alt: "A student watching a lecture on a laptop at a wooden study desk with an open notebook",
  },
  {
    id: "mentors",
    eyebrow: "1:1 Mentorship",
    title: "Connect with IIT & NIT mentors for career guidance",
    description:
      "Verified seniors and top rankers guiding your preparation. Talk through study plans, doubtful topics, or which college and branch fits your goal.",
    image: offerMentorsImg,
    alt: "A senior student explaining concepts in an open notebook to a younger student at a library table",
  },
  {
    id: "library",
    eyebrow: "Resource Library",
    title: "Books, PDFs, PYQs, and practice questions",
    description:
      "Browse a growing library packed with reference book PDFs, previous year question papers (PYQs), and practice sheets filtered easily by exam and tag.",
    image: offerLibraryImg,
    alt: "A wooden study desk neatly laid with reference books, handwritten notes, and practice papers",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Pick your exam",
    description:
      "Choose your exam and a subject. Gravity lays out the chapters in the order you should study them, from the basics to exam-level topics.",
  },
  {
    step: "02",
    title: "Study chapter by chapter",
    description:
      "Every topic gathers hand-picked lectures, notes and exercises in one distraction-free place.",
  },
  {
    step: "03",
    title: "Practise and ask for guidance",
    description:
      "Work through PYQs and practice sheets by exam and tag, then bring your doubts to a 1:1 mentor session.",
  },
];

const FAQ_ITEMS = [
  {
    question: "What is Gravity?",
    answer:
      "Gravity is a free entrance-exam preparation platform that brings your subjects, chapter-wise lectures, notes, a resource library, exam notices, and 1:1 mentorship into one place.",
  },
  {
    question: "Who are the mentors?",
    answer:
      "Verified seniors and top rankers from IITs and NITs who have already cleared the exam and now guide aspirants on Gravity.",
  },
  {
    question: "What is inside the Resource Library?",
    answer:
      "Reference book PDFs, previous year question papers (PYQs), and practice sheets, filtered easily by exam and tag so you only see what applies to you.",
  },
  {
    question: "How is the study material organised?",
    answer:
      "By exam, then subject, then chapter. Each topic brings together hand-picked lectures, notes, and exercises in one distraction-free place.",
  },
  {
    question: "How do I get started?",
    answer:
      "Create your free account, pick your exam, and open your first chapter. Explore Exams shows every subject available for the exam you are preparing for.",
  },
  {
    question: "How do I keep up with exam updates?",
    answer:
      "Latest Notices carries exam announcements and important Gravity updates, and the Notices page keeps the full list in one place.",
  },
];

const ROLE_HOME = {
  student: "/home",
  mentor: "/mentor",
  admin: "/admin",
};

function LandingPage() {
  const { user } = useAuth();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  return (
    <div>
      {/* 1. Hero — Warm Cream */}
      <section className="bg-cream py-14 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.04em] text-primary sm:text-sm">
              For entrance-exam aspirants
            </p>

            <h1 className="mt-4 max-w-[46rem] text-4xl font-medium leading-[1.1] text-navy-alt sm:text-5xl lg:text-[4rem]">
              Smart preparation today builds your seat tomorrow.
            </h1>

            <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-[#394256] md:text-lg">
              All your entrance exam subjects, chapter-wise lectures, notes,
              library materials, and mentor guidance organized in one simple
              place.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={user ? "/exams" : "/login"}
                className="inline-flex items-center gap-2 rounded-btn bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3559cc] sm:text-base"
              >
                <span>Explore Exams</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>

              {!user && (
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-btn border border-[#04070e]/15 bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-white/80 sm:text-base"
                >
                  Join Us
                </Link>
              )}
            </div>
          </div>

          <div>
            <HeroOrbital />
          </div>
        </div>
      </section>

      {/* 2. What we offer on Gravity — Warm Cream */}
      <section className="bg-cream py-16 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.02em] text-primary">
              What you get
            </p>
            <h2 className="mt-3 max-w-[48rem] text-4xl font-medium leading-[1.1] text-navy-alt md:text-[3.25rem]">
              What we offer on Gravity
            </h2>
            <p className="mt-4 max-w-[35rem] text-base leading-relaxed text-[#394256] md:text-lg">
              Everything you need for focused entrance exam preparation,
              completely free of cost and built for clarity.
            </p>
          </div>

          <div className="mt-14 border-t border-[#04070e]/20">
            {OFFER_ROWS.map((row) => (
              <div
                key={row.id}
                className="grid items-center gap-8 border-b border-[#04070e]/20 py-10 md:grid-cols-2 lg:gap-20 lg:py-12"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[#04070e]/15 bg-white p-3">
                  <img
                    src={row.image}
                    alt={row.alt}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.02em] text-primary">
                    {row.eyebrow}
                  </p>
                  <h3 className="mt-3 text-3xl font-medium leading-[1.1] text-navy-alt md:text-[2.5rem]">
                    {row.title}
                  </h3>
                  <p className="mt-4 max-w-[35rem] text-base leading-relaxed text-[#394256]">
                    {row.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How Gravity works — Soft Periwinkle */}
      <section className="bg-periwinkle py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.02em] text-primary-dark">
              How it works
            </p>
            <h2 className="mt-3 max-w-[48rem] text-4xl font-medium leading-[1.1] text-navy-alt md:text-[3.25rem]">
              A clear path from exam to chapter
            </h2>
            <p className="mt-4 max-w-[35rem] text-base leading-relaxed text-[#394256] md:text-lg">
              Gravity keeps every subject, topic and resource in order, so you
              always know what to study next.
            </p>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
            {HOW_IT_WORKS_STEPS.map((item, index) => (
              <div key={item.step} className="relative">
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-periwinkle-alt font-serif text-[22px] font-medium text-primary-dark">
                    {item.step}
                  </span>
                  {index < HOW_IT_WORKS_STEPS.length - 1 && (
                    <div
                      className="hidden h-px flex-1 bg-[#04070e]/20 md:block"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <h3 className="mt-6 text-2xl font-medium leading-[1.2] text-navy-alt">
                  {item.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-[#394256]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Latest Notices — Soft Periwinkle */}
      <NoticeBox />

      {/* 5. Meet the mentors — Warm Cream */}
      <section className="bg-cream py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <p className="text-sm font-semibold uppercase tracking-[0.02em] text-primary">
            1:1 Mentorship
          </p>
          <h2 className="mt-3 max-w-[48rem] text-4xl font-medium leading-[1.1] text-navy-alt md:text-[3.25rem]">
            Verified seniors and top rankers, one message away.
          </h2>
          <p className="mt-4 max-w-[35rem] text-base leading-relaxed text-[#394256] md:text-lg">
            Every Gravity mentor has recently cleared the entrance exam
            you&apos;re preparing for and studies at an IIT or NIT. Ask about
            study plans, doubtful topics, or college and branch choices.
          </p>

          <Link
            to="/mentors"
            className="mt-8 inline-flex items-center rounded-btn bg-primary px-5 py-3 text-base font-semibold text-white transition hover:bg-[#3559cc]"
          >
            Meet the mentors
          </Link>
        </div>
      </section>

      {/* 6. FAQs — Warm Cream */}
      <section id="faqs" className="border-t border-[#04070e]/15 bg-cream py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-20 lg:px-10">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold uppercase tracking-[0.02em] text-primary">
              FAQs
            </p>
            <h2 className="mt-3 text-4xl font-medium leading-[1.1] text-navy-alt md:text-[3.25rem]">
              Questions, answered.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#394256] md:text-lg">
              What students usually want to know before they start preparing on
              Gravity.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="border-t border-[#04070e]/20">
              {FAQ_ITEMS.map((faq, index) => {
                const isOpen = openFaqIndex === index;

                return (
                  <div key={faq.question} className="border-b border-[#04070e]/20">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqIndex(isOpen ? null : index)
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left"
                    >
                      <span className="font-sans text-base font-semibold text-navy-alt">
                        {faq.question}
                      </span>
                      <span
                        className="shrink-0 text-xl font-normal leading-none text-navy-alt"
                        aria-hidden="true"
                      >
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>

                    {isOpen && (
                      <p className="pb-5 text-base leading-relaxed text-[#394256]">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-10">
              <h3 className="text-2xl font-medium text-navy-alt md:text-[2rem]">
                Still have a question?
              </h3>
              <p className="mt-2 text-base text-[#394256]">
                Head to Help &amp; Support for account, lecture, library and
                mentor queries.
              </p>
              <Link
                to="/help"
                className="mt-5 inline-flex items-center rounded-btn border border-primary/20 px-5 py-3 text-sm font-semibold text-primary transition hover:border-primary/40 hover:bg-white/60"
              >
                Visit Help &amp; Support
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final CTA — Deep Midnight Navy */}
      <section className="border-b border-white/15 bg-navy py-20 text-center lg:py-28">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
          <h2 className="text-4xl font-medium leading-[1.1] text-cream md:text-[3.25rem]">
            Start with today&apos;s chapter.
          </h2>
          <p className="mx-auto mt-4 max-w-[35rem] text-base leading-relaxed text-cream-alt md:text-lg">
            Join Gravity and bring your subjects, chapter-wise lectures, notes,
            PYQs and mentors into one simple place.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {user ? (
              <Link
                to={ROLE_HOME[user.role] || "/"}
                className="inline-flex items-center rounded-btn bg-amber px-5 py-3 text-base font-semibold text-white transition hover:bg-[#dd9940]"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                to="/register"
                className="inline-flex items-center rounded-btn bg-amber px-5 py-3 text-base font-semibold text-white transition hover:bg-[#dd9940]"
              >
                Join Us
              </Link>
            )}

            <Link
              to={user ? "/exams" : "/login"}
              className="inline-flex items-center rounded-btn border border-white/20 px-5 py-3 text-base font-semibold text-white transition hover:border-white/40 hover:bg-white/5"
            >
              Explore Exams
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
