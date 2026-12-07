import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

const STORAGE_KEY = 'dion-feedback-prompt';
const DELAY_MS = 40_000;
const EXPERIENCES = ['Easy to use', 'Mostly fine', 'Difficult'] as const;
const OFFER_ANSWERS = ['Yes', 'Not yet'] as const;
const LAST_STEP = 4;
const SKYTECH_URL = 'https://skytechghana.com';

const QUESTIONS = [
  'What is the user experience like?',
  'Would you buy from this site?',
  'What should we improve?',
  'What is your email address?',
] as const;

const NOTES = [
  'This helps us improve your experience on this site.',
  'Yes if you would. Not yet if you would not.',
  'One thing is enough. You can leave this blank.',
  'We only use it to reply. We do not share it.',
] as const;

export const FeedbackPrompt: React.FC = () => {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dismissRef = useRef<() => void>(() => {});
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [experience, setExperience] = useState<(typeof EXPERIENCES)[number] | ''>('');
  const [offerClear, setOfferClear] = useState<(typeof OFFER_ANSWERS)[number] | ''>('');
  const [improvement, setImprovement] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const remember = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* private browsing can block storage */
    }
  };

  dismissRef.current = () => {
    remember();
    setOpen(false);
  };

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      seen = false;
    }
    if (seen) return;

    const wait = Math.max(0, DELAY_MS - performance.now());
    const timer = window.setTimeout(() => setOpen(true), wait);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const chooseExperience = (choice: (typeof EXPERIENCES)[number]) => {
    setExperience(choice);
    setMessage('');
    window.setTimeout(() => setStep(2), 180);
  };

  const chooseOffer = (choice: (typeof OFFER_ANSWERS)[number]) => {
    setOfferClear(choice);
    setMessage('');
    window.setTimeout(() => setStep(3), 180);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!experience || !offerClear) {
      setStep(experience ? 2 : 1);
      return;
    }
    setStatus('saving');
    setMessage('');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page_url: window.location.href,
          email,
          experience,
          offer_clear: offerClear,
          improvement,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setStatus('error');
        setMessage(data?.error || 'Could not send that just now. Please try again.');
        return;
      }
      remember();
      setStatus('done');
    } catch {
      setStatus('error');
      setMessage('Could not send that just now. Please try again.');
    }
  };

  if (!open) return null;

  const progress = status === 'done' ? 1 : (step + 1) / (LAST_STEP + 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        aria-label="Close survey"
        className="absolute inset-0 bg-[#1C140C]/40 backdrop-blur-[2px]"
        onClick={() => dismissRef.current()}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="feedback-rise relative w-full max-w-[26rem] overflow-hidden rounded-[1.6rem] bg-[#FBF7F1] text-[#1C140C] shadow-[0_24px_80px_rgba(28,20,12,0.22)]"
      >
        <div className="h-px bg-[#1C140C]/10">
          <div
            className="h-px bg-[#D4AF37] transition-[width] duration-500 ease-out"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        <div className="px-6 pb-6 pt-5 sm:px-8 sm:pb-7 sm:pt-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#1C140C]/45">
              {status === 'done' ? 'Survey received' : step === 0 ? 'Quick survey' : `0${step}  /  04`}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={() => dismissRef.current()}
              aria-label="Close"
              className="rounded-full p-1 text-[#1C140C]/45 hover:text-[#1C140C] cursor-pointer"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          {status === 'done' ? (
            <div className="pt-7 pb-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#1C140C]/45">
                Quick survey
              </p>
              <h2 id={titleId} className="mt-3 font-['Poppins',sans-serif] text-2xl leading-snug font-medium">
                Thank you.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#1C140C]/70">
                We will use your answers to improve the site. Skytech Ghana, the developers of this website, will read them.
              </p>
            </div>
          ) : (
            <form onSubmit={submit}>
              {step === 0 ? (
                <div className="feedback-rise px-2 pb-1 pt-8 text-center">
                  <p id={titleId} className="mx-auto max-w-[18rem] text-sm leading-relaxed text-[#1C140C]/75">
                    We&apos;re conducting a quick survey to improve your experience on this site.
                    This survey only takes a few seconds.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="mt-6 w-full rounded-full bg-[#D4AF37] px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1C140C] hover:bg-[#C49B2A] cursor-pointer"
                  >
                    Start survey
                  </button>
                  <div className="mt-6 border-t border-[#1C140C]/10 pt-5">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#1C140C]/55">Site developed by</p>
                    <img src="/skytech.png" alt="Skytech Ghana" className="mx-auto mt-3 h-16 w-auto sm:h-[4.5rem]" />
                  </div>
                </div>
              ) : (
              <>
              <h2
                id={titleId}
                key={QUESTIONS[step - 1]}
                className="feedback-rise mt-5 font-['Poppins',sans-serif] text-xl sm:text-2xl leading-snug font-medium"
              >
                {QUESTIONS[step - 1]}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#1C140C]/65">
                {NOTES[step - 1]}
              </p>

              <div key={step} className="feedback-rise mt-5">
                {step === 1 && (
                  <div className="space-y-2">
                    {EXPERIENCES.map((choice) => {
                      const selected = experience === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => chooseExperience(choice)}
                          className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#D4AF37] bg-white'
                              : 'border-[#1C140C]/10 bg-white/60 hover:border-[#1C140C]/25'
                          }`}
                        >
                          <span className="font-['Poppins',sans-serif] text-sm font-medium">
                            {choice}
                          </span>
                          <span className={`h-2 w-2 rounded-full ${selected ? 'bg-[#D4AF37]' : 'bg-[#1C140C]/15'}`} />
                        </button>
                      );
                    })}
                  </div>
                )}

                {step === 2 && (
                  <div className="grid grid-cols-2 gap-2">
                    {OFFER_ANSWERS.map((choice) => {
                      const selected = offerClear === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => chooseOffer(choice)}
                          className={`rounded-2xl border px-4 py-6 text-center transition-colors cursor-pointer ${
                            selected
                              ? 'border-[#D4AF37] bg-white'
                              : 'border-[#1C140C]/10 bg-white/60 hover:border-[#1C140C]/25'
                          }`}
                        >
                          <span className="font-['Poppins',sans-serif] text-sm font-medium">
                            {choice}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <textarea
                      value={improvement}
                      onChange={(event) => setImprovement(event.target.value)}
                      rows={4}
                      maxLength={1000}
                      placeholder="For example, make the next step easier to find"
                      className="w-full resize-none rounded-2xl border border-[#1C140C]/10 bg-white px-4 py-3.5 text-sm leading-relaxed outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="mt-4 w-full rounded-full bg-[#D4AF37] px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1C140C] hover:bg-[#C49B2A] cursor-pointer"
                    >
                      Continue
                    </button>
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@email.com"
                      autoComplete="email"
                      className="w-full rounded-2xl border border-[#1C140C]/10 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#D4AF37]"
                    />
                    {message && <p className="mt-3 text-xs leading-relaxed text-[#8a3b32]">{message}</p>}
                    <button
                      type="submit"
                      disabled={status === 'saving'}
                      className="mt-4 w-full rounded-full bg-[#D4AF37] px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1C140C] hover:bg-[#C49B2A] disabled:opacity-60 cursor-pointer"
                    >
                      {status === 'saving' ? 'Sending' : 'Send my answers'}
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-[#1C140C]/10 pt-5">
                <a
                  href={SKYTECH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center text-center text-[#1C140C]/70 hover:text-[#1C140C]"
                >
                  <span className="text-[10px] uppercase tracking-[0.22em]">Site developed by</span>
                  <img src="/skytech.png" alt="Skytech Ghana" className="mt-3 h-14 w-auto sm:h-16" />
                </a>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((current) => Math.max(0, current - 1))}
                    className="mt-4 block text-[11px] uppercase tracking-[0.18em] text-[#1C140C]/45 hover:text-[#1C140C] cursor-pointer"
                  >
                    Back
                  </button>
                )}
              </div>
              </>
              )}
            </form>
          )}

          {status === 'done' && (
            <a
              href={SKYTECH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 flex flex-col items-center border-t border-[#1C140C]/10 pt-5 text-[#1C140C]/70 hover:text-[#1C140C]"
            >
              <span className="text-[10px] uppercase tracking-[0.22em]">Site developed by</span>
              <img src="/skytech.png" alt="Skytech Ghana" className="mt-3 h-16 w-auto" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
