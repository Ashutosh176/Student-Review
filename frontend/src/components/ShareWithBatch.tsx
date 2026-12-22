import { useState } from 'react';

// "Share with your batch": the moment after writing a review is when a student
// is most willing to ask their class group to add theirs. One forward to a
// batch WhatsApp group reaches 60-200 classmates and recent graduates who
// know the sender, which no cold email can. Each channel is tagged with
// utm_source=batch_share&utm_medium=<channel> so we can see what works.

type Lang = 'en' | 'hi';
type Channel = 'whatsapp' | 'telegram' | 'linkedin' | 'native' | 'copy';

function shareLink(slug: string, channel: Channel): string {
  return `${window.location.origin}/write-review?college=${encodeURIComponent(slug)}&utm_source=batch_share&utm_medium=${channel}`;
}

function message(name: string, link: string, lang: Lang): string {
  return lang === 'hi'
    ? `Maine abhi ${name} ka review likha StudentReview.in par, bilkul anonymous. Juniors college choose karne se pehle yahi padhte hain. Tum bhi apna experience likh do (placements, faculty, hostel), 5 minute lagenge, naam kahin nahi dikhta: ${link}`
    : `I just reviewed ${name} on StudentReview.in, anonymously. Juniors read these before choosing a college. Add your experience too (placements, faculty, hostel). It takes 5 minutes and your name is never shown: ${link}`;
}

export function ShareWithBatch({ slug, name, compact = false }: { slug: string; name: string; compact?: boolean }) {
  const [lang, setLang] = useState<Lang>('en');
  const [copied, setCopied] = useState(false);
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const open = (channel: Channel) => {
    const link = shareLink(slug, channel);
    const text = message(name, link, lang);
    if (channel === 'whatsapp') window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    if (channel === 'telegram')
      window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text.replace(`: ${link}`, ''))}`, '_blank', 'noopener');
    if (channel === 'linkedin') window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`, '_blank', 'noopener');
    if (channel === 'native') navigator.share({ text }).catch(() => undefined);
    if (channel === 'copy') {
      navigator.clipboard
        ?.writeText(text)
        .then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        })
        .catch(() => undefined);
    }
  };

  return (
    <div className={`rounded-xl border border-brand/30 bg-brand-light ${compact ? 'p-4' : 'mt-6 p-5'} text-left`}>
      <p className="text-[15px] font-semibold">Share with your batch 🎓</p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-sub">
        One message in your class or alumni WhatsApp group can bring 10 more honest reviews of {name}, and that is what makes the page
        useful for juniors.
      </p>

      <div className="mt-3 rounded-lg border border-line bg-white p-3 text-[12.5px] leading-relaxed">
        <div className="mb-2 flex gap-1.5 text-[11.5px]">
          {(['en', 'hi'] as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`rounded-full border px-2.5 py-0.5 ${lang === l ? 'border-brand bg-brand text-white' : 'border-line text-sub'}`}
            >
              {l === 'en' ? 'English' : 'Hinglish'}
            </button>
          ))}
        </div>
        {message(name, shareLink(slug, 'whatsapp'), lang)}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => open('whatsapp')} className="btn btn-primary btn-sm">
          Share on WhatsApp
        </button>
        {canNativeShare && (
          <button type="button" onClick={() => open('native')} className="btn btn-sm">
            More apps…
          </button>
        )}
        <button type="button" onClick={() => open('telegram')} className="btn btn-sm">
          Telegram
        </button>
        <button type="button" onClick={() => open('linkedin')} className="btn btn-sm">
          LinkedIn
        </button>
        <button type="button" onClick={() => open('copy')} className="btn btn-sm">
          {copied ? 'Copied ✓' : 'Copy message'}
        </button>
      </div>
      <p className="mt-2.5 text-[11.5px] text-sub">Tip: alumni groups count too. Graduates can review the college they studied at.</p>
    </div>
  );
}
