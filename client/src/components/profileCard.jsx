const STATUS_BADGE = {
  pending: { box: "bg-amber-50 text-amber-800 ring-amber-600/20", dot: "bg-amber-500" },
  accepted: { box: "bg-emerald-50 text-emerald-800 ring-emerald-600/20", dot: "bg-emerald-500" },
  declined: { box: "bg-slate-100 text-slate-600 ring-slate-500/20", dot: "bg-slate-400" },
};

/* ---------- Link helpers ---------- */

// Only allow http(s) links, so a saved "javascript:..." value can never run.
function getSafeUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw);
  if (hasScheme && !/^https?:\/\//i.test(raw)) return "";
  return hasScheme ? raw : `https://${raw.replace(/^\/+/, "")}`;
}

// Accepts "@handle", "handle" or a full profile URL.
function getInstagramLink(handle) {
  const clean = String(handle || "")
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
  return clean ? `https://instagram.com/${encodeURIComponent(clean)}` : "";
}

// wa.me needs a country code; without one, fall back to a normal phone link.
function getPhoneLink(number) {
  const raw = String(number || "").trim();
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return raw.startsWith("+") || digits.length > 10
    ? `https://wa.me/${digits}`
    : `tel:${digits}`;
}

/* ---------- Icons ---------- */

function Icon({ children, className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const ICONS = {
  college: (
    <>
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </>
  ),
  achievement: (
    <>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </>
  ),
  exam: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </>
  ),
  email: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  ),
};

const SOCIAL_PATHS = {
  linkedin:
    "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z",
  instagram:
    "M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z",
  facebook:
    "M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z",
};

/* ---------- Building blocks ---------- */

function Avatar({ name, photoUrl, fallback }) {
  const initials =
    String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .filter((_, i, all) => i === 0 || i === all.length - 1)
      .join("")
      .toUpperCase() || fallback;

  const shape = "h-24 w-24 rounded-full shadow-md ring-4 ring-white";

  return photoUrl ? (
    <img src={photoUrl} alt={name || "Profile photo"} className={`${shape} bg-white object-cover`} />
  ) : (
    <div
      aria-hidden="true"
      className={`${shape} flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 text-2xl font-semibold tracking-wide text-white`}
    >
      {initials}
    </div>
  );
}

function StatusBadge({ status }) {
  if (!status) return null;
  const style = STATUS_BADGE[status] || STATUS_BADGE.pending;
  return (
    <span
      className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${style.box}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}

function DetailRow({ icon, label, value, href }) {
  if (!value) return null;
  const external = href?.startsWith("http");
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-primary ring-1 ring-inset ring-slate-200/70">
        <Icon>{ICONS[icon]}</Icon>
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</dt>
        <dd className="break-words text-sm font-medium text-slate-800">
          {href ? (
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="underline-offset-2 hover:text-primary hover:underline"
            >
              {value}
            </a>
          ) : (
            value
          )}
        </dd>
      </div>
    </div>
  );
}

function SocialLink({ type, href, label, color }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} profile`}
      title={label}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${color}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d={SOCIAL_PATHS[type]} />
      </svg>
    </a>
  );
}

function CardShell({ children }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      {/* Soft header banner */}
      <div className="h-20 shrink-0 bg-gradient-to-br from-sky-100 via-indigo-50 to-violet-100" />
      <div className="-mt-12 flex flex-1 flex-col px-6 pb-6">{children}</div>
    </article>
  );
}

/* ---------- Card ---------- */

function ProfileCard({
  variant = "mentor",
  name,
  photoUrl = "",
  college = "",
  achievement = "",
  exam = "",
  bio = "",
  message = "",
  status = "",
  isConnected = false,
  contacts = {},
  actions = null,
}) {
  const {
    linkedin = "",
    instaHandle = "",
    facebook = "",
    whatsapp = "",
    email = "",
  } = contacts || {};

  const isStudent = variant === "student";
  const fallback = isStudent ? "S" : "M";

  // Compact card: public / not-yet-connected mentor
  if (!isStudent && !isConnected) {
    return (
      <CardShell>
        <div className="flex flex-1 flex-col items-center text-center">
          <Avatar name={name} photoUrl={photoUrl} fallback={fallback} />
          <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">{name}</h3>
          {college && (
            <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-slate-500">
              <Icon className="h-4 w-4 text-primary">{ICONS.college}</Icon>
              <span>{college}</span>
            </p>
          )}
          <StatusBadge status={status} />
        </div>
        {actions && <div className="mt-5 w-full border-t border-slate-100 pt-4">{actions}</div>}
      </CardShell>
    );
  }

  // Full card: connected mentor, or student request seen by a mentor
  const socials = [
    { type: "linkedin", label: "LinkedIn", color: "text-[#0A66C2]", href: getSafeUrl(linkedin) },
    { type: "instagram", label: "Instagram", color: "text-[#E1306C]", href: getInstagramLink(instaHandle) },
    { type: "facebook", label: "Facebook", color: "text-[#1877F2]", href: getSafeUrl(facebook) },
  ].filter((item) => item.href);

  const showSocials = !isStudent && socials.length > 0;
  const showEmptyNote = !isStudent && socials.length === 0 && !email && !whatsapp;
  const examName = isStudent && exam !== "None" ? exam : "";
  const hasDetails = college || examName || achievement || email || whatsapp;

  return (
    <CardShell>
      <header className="flex flex-col items-center text-center">
        <Avatar name={name} photoUrl={photoUrl} fallback={fallback} />
        <h3 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">{name}</h3>
        <p className="mt-0.5 text-xs font-medium uppercase tracking-widest text-slate-500">
          {isStudent ? "Student" : "Mentor"}
        </p>
        <StatusBadge status={status} />
      </header>

      <div className="flex-1">
        {bio && <p className="mt-4 text-center text-sm leading-relaxed text-slate-600">{bio}</p>}

        {hasDetails && (
          <dl className="mt-5 space-y-3 border-t border-slate-100 pt-5">
            <DetailRow icon="exam" label="Target exam" value={examName} />
            <DetailRow icon="college" label="College" value={college} />
            <DetailRow icon="achievement" label="Achievement" value={achievement} />
            <DetailRow icon="email" label="Email" value={email} href={email && `mailto:${email}`} />
            <DetailRow icon="phone" label="WhatsApp" value={whatsapp} href={getPhoneLink(whatsapp)} />
          </dl>
        )}

        {message && (
          <blockquote className="mt-5 rounded-r-lg border-l-2 border-primary bg-slate-50 px-4 py-3 text-sm italic leading-relaxed text-slate-600">
            &ldquo;{message}&rdquo;
          </blockquote>
        )}
      </div>

      {showSocials && (
        <div className="mt-5 flex items-center justify-center gap-3 border-t border-slate-100 pt-4">
          {socials.map((item) => (
            <SocialLink key={item.type} {...item} />
          ))}
        </div>
      )}

      {showEmptyNote && (
        <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          No contact details shared yet.
        </p>
      )}

      {actions && <div className="mt-5">{actions}</div>}
    </CardShell>
  );
}

export default ProfileCard;