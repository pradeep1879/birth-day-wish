import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CakeSlice,
  Heart,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Volume2,
} from "lucide-react";
import { birthdayDemo } from "../data/birthdayDemo";

export type BirthdayScene =
  | "intro"
  | "countdown"
  | "welcome"
  | "music"
  | "balloons"
  | "birthday"
  | "cake"
  | "memories"
  | "letter"
  | "final";
type BirthdayData = {
  name: string;
  sender: string;
  relationship: string;
  date?: string;
  message: string;
  age?: string;
  photo?: string;
  memories: string[];
  theme: string;
  music?: string;
  musicFallback?: string;
  memoryCaptions?: string[];
  cakeAsset?: string;
  envelopeAsset?: string;
  introMedia?: string;
};
type Props = { form: BirthdayData };

const sceneOrder: BirthdayScene[] = [
  "intro",
  "countdown",
  "welcome",
  "music",
  "balloons",
  "birthday",
  "cake",
  "memories",
  "letter",
  "final",
];
const nextScene: Record<BirthdayScene, BirthdayScene> = {
  intro: "countdown",
  countdown: "welcome",
  welcome: "music",
  music: "balloons",
  balloons: "birthday",
  birthday: "cake",
  cake: "memories",
  memories: "letter",
  letter: "final",
  final: "final",
};

const birthdayAudio = typeof Audio !== "undefined" ? new Audio() : null;
let configuredAudioSource = "";
async function startBirthdayMusic() {
  if (!birthdayAudio) return;
  if (!configuredAudioSource) {
    configuredAudioSource = birthdayDemo.music;
    birthdayAudio.src = configuredAudioSource;
    birthdayAudio.preload = "auto";
    birthdayAudio.volume = 0.62;
    birthdayAudio.loop = true;
  }
  try {
    await birthdayAudio.play();
  } catch (error) {
    console.warn("Birthday music could not start:", error);
  }
}
function resetBirthdayMusic() {
  if (!birthdayAudio) return;
  birthdayAudio.pause();
  birthdayAudio.currentTime = 0;
}

function useScene() {
  const [scene, setScene] = useState<BirthdayScene>("intro");
  const [key, setKey] = useState(0);
  const go = (next: BirthdayScene) => {
    if (next === "intro") resetBirthdayMusic();
    setKey((k) => k + 1);
    setScene(next);
  };
  return {
    scene,
    key,
    go,
    progress: sceneOrder.indexOf(scene) / (sceneOrder.length - 1),
  };
}

function StarField() {
  const stars = useMemo(
    () =>
      Array.from({ length: 58 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 61) % 100}%`,
        size: `${2 + (i % 3)}px`,
        delay: `${(i % 8) * -0.7}s`,
      })),
    [],
  );
  return (
    <div className="star-field" aria-hidden="true">
      {stars.map((s) => (
        <i
          key={s.id}
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}

function AssetImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(event) => {
        event.currentTarget.removeAttribute("src");
        event.currentTarget.classList.add("asset-fallback");
      }}
    />
  );
}

function useBirthdayMusic(source: string, fallback: string) {
  const [playing, setPlaying] = useState(() =>
    Boolean(birthdayAudio && !birthdayAudio.paused),
  );
  const [muted, setMuted] = useState(false);
  const audio = birthdayAudio;
  useEffect(() => {
    if (!audio) return;
    setPlaying(!audio.paused);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => {
      if (fallback && !audio.src.endsWith(fallback)) {
        audio.src = fallback;
        configuredAudioSource = fallback;
      }
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
    };
  }, [audio, fallback]);
  const toggle = async () => {
    if (!audio) return;
    try {
      if (playing) {
        audio.pause();
      } else {
        await startBirthdayMusic();
      }
    } catch {
      setPlaying(false);
    }
  };
  const toggleMute = () => {
    if (!audio) return;
    audio.muted = !muted;
    setMuted(!muted);
  };
  return { playing, muted, toggle, toggleMute };
}

function useAssetPreload(form: BirthdayData) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const imageSources = [
      form.photo,
      ...form.memories,
      birthdayDemo.cakeAsset,
      birthdayDemo.envelopeAsset,
    ].filter(Boolean) as string[];
    const images = imageSources.map(
      (src) =>
        new Promise<void>((resolve) => {
          const image = new Image();
          image.onload = () => resolve();
          image.onerror = () => resolve();
          image.src = src;
        }),
    );
    const audio = new Audio();
    audio.preload = "metadata";
    audio.src = form.music || birthdayDemo.music;
    const audioReady = new Promise<void>((resolve) => {
      audio.onloadedmetadata = () => resolve();
      audio.onerror = () => resolve();
      window.setTimeout(resolve, 700);
    });
    const finish = () => {
      if (!cancelled) setReady(true);
    };
    Promise.all([...images, audioReady]).then(finish);
    const timer = window.setTimeout(finish, 1600);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      audio.src = "";
    };
  }, [form]);
  return ready;
}
function Progress({
  scene,
  onBack,
}: {
  scene: BirthdayScene;
  onBack: () => void;
}) {
  return (
    <div className="journey-chrome">
      <button aria-label="Back to previous scene" onClick={onBack}>
        <ArrowLeft size={16} />
      </button>
      <div className="journey-dots">
        {sceneOrder.map((s, i) => (
          <i
            key={s}
            className={i <= sceneOrder.indexOf(scene) ? "active" : ""}
          />
        ))}
      </div>
      <span>{String(sceneOrder.indexOf(scene) + 1).padStart(2, "0")} / 10</span>
    </div>
  );
}
function SceneButton({
  children,
  onClick,
  secondary = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      className={`journey-btn ${secondary ? "secondary" : ""}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function IntroScene({
  form,
  onNext,
}: {
  form: BirthdayData;
  onNext: () => void;
}) {
  return (
    <div className="journey-scene intro-scene">
      <div className="intro-media">
        {form.photo ? (
          <AssetImage src={form.photo} alt="" />
        ) : (
          <div className="intro-art">
            <span>✦</span>
            <Heart size={48} fill="currentColor" />
          </div>
        )}
      </div>
      <div className="intro-shade" />
      <div className="scene-copy intro-copy">
        <span className="scene-kicker">
          A little note from {form.sender || "someone special"}
        </span>
        <h1>
          Every birthday, I’ve wanted to give you something special…
          This time, 
          <br />
          <em>I made a little something just for you...</em>
        </h1>
        <SceneButton
          onClick={() => {
            void startBirthdayMusic();
            onNext();
          }}
        >
          Tap to continue <ArrowRight size={16} />
        </SceneButton>
      </div>
    </div>
  );
}

function useCurrentDate() {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  useEffect(() => {
    const interval = window.setInterval(
      () => setCurrentDate(new Date()),
      60_000,
    );
    return () => window.clearInterval(interval);
  }, []);
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(currentDate);
}

function CountdownScene({
  form,
  onNext,
}: {
  form: BirthdayData;
  onNext: () => void;
}) {
  const [count, setCount] = useState("3");
  const currentDate = useCurrentDate();
  useEffect(() => {
    if (form.date) return;
    if (count === "1") {
      const t = window.setTimeout(() => setCount("BEGIN"), 850);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setCount(String(Number(count) - 1)), 850);
    return () => window.clearTimeout(t);
  }, [count, form.date]);
  return (
    <div className="journey-scene countdown-scene">
      <StarField />
      <div className="scene-copy">
        <span className="scene-kicker">
          Someone crafted something magical for
        </span>
        <h1 className="recipient-script">{form.name || "you"}</h1>
        <div className="clock-label">Today, somewhere in the world...</div>
        <div className="countdown-number current-date">
          {form.date ? currentDate : count}
        </div>
        <p>Take a breath. Your little universe is ready.</p>
        <SceneButton onClick={onNext}>
          Begin <Sparkles size={15} />
        </SceneButton>
      </div>
    </div>
  );
}
function WelcomeScene({
  form,
  onNext,
}: {
  form: BirthdayData;
  onNext: () => void;
}) {
  return (
    <div className="journey-scene welcome-scene">
      <StarField />
      <div className="glass-welcome">
        <div className="tiny-cake">🎂</div>
        <span className="scene-kicker">
          For {form.name || "someone wonderful"}
        </span>
        <h1>
          I made something
          <br />
          <em>special just for you.</em>
        </h1>
        <p>
          A tiny collection of moments, wishes, and all the reasons you make
          life brighter.
        </p>
        <SceneButton onClick={onNext}>
          Let's go <ArrowRight size={16} />
        </SceneButton>
        <div className="tiny-progress">● ━ · · ·</div>
      </div>
    </div>
  );
}
function MusicScene({ onNext }: { onNext: () => void }) {
  const { playing, muted, toggle, toggleMute } = useBirthdayMusic(
    birthdayDemo.music,
    birthdayDemo.musicFallback,
  );
  return (
    <div className="journey-scene sparse-scene">
      <StarField />
      <div className="scene-copy">
        <Music2 className="scene-icon" size={28} />
        <span className="scene-kicker">A soundtrack for this moment</span>
        <h1>
          Something special
          <br />
          <em>is waiting...</em>
        </h1>
        <div className="music-control">
          <button
            aria-label={playing ? "Pause music" : "Play music"}
            onClick={toggle}
          >
            {playing ? (
              <Pause size={18} />
            ) : (
              <Play size={18} fill="currentColor" />
            )}
          </button>
          <span>
            {playing ? "Playing your moment" : "Play music"}
            <small>
              {playing
                ? "Tap again to pause"
                : "Sound stays off until you choose"}
            </small>
          </span>
          <button
            className="music-mute"
            aria-label={muted ? "Unmute music" : "Mute music"}
            onClick={toggleMute}
          >
            <Volume2 size={15} />
          </button>
        </div>
        <button className="skip-link" onClick={onNext}>
          {playing ? "Continue" : "Skip for now"} <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
type BalloonId = "pink" | "orange" | "green" | "blue" | "purple";
const balloonColors: BalloonId[] = [
  "pink",
  "orange",
  "green",
  "blue",
  "purple",
];

function Balloon({
  id,
  index,
  disabled,
  onPop,
  onDone,
}: {
  id: BalloonId;
  index: number;
  disabled: boolean;
  onPop: (id: BalloonId, point: { x: number; y: number }) => void;
  onDone: (id: BalloonId) => void;
}) {
  const [state, setState] = useState<"idle" | "popping" | "popped">("idle");
  const ref = useRef<HTMLButtonElement>(null);
  const pop = () => {
    if (disabled || state !== "idle" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    navigator.vibrate?.(20);
    setState("popping");
    onPop(id, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    window.setTimeout(() => {
      setState("popped");
      onDone(id);
    }, 620);
  };
  if (state === "popped") return null;
  return (
    <button
      ref={ref}
      aria-label={`Pop ${id} balloon`}
      className={`balloon ${id} ${state}`}
      style={{
        animationDelay: `${index * -0.6}s`,
        animationDuration: `${4.2 + (index % 4) * 0.45}s`,
      }}
      onClick={pop}
    >
      <i />
    </button>
  );
}

function BalloonBurst({
  x,
  y,
  final,
}: {
  x: number;
  y: number;
  final: boolean;
}) {
  const pieces = useMemo(
    () =>
      Array.from({ length: final ? 24 : 15 }, (_, index) => ({
        id: index,
        angle: index * (360 / (final ? 24 : 15)),
        distance: 35 + (index % 5) * 12,
        color: ["#f7b1c7", "#fff7d3", "#bc8bea", "#8ed6f0", "#f2c577"][
          index % 5
        ],
      })),
    [final],
  );
  return (
    <div
      className="balloon-burst"
      style={{ left: x, top: y }}
      aria-hidden="true"
    >
      <div className="burst-glow" />
      {pieces.map((piece) => (
        <i
          key={piece.id}
          className={
            piece.id % 3 === 0 ? "confetti-piece star" : "confetti-piece"
          }
          style={{
            background: piece.color,
            ["--angle" as string]: `${piece.angle}deg`,
            ["--distance" as string]: `${piece.distance}px`,
          }}
        >
          {piece.id % 3 === 0 ? "✦" : ""}
        </i>
      ))}
    </div>
  );
}

function BalloonsScene({ onNext }: { onNext: () => void }) {
  const [popped, setPopped] = useState<Set<BalloonId>>(new Set());
  const [bursts, setBursts] = useState<
    Array<{ id: string; x: number; y: number; final: boolean }>
  >([]);
  const [revealedWords, setRevealedWords] = useState<string[]>([]);
  const [celebration, setCelebration] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const popWords = ["You", "are", "loved", "beyond", "measure"];
  const doneTimer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (doneTimer.current) window.clearTimeout(doneTimer.current);
    },
    [],
  );
  const handlePop = (id: BalloonId, point: { x: number; y: number }) => {
    const final = popped.size === balloonColors.length - 1;
    const bounds = sceneRef.current?.getBoundingClientRect();
    const localPoint = {
      x: point.x - (bounds?.left || 0),
      y: point.y - (bounds?.top || 0),
    };
    setBursts((items) => [
      ...items,
      { id: `${id}-${Date.now()}`, ...localPoint, final },
    ]);
    setRevealedWords((words) => [...words, popWords[popped.size]]);
    if (final) setCelebration(true);
  };
  const handleDone = (id: BalloonId) => {
    setPopped((previous) => {
      const next = new Set(previous);
      next.add(id);
      return next;
    });
    if (popped.size === balloonColors.length - 1)
      doneTimer.current = window.setTimeout(onNext, 1100);
  };
  return (
    <div ref={sceneRef} className="journey-scene balloons-scene">
      <StarField />
      <div className="scene-copy balloon-copy">
        <span className="scene-kicker">A little bit of fun</span>
        <h1>
          Pop the
          <br />
          <em>balloons!</em>
        </h1>
        <p>
          {celebration
            ? "You found them all! ❤️"
            : `${balloonColors.length - popped.size} left to go`}
        </p>
      </div>
      <div className="balloon-cluster">
        {balloonColors.map((color, index) => (
          <Balloon
            key={color}
            id={color}
            index={index}
            disabled={popped.has(color)}
            onPop={handlePop}
            onDone={handleDone}
          />
        ))}
      </div>
      {revealedWords.length > 0 && (
        <div className="balloon-word-reveal" aria-live="polite">
          {revealedWords.map((word, index) => (
            <span key={`${word}-${index}`}>{word}</span>
          ))}
        </div>
      )}
      {bursts.map((burst) => (
        <BalloonBurst key={burst.id} {...burst} />
      ))}
      <div className="balloon-hint">
        Tap each one to pop <span>♡</span>
      </div>
    </div>
  );
}
function Cake({
  candlesOut,
  onBlow,
  asset,
}: {
  candlesOut: boolean;
  onBlow: () => void;
  asset?: string;
}) {
  return (
    <div className="cake-wrap">
      <AssetImage
        src={asset || birthdayDemo.cakeAsset}
        alt="Birthday cake"
        className="cake-asset"
      />
      <div className="flames">
        {[0, 1, 2, 3].map((i) => (
          <i className={candlesOut ? "out" : ""} key={i}>
            ✦
          </i>
        ))}
      </div>
      <div className="candles">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} />
        ))}
      </div>
      <div className="cake-top" />
      <div className="cake-body">
        <span>♡</span>
        <span>♡</span>
        <span>♡</span>
      </div>
      <div className="cake-plate" />
      {!candlesOut && (
        <SceneButton onClick={onBlow}>
          Blow the candles <Sparkles size={15} />
        </SceneButton>
      )}
    </div>
  );
}
function BirthdayScene({ onNext }: { onNext: () => void }) {
  return (
    <div className="journey-scene birthday-scene">
      <StarField />
      <div className="scene-copy">
        <h1 className="birthday-title birthday-page-message">
          {birthdayDemo.page6Message}
        </h1>
        <Cake
          candlesOut={false}
          onBlow={onNext}
          asset={birthdayDemo.cakeAsset}
        />
      </div>
    </div>
  );
}
function CakeScene({ onNext }: { onNext: () => void }) {
  const [cut, setCut] = useState(false);
  return (
    <div className="journey-scene cake-scene">
      <StarField />
      <div className="scene-copy">
        <span className="scene-kicker">Make a wish ✨</span>
        <h1>
          Now let's
          <br />
          <em>celebrate.</em>
        </h1>
        <div className={`cake-large ${cut ? "cut" : ""}`}>
          <Cake
            candlesOut={true}
            onBlow={() => undefined}
            asset={birthdayDemo.cakeAsset}
          />
          <div className="knife" />
        </div>
        <SceneButton
          onClick={() => {
            if (cut) return;
            setCut(true);
            window.setTimeout(onNext, 850);
          }}
          disabled={cut}
        >
          {cut ? "Cake cut!" : "Cut the cake"} <CakeSlice size={16} />
        </SceneButton>
      </div>
    </div>
  );
}
function MemoriesScene({
  form,
  onNext,
}: {
  form: BirthdayData;
  onNext: () => void;
}) {
  const [currentMemoryIndex, setCurrentMemoryIndex] = useState(0);
  const memories = form.memories.map((src, index) => ({
    id: `memory-${index + 1}`,
    src,
    caption: form.memoryCaptions?.[index] || "A favorite moment",
  }));
  const currentMemory = memories[currentMemoryIndex];
  const goNext = () =>
    setCurrentMemoryIndex((previous) =>
      Math.min(previous + 1, memories.length - 1),
    );
  const goPrevious = () =>
    setCurrentMemoryIndex((previous) => Math.max(previous - 1, 0));
  return (
    <div className="journey-scene memories-scene">
      <StarField />
      <div className="scene-copy">
        <span className="scene-kicker">The good kind of nostalgia</span>
        <h1>
          A few favorite
          <br />
          <em>moments.</em>
        </h1>
        <p className="swipe-sub">(Tap the cards to turn the page)</p>
      </div>
      <div className="memory-deck">
        {memories.length > 1 && (
          <div className="memory-back-card" aria-hidden="true" />
        )}
        {currentMemory && (
          <div className="memory-card active" key={currentMemory.id}>
            <div className="memory-card-topline">
              <span>MEMORY {currentMemoryIndex + 1}</span>
              <span>♡</span>
            </div>
            <AssetImage src={currentMemory.src} alt={currentMemory.caption} />
            <span>{currentMemory.caption}</span>
          </div>
        )}
      </div>
      <div className="memory-controls">
        <button
          className="deck-tap previous"
          aria-label="Previous memory"
          onClick={goPrevious}
          disabled={currentMemoryIndex === 0}
        >
          <ArrowLeft size={18} />
        </button>
        <button
          className="deck-tap"
          aria-label="Next memory"
          onClick={() =>
            currentMemoryIndex + 1 >= memories.length ? onNext() : goNext()
          }
        >
          <ArrowRight size={18} />
        </button>
      </div>
      <div className="deck-count">
        {currentMemoryIndex + 1} / {memories.length}
      </div>
    </div>
  );
}
function LetterScene({
  form,
  onNext,
}: {
  form: BirthdayData;
  onNext: () => void;
}) {
  const [open, setOpen] = useState(false);
  const hasAdvanced = useRef(false);

  useEffect(() => {
    if (!open || hasAdvanced.current) return;

    const timer = window.setTimeout(() => {
      hasAdvanced.current = true;
      onNext();
    }, 12000);

    return () => window.clearTimeout(timer);
  }, [open, onNext]);

  return (
    <div className="journey-scene letter-scene">
      <StarField />
      <div className="letter-ambient" aria-hidden="true" />
      <div className="letter-dust" aria-hidden="true">✦　·　✧　·　✦</div>
      <div className="scene-copy">
        <span className="scene-kicker letter-kicker">A little something for you</span>
        <h1 className="letter-heading">A message<br/><em>from my heart.</em></h1>
        <div
          className={`envelope ${open ? "opened" : ""}`}
          onClick={() => setOpen(true)}
        >
          <AssetImage
            src={form.envelopeAsset || birthdayDemo.envelopeAsset}
            alt=""
            className="envelope-asset"
          />
          <div className="envelope-flap" />
          <div className="paper">
            <div className="letter-mark">♡</div>
            <p className="letter-message">
              {form.message || birthdayDemo.message}
            </p>
            <div className="letter-detail">✦</div>
          </div>
          {!open && <span className="envelope-cta">Tap to open</span>}
        </div>
        {open && (
          <SceneButton
            onClick={() => {
              hasAdvanced.current = true;
              onNext();
            }}
          >
            One more thing <Heart size={15} fill="currentColor" />
          </SceneButton>
        )}
      </div>
    </div>
  );
}
function FinalScene({
  form,
  onReplay,
}: {
  form: BirthdayData;
  onReplay: () => void;
}) {
  const currentDate = useCurrentDate();
  const hearts = useMemo(
    () =>
      Array.from({ length: 11 }, (_, index) => ({
        id: index,
        left: `${8 + index * 8}%`,
        delay: `${index * 0.45}s`,
        duration: `${5 + (index % 4) * 0.8}s`,
        size: `${12 + (index % 4) * 4}px`,
      })),
    [],
  );
  const confetti = useMemo(
    () =>
      Array.from({ length: 5 }, (_, index) => ({
        id: index,
        left: `${16 + index * 17}%`,
        delay: `${index * 1.4}s`,
      })),
    [],
  );
  return (
    <div
      className="journey-scene final-scene"
      onClick={onReplay}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onReplay();
      }}
      aria-label="Tap anywhere to replay"
    >
      <StarField />
      <div className="final-sparkles" aria-hidden="true">
        {[0, 1, 2, 3].map((sparkle) => (
          <i key={sparkle}>✦</i>
        ))}
      </div>
      <div className="final-floating-hearts" aria-hidden="true">
        {hearts.map((heart) => (
          <i
            key={heart.id}
            style={{
              left: heart.left,
              animationDelay: heart.delay,
              animationDuration: heart.duration,
              fontSize: heart.size,
            }}
          >
            ♡
          </i>
        ))}
      </div>
      <div className="final-confetti" aria-hidden="true">
        {confetti.map((piece) => (
          <i
            key={piece.id}
            style={{ left: piece.left, animationDelay: piece.delay }}
          />
        ))}
      </div>
      <div className="scene-copy">
        <span className="scene-kicker final-kicker">One last thing...</span>
        <AssetImage
          src={form.photo || birthdayDemo.primaryPhoto}
          alt={`${form.name} portrait`}
          className="final-photo"
        />
        <h2 className="final-title">
          Happy Birthday,
          <br />
          <strong>{form.name || "beautiful human"} ❤️</strong>
        </h2>
        <p className="final-wish">
          May this year bring you more laughter,
          <br />
          more adventures, and more beautiful memories.
        </p>
        <p className="final-love">With love, always.</p>
        <div className="final-clock current-date">
          <span>Today, somewhere in the world...</span>
          {currentDate}
        </div>
        <span className="final-replay-hint">tap anywhere to replay</span>
      </div>
    </div>
  );
}

export function BirthdayExperience({ form }: Props) {
  const { scene, key, go, progress } = useScene();
  const assetsReady = useAssetPreload(form);
  const next = () => go(nextScene[scene]);
  const previous = () => {
    const i = sceneOrder.indexOf(scene);
    go(sceneOrder[Math.max(0, i - 1)]);
  };
  if (!assetsReady)
    return (
      <main className="birthday-journey">
        <div className="asset-loading">
          Preparing your surprise<span>✦</span>
        </div>
      </main>
    );
  return (
    <main className="birthday-journey">
      <div className="journey-viewport" key={key}>
        {scene !== "intro" && scene !== "final" && (
          <Progress scene={scene} onBack={previous} />
        )}{" "}
        {scene === "intro" && <IntroScene form={form} onNext={next} />}{" "}
        {scene === "countdown" && <CountdownScene form={form} onNext={next} />}{" "}
        {scene === "welcome" && <WelcomeScene form={form} onNext={next} />}{" "}
        {scene === "music" && <MusicScene onNext={next} />}{" "}
        {scene === "balloons" && <BalloonsScene onNext={next} />}{" "}
        {scene === "birthday" && <BirthdayScene onNext={next} />}{" "}
        {scene === "cake" && <CakeScene onNext={next} />}{" "}
        {scene === "memories" && <MemoriesScene form={form} onNext={next} />}{" "}
        {scene === "letter" && <LetterScene form={form} onNext={next} />}{" "}
        {scene === "final" && (
          <FinalScene form={form} onReplay={() => go("intro")} />
        )}
        <div
          className="journey-progress-line"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </main>
  );
}
