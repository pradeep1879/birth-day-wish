import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  Gift,
  Heart,
  ImagePlus,
  Music2,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Upload,
  WandSparkles,
  X,
} from "lucide-react";
import "./styles.css";
import { BirthdayExperience } from "./components/BirthdayExperience";
import { birthdayDemo } from "./data/birthdayDemo";

type FormState = {
  name: string;
  sender: string;
  relationship: string;
  date: string;
  message: string;
  theme: string;
  age: string;
  photo?: string;
  memories: string[];
  introMedia?: string;
  music?: string;
};
const initial: FormState = {
  name: birthdayDemo.recipientName,
  sender: birthdayDemo.senderName,
  relationship: "Best friend",
  date: birthdayDemo.birthdayDate,
  message: birthdayDemo.message,
  theme: "Dreamy",
  age: String(birthdayDemo.age),
  photo: birthdayDemo.primaryPhoto,
  memories: birthdayDemo.memories.map((memory) => memory.src),
};
const themes = [
  [
    "Dreamy",
    "linear-gradient(135deg,#e9e1ff,#f8cbd8)",
    "A little bit of magic",
  ],
  ["Romantic", "linear-gradient(135deg,#5b1f35,#d36b83)", "For your person"],
  [
    "Best Friends",
    "linear-gradient(135deg,#ffe9b7,#ff9e7a)",
    "The good kind of chaos",
  ],
  ["Minimal", "linear-gradient(135deg,#f3f0ea,#d6d0c5)", "Less, but better"],
  ["Luxury", "linear-gradient(135deg,#26222d,#b99a63)", "A little extra"],
  ["Retro", "linear-gradient(135deg,#e5c9a8,#b05b46)", "Good times, rewind"],
  ["Party", "linear-gradient(135deg,#3d2b86,#ee7bb3)", "Let’s celebrate"],
  ["Elegant", "linear-gradient(135deg,#d9e7e4,#799b94)", "Quietly beautiful"],
];
const suggestions = [
  "Happy birthday to someone who makes every ordinary day feel special…",
  "Here’s to another trip around the sun, and all the magic waiting for you.",
  "You make the world softer, brighter, and so much more fun. Happy birthday!",
];

function App() {
  const [mode, setMode] = useState<"home" | "create" | "preview">("home");
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(initial);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const update = (key: keyof FormState, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));
  const upload = (e: React.ChangeEvent<HTMLInputElement>, multiple = false) => {
    const files = [...(e.target.files || [])];
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () =>
        setForm((f) =>
          multiple
            ? { ...f, memories: [...f.memories, String(reader.result)] }
            : { ...f, photo: String(reader.result) },
        );
      reader.readAsDataURL(file);
    });
  };
  const next = () => (step < 7 ? setStep(step + 1) : setMode("preview"));
  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 2200);
  };

  // The public route is the finished cinematic story. The builder remains in this file for future authoring flows.
  return <BirthdayExperience form={{ name: birthdayDemo.recipientName, sender: birthdayDemo.senderName, relationship: "Best friend", date: birthdayDemo.birthdayDate, message: birthdayDemo.message, theme: "Dreamy", age: String(birthdayDemo.age), photo: birthdayDemo.primaryPhoto, memories: birthdayDemo.memories.map((memory) => memory.src), memoryCaptions: birthdayDemo.memories.map((memory) => memory.caption), music: birthdayDemo.music, musicFallback: birthdayDemo.musicFallback }} />;

  if (mode === "preview") return <BirthdayExperience form={form} />;
  if (mode === "home")
    return (
      <Landing
        onStart={() => setMode("create")}
        onExample={() => {
          setForm(initial);
          setMode("preview");
        }}
      />
    );
  return (
    <main className="app-shell">
      <nav className="topbar">
        <button className="brand" onClick={() => setMode("home")}>
          <span className="brand-mark">✦</span> bloom
        </button>
        <div className="save-state">
          <span className="green-dot" /> Saved locally
        </div>
        <button className="exit" onClick={() => setMode("home")}>
          Exit
        </button>
      </nav>
      <section className="wizard-wrap">
        <div className="wizard-head">
          <div>
            <span className="eyebrow">Your little masterpiece</span>
            <h1>
              {step === 7
                ? "Ready to make it real?"
                : [
                    "",
                    "Who are we celebrating?",
                    "Add their photo",
                    "Write something from the heart",
                    "Add the moments",
                    "Choose the vibe",
                    "Make it yours",
                    "Preview",
                  ][step]}
            </h1>
          </div>
          <span className="step-count">
            0{step} <i>/</i> 07
          </span>
        </div>
        <div className="progress">
          <span style={{ width: `${(step / 7) * 100}%` }} />
        </div>
        <div className="wizard-grid">
          <div className="form-panel">
            {step === 1 && <StepOne form={form} update={update} />}
            {step === 2 && <StepTwo form={form} upload={upload} />}
            {step === 3 && <StepThree form={form} update={update} />}
            {step === 4 && (
              <StepFour form={form} upload={upload} setForm={setForm} />
            )}
            {step === 5 && <StepFive form={form} update={update} />}
            {step === 6 && <StepSix form={form} update={update} />}
            {step === 7 && <StepSeven form={form} setMode={setMode} />}
            <div className="form-actions">
              {step > 1 && (
                <button className="back-btn" onClick={() => setStep(step - 1)}>
                  <ArrowLeft size={16} /> Back
                </button>
              )}
              <button className="primary-btn" onClick={next}>
                {step === 7 ? "Create birthday surprise" : "Continue"}{" "}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          <LiveCard form={form} />
        </div>
      </section>
      {toast && (
        <div className="toast">
          <Check size={15} /> {toast}
        </div>
      )}
    </main>
  );
}

function Landing({
  onStart,
  onExample,
}: {
  onStart: () => void;
  onExample: () => void;
}) {
  return (
    <main className="landing">
      <nav className="topbar landing-nav">
        <button className="brand">
          <span className="brand-mark">✦</span> bloom
        </button>
        <div className="nav-note">
          Made for the people who make life beautiful
        </div>
        <button className="nav-link" onClick={onExample}>
          See an example <ArrowRight size={15} />
        </button>
      </nav>
      <section className="hero">
        <div className="hero-copy">
          <div className="pill">
            <span>✦</span> The thoughtful way to say it
          </div>
          <h1>
            Make their birthday <em>unforgettable.</em>
          </h1>
          <p className="hero-sub">
            Create a birthday surprise they’ll actually remember — a tiny world
            made just for them.
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={onStart}>
              Create birthday surprise <ArrowRight size={17} />
            </button>
            <button className="text-btn" onClick={onExample}>
              <span className="play-circle">
                <Play size={12} fill="currentColor" />
              </span>{" "}
              See how it feels
            </button>
          </div>
          <div className="social-proof">
            <div className="avatar-stack">
              <span>🧑🏻</span>
              <span>👩🏽</span>
              <span>👨🏼</span>
              <span>👩🏻</span>
            </div>
            <span>
              Loved by <strong>2,000+</strong> thoughtful humans
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="sparkle s1">✦</div>
          <div className="sparkle s2">✧</div>
          <div className="card-float">
            <div className="card-top">
              <span>FOR SARAH</span>
              <span>09.27.25</span>
            </div>
            <div className="card-image">
              <div className="photo-placeholder">
                {initial.photo ? <img src={initial.photo} /> : <span>✿</span>}
              </div>
              <div className="card-glow" />
            </div>
            <div className="card-bottom">
              <span className="script">happy birthday</span>
              <span className="mini-heart">♥</span>
            </div>
          </div>
          <div className="floating-note note-one">
            a little
            <br />
            <strong>surprise</strong> ✨
          </div>
          <div className="floating-note note-two">
            made with
            <br />
            <strong>love</strong> ♡
          </div>
          <div className="orb orb-one" />
          <div className="orb orb-two" />
        </div>
      </section>
      <div className="landing-foot">
        <span>Scroll to discover</span>
        <div className="line" />
        <span>01 / 03</span>
      </div>
    </main>
  );
}

function StepOne({
  form,
  update,
}: {
  form: FormState;
  update: (k: keyof FormState, v: string) => void;
}) {
  return (
    <div className="step-content">
      <p className="step-intro">
        Let’s start with the person who deserves a little extra love today.
      </p>
      <label>
        What’s their name?
        <input
          autoFocus
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="e.g. Sarah"
        />
      </label>
      <label>
        How do you know them?
        <div className="select-wrap">
          <select
            value={form.relationship}
            onChange={(e) => update("relationship", e.target.value)}
          >
            {[
              "Best friend",
              "Brother",
              "Sister",
              "Girlfriend",
              "Boyfriend",
              "Wife",
              "Husband",
              "Mom",
              "Dad",
              "Other",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <ChevronDown size={17} />
        </div>
      </label>
      <label>
        When is the big day? <span className="optional">optional</span>
        <input
          type="date"
          value={form.date}
          onChange={(e) => update("date", e.target.value)}
        />
      </label>
    </div>
  );
}
function StepTwo({
  form,
  upload,
}: {
  form: FormState;
  upload: (e: React.ChangeEvent<HTMLInputElement>, m?: boolean) => void;
}) {
  return (
    <div className="step-content">
      <p className="step-intro">
        One good photo can say more than a thousand words. Choose one that feels
        like them.
      </p>
      <label className="upload-zone">
        {form.photo ? (
          <img src={form.photo} />
        ) : (
          <>
            <span className="upload-icon">
              <ImagePlus size={25} />
            </span>
            <strong>Drop a photo here</strong>
            <span>or click to browse · JPG, PNG up to 10MB</span>
          </>
        )}
        <input type="file" accept="image/*" onChange={(e) => upload(e)} />
      </label>
      {form.photo && (
        <p className="upload-replace">
          <Upload size={15} /> Choose a different photo
        </p>
      )}
    </div>
  );
}
function StepThree({
  form,
  update,
}: {
  form: FormState;
  update: (k: keyof FormState, v: string) => void;
}) {
  return (
    <div className="step-content">
      <p className="step-intro">
        Don’t overthink it. The best messages sound like you.
      </p>
      <label>
        Your message
        <textarea
          autoFocus
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          maxLength={280}
          placeholder="Write something from the heart..."
        />
        <span className="char-count">{form.message.length} / 280</span>
      </label>
      <div className="suggestions">
        <span>Need a little inspiration?</span>
        {suggestions.map((s, i) => (
          <button key={s} onClick={() => update("message", s)}>
            <WandSparkles size={13} />{" "}
            {i === 0
              ? "Warm & thoughtful"
              : i === 1
                ? "A new adventure"
                : "Short & sweet"}
          </button>
        ))}
      </div>
    </div>
  );
}
function StepFour({
  form,
  upload,
  setForm,
}: {
  form: FormState;
  upload: (e: React.ChangeEvent<HTMLInputElement>, m?: boolean) => void;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
}) {
  return (
    <div className="step-content">
      <p className="step-intro">
        Add the little moments that made you both laugh, cry, and say “remember
        when?”
      </p>
      <div className="memory-grid">
        {form.memories.map((m, i) => (
          <div className="memory" key={m}>
            <img src={m} />
            <button
              onClick={() =>
                setForm((f) => ({
                  ...f,
                  memories: f.memories.filter((_, idx) => idx !== i),
                }))
              }
            >
              <X size={14} />
            </button>
          </div>
        ))}
        <label className="memory-add">
          <ImagePlus size={21} />
          <span>Add memories</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => upload(e, true)}
          />
        </label>
      </div>
      <p className="hint">
        <Sparkles size={14} /> You can add up to 8 photos
      </p>
    </div>
  );
}
function StepFive({
  form,
  update,
}: {
  form: FormState;
  update: (k: keyof FormState, v: string) => void;
}) {
  return (
    <div className="step-content">
      <p className="step-intro">
        Pick a feeling. You can always change it later.
      </p>
      <div className="theme-grid">
        {themes.map(([name, bg, desc]) => (
          <button
            className={`theme ${form.theme === name ? "selected" : ""}`}
            key={name}
            onClick={() => update("theme", name)}
          >
            <span style={{ background: bg }} />
            <strong>{name}</strong>
            <small>{desc}</small>
            {form.theme === name && (
              <i>
                <Check size={12} />
              </i>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
function StepSix({
  form,
  update,
}: {
  form: FormState;
  update: (k: keyof FormState, v: string) => void;
}) {
  return (
    <div className="step-content">
      <p className="step-intro">
        The finishing touches. Make it feel unmistakably yours.
      </p>
      <label>
        What age are they turning? <span className="optional">optional</span>
        <input
          value={form.age}
          onChange={(e) => update("age", e.target.value)}
          placeholder="e.g. 24"
        />
      </label>
      <div className="option-row">
        <div>
          <Music2 size={17} />
          <span>
            <strong>Background music</strong>
            <small>Softly set the mood</small>
          </span>
        </div>
        <button className="toggle on">
          <i />
        </button>
      </div>
      <div className="option-row">
        <div>
          <Sparkles size={17} />
          <span>
            <strong>Little surprises</strong>
            <small>Confetti, sparkles & joy</small>
          </span>
        </div>
        <button className="toggle on">
          <i />
        </button>
      </div>
    </div>
  );
}
function StepSeven({
  form,
  setMode,
}: {
  form: FormState;
  setMode: React.Dispatch<React.SetStateAction<"home" | "create" | "preview">>;
}) {
  return (
    <div className="step-content final-step">
      <div className="tiny-confetti">✦　✧　✦</div>
      <h2>
        Your surprise is
        <br />
        <em>ready to bloom.</em>
      </h2>
      <p>
        Everything looks lovely. Preview the experience before you send it to{" "}
        {form.name || "them"}.
      </p>
      <button className="preview-btn" onClick={() => setMode("preview")}>
        <Play size={15} fill="currentColor" /> Preview surprise
      </button>
      <div className="details">
        <span>
          <Check size={14} /> {form.theme} mood
        </span>
        <span>
          <Check size={14} /> Personal message
        </span>
        <span>
          <Check size={14} /> {form.memories.length || 0} memories
        </span>
      </div>
    </div>
  );
}
function LiveCard({ form }: { form: FormState }) {
  return (
    <aside className="live-preview">
      <span className="live-label">
        <span className="green-dot" /> Live preview
      </span>
      <div
        className="mini-story"
        style={{ background: form.theme === "Luxury" ? "#26222d" : "" }}
      >
        <div className="story-top">
          <span>bloom</span>
          <span>⋯</span>
        </div>
        <div className="story-center">
          {form.photo ? (
            <img src={form.photo} />
          ) : (
            <div className="story-avatar">✿</div>
          )}
          <span className="story-eyebrow">A little surprise for</span>
          <strong>{form.name || "someone special"}</strong>
          <span className="story-heart">♡</span>
        </div>
        <div className="story-foot">
          made with love · {form.sender || "you"}
        </div>
      </div>
      <p className="preview-caption">
        This is how their first moment will feel.
      </p>
    </aside>
  );
}

function Experience({
  form,
  onClose,
  open,
  setOpen,
}: {
  form: FormState;
  onClose: () => void;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <main className={`experience ${open ? "is-open" : ""}`}>
      <div className="exp-noise" />
      <button className="exp-close" onClick={onClose}>
        <X size={19} /> Edit surprise
      </button>
      {!open ? (
        <div className="opening">
          <div className="exp-stars">✦　✧　✦</div>
          <span className="eyebrow light">A tiny world made for you</span>
          <h1>
            Someone has a<br />
            <em>little surprise.</em>
          </h1>
          <p>Take a breath. This one’s just for you.</p>
          <button className="gift-btn" onClick={() => setOpen(true)}>
            <Gift size={22} />
            <span>Tap to open</span>
            <small>your birthday surprise</small>
          </button>
          <div className="opening-foot">
            with love, {form.sender || "someone who cares"}{" "}
            <Heart size={14} fill="currentColor" />
          </div>
        </div>
      ) : (
        <div className="reveal">
          <div className="reveal-glow" />
          <span className="eyebrow light">The day the world got brighter</span>
          <h1>
            Happy birthday,
            <br />
            <em>{form.name || "beautiful human"}!</em> <span>🎂</span>
          </h1>
          <div className="reveal-photo">
            {form.photo ? <img src={form.photo} /> : <span>✿</span>}
          </div>
          <p className="reveal-message">
            “{form.message || "You make every ordinary day feel special."}”
          </p>
          <div className="memory-strip">
            {form.memories.length ? (
              form.memories.map((m) => <img key={m} src={m} />)
            ) : (
              <span>today is for celebrating you · ♡</span>
            )}
          </div>
          <button className="replay" onClick={() => setOpen(false)}>
            <RotateCcw size={14} /> Replay from the beginning
          </button>
        </div>
      )}
      <div className="exp-confetti">✦　·　♡　·　✧　·　✦　·　♡</div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
