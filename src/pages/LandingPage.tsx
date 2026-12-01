import {
  ArrowRight,
  CheckCircle2,
  Construction,
  Droplets,
  Lightbulb,
  MapPin,
  Mic,
  SearchCheck,
  Trash2,
  Waves,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { SvaraLogo } from '../components/SvaraLogo';
import { useAuth } from '../context/AuthContext';

const ISSUE_TYPES = [
  {
    name: 'Road Damage',
    description: 'Potholes, broken asphalt, uneven footpaths, and damaged lanes.',
    icon: Construction,
  },
  {
    name: 'Garbage',
    description: 'Overflowing bins, uncollected waste, and roadside dumping.',
    icon: Trash2,
  },
  {
    name: 'Drainage',
    description: 'Blocked stormwater drains, sewage overflow, and waterlogging.',
    icon: Waves,
  },
  {
    name: 'Streetlights',
    description: 'Unlit poles, flickering lamps, and dark pedestrian stretches.',
    icon: Lightbulb,
  },
  {
    name: 'Water Leakage',
    description: 'Leaking supply lines, burst pipes, and valve overflows.',
    icon: Droplets,
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Speak',
    description:
      'Tell SVARA about the civic issue in your own words. No forms or government jargon required.',
    icon: Mic,
  },
  {
    step: '02',
    title: 'Confirm',
    description:
      'Review the detected issue category, severity suggestion, and location before submitting.',
    icon: CheckCircle2,
  },
  {
    step: '03',
    title: 'Track',
    description:
      'Receive a unique reference number and track or hear status updates at any time.',
    icon: SearchCheck,
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const reportTarget = user
    ? user.role === 'admin'
      ? '/admin'
      : '/report'
    : '/login';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-950">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Voice-First Civic Reporting Prototype
            </div>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-indigo-950 sm:text-5xl">
              Your voice, shaping your city.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Report civic problems naturally. SVARA turns your voice into actionable reports and helps you track what happens next.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to={reportTarget} className="svara-btn-primary px-6 py-3 text-base">
                <Mic className="h-5 w-5" />
                Report an Issue
              </Link>
              <a
                href="#how-it-works"
                className="svara-btn-secondary px-6 py-3 text-base"
              >
                How it works
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            <p className="mt-5 text-xs text-slate-500">
              Accessible by voice or text • Supports English (India) and Indian regional language options • Instant reference ID
            </p>
          </div>

          {/* Hero Visual Composition */}
          <div className="lg:col-span-6">
            <div className="svara-card relative overflow-hidden border-indigo-100 bg-white p-6 shadow-md sm:p-8">
              {/* Subtle Urban Skyline Header Illustration */}
              <div className="rounded-2xl bg-indigo-950 p-6 text-white">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-inner">
                      <Mic className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-indigo-200">
                        Voice Capture
                      </p>
                      <p className="text-sm font-semibold">
                        Listening to citizen report...
                      </p>
                    </div>
                  </div>
                  <div className="flex h-8 items-center gap-1" aria-hidden="true">
                    {[14, 24, 30, 18, 28, 16, 22].map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}px` }}
                        className="w-1.5 rounded-full bg-blue-400"
                      />
                    ))}
                  </div>
                </div>

                {/* Minimal Urban Silhouette */}
                <svg
                  viewBox="0 0 420 56"
                  className="mt-5 w-full text-indigo-900/80"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M0 56V36h22v-14h18v14h14V18h28v38h16V26h24v30h12V12h30v44h18V28h20v28h18V16h26v40h14V30h24v26h18V20h28v36h16V24h24v32h18V32h22v24H0z" />
                </svg>
              </div>

              {/* Structured Report Preview */}
              <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-medium italic text-slate-600">
                  &ldquo;There is a large pothole near the bus stop on 5th Cross in Koramangala. It&apos;s dangerous for bikes.&rdquo;
                </p>
                <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 text-xs">
                  <div>
                    <span className="text-slate-400">Detected Issue</span>
                    <p className="mt-0.5 font-semibold text-slate-900">
                      Road Damage / Pothole
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Suggested Severity</span>
                    <p className="mt-0.5 font-semibold text-red-700">High Priority</p>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 text-slate-700">
                    <MapPin className="h-3.5 w-3.5 text-blue-600" />
                    <span>5th Cross, Koramangala, Bengaluru</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-slate-200/80 bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-indigo-950 sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Three simple steps from noticing a civic problem to tracking its resolution.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="svara-card p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-950">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Issue Types */}
      <section className="border-t border-slate-200/80 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-indigo-950 sm:text-3xl">
              Supported issue types
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              SVARA automatically identifies everyday urban issues from your spoken description.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {ISSUE_TYPES.map((issue) => {
              const Icon = issue.icon;
              return (
                <div key={issue.name} className="svara-card p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {issue.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {issue.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <SvaraLogo showTagline />
              <p className="mt-3 max-w-sm text-sm text-slate-600">
                Making civic participation as simple as speaking — built for accessibility, clarity, and rapid neighbourhood reporting.
              </p>
            </div>
            <div className="md:col-span-7">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                About &amp; Prototype Disclaimer
              </h3>
              <p className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                SVARA is a hackathon prototype. Complaints submitted through this application are stored within the prototype and are not sent to municipal authorities.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
