import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { List } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import FloatingModelScene from "@/components/kit/FloatingModelScene";
import MakroTitle from "@/components/kit/MakroTitle";
import { MotionMedia } from "@/components/kit/Media";
import ScrollScrubVideo from "@/components/kit/ScrollScrubVideo";
import { FILM_GRAIN, localMediaSrc } from "@/components/kit/mediaSrc";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Button = { text: string; href: string };

type Kpi = { label: string; value: string; delta?: string; trend?: number[] };

type HeroBoardFrameMediaProps = {
  tag?: string;
  title: string;
  description?: string;
  primaryButton?: Button;
  secondaryButton?: Button;
  imageSrc: string;
  imageAlt?: string;
  videoSrc?: string;
  model?: ReactNode;
  modelAriaLabel?: string;
  kpis?: Kpi[];
  introDelay?: number;
  ariaLabel?: string;
  className?: string;
};

const spring = { type: "spring", bounce: 0.2, duration: 1 } as const;
const calm = { duration: 1.4, ease: [0.22, 1, 0.36, 1] } as const;
const BOARD_AT = 0.8;

const SLOTS = [
  { place: "left-[-1.5%] top-[10%]", depth: -140 },
  { place: "right-[-1.5%] top-[34%]", depth: -70 },
  { place: "left-[14%] bottom-[-5%] hidden sm:block", depth: -200 },
];

const Spark = ({ points }: { points: number[] }) => {
  const min = Math.min(...points);
  const span = Math.max(...points) - min || 1;
  const d = points.map((p, i) => `${i ? "L" : "M"}${((i / (points.length - 1)) * 100).toFixed(1)} ${(28 - ((p - min) / span) * 24).toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" className="h-[1.75rem] w-full overflow-visible">
      <path d={`${d} L100 30 L0 30 Z`} className="fill-accent/40" />
      <path d={d} fill="none" strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="stroke-foreground" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const KpiCard = ({ kpi, index, progress, delay, away }: { kpi: Kpi; index: number; progress: MotionValue<number>; delay: number; away?: MotionValue<number> }) => {
  const reduce = useReducedMotion();
  const slot = SLOTS[index];
  const drift = useTransform(progress, [0, 1], [0, reduce ? 0 : slot.depth]);
  return (
    <motion.div style={{ y: away ?? drift }} className={cn("absolute z-10 w-[clamp(8.5rem,17vw,13.5rem)]", slot.place)}>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 32, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring, delay }}
        className="flex flex-col gap-[clamp(0.375rem,0.8vw,0.625rem)] rounded-[var(--radius-image)] bg-card/85 p-[clamp(0.75rem,1.2vw,1.125rem)] text-card-foreground shadow-[0_1.5rem_3rem_-1.25rem_color-mix(in_srgb,var(--deep)_40%,transparent)] ring-1 ring-card/60 backdrop-blur-xl"
      >
        <p className="text-[length:var(--text-small)] leading-[1.3] text-muted-foreground [overflow-wrap:anywhere]">{kpi.label}</p>
        <div className="flex flex-wrap items-center gap-x-[0.5rem] gap-y-[0.25rem]">
          <p className="whitespace-nowrap font-[family-name:var(--font-heading)] text-[length:clamp(1.25rem,2.4vw,2rem)] leading-[1.1] tracking-[var(--heading-tracking)]">{kpi.value}</p>
          {kpi.delta && <p className="shrink-0 rounded-full bg-accent px-[0.5rem] py-[0.0625rem] text-[length:0.75rem] leading-[1.5] text-accent-foreground">{kpi.delta}</p>}
        </div>
        {kpi.trend && kpi.trend.length > 1 && <Spark points={kpi.trend} />}
      </motion.div>
    </motion.div>
  );
};

const BoardVideo = ({ tag, title, description, primaryButton, secondaryButton, imageSrc, videoSrc, introDelay = 0, ariaLabel, className }: HeroBoardFrameMediaProps) => {
  const reduce = useReducedMotion();
  const track = useRef<HTMLElement>(null);
  const pin = !reduce;
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end start"] });
  const textOpacity = useTransform(scrollYProgress, (v) => (pin ? 1 - Math.min(1, Math.max(0, v * 15)) : 1));
  const textY = useTransform(scrollYProgress, (v) => (pin ? `${Math.min(1, Math.max(0, v)) * 3}rem` : "0rem"));
  const appear = (y: number, delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { ...spring, delay: delay + introDelay } };

  return (
    <section ref={track} data-scene aria-label={ariaLabel ?? "Hero"} className={cn("relative bg-black text-white", pin ? "h-[300vh]" : "h-svh", className)}>
      <div className={cn("flex h-svh items-center justify-center overflow-hidden px-[var(--gutter)]", pin && "sticky top-0")}>
        <ScrollScrubVideo src={videoSrc!} fallbackSrc={imageSrc} track={track} className="absolute inset-0" grain={false} />
        <div aria-hidden="true" className="absolute inset-0 bg-black/40" />
        <div aria-hidden="true" style={{ backgroundImage: `url("${localMediaSrc(FILM_GRAIN)}")` }} className="pointer-events-none absolute inset-0 bg-[length:256px_256px] opacity-35" />
        <motion.div style={{ opacity: textOpacity, y: textY }} className="relative flex w-full max-w-[52rem] flex-col items-center text-center">
          {tag && (
            <motion.div {...appear(24, 0)} className="flex max-w-full items-center gap-[0.5rem] rounded-full bg-card px-[0.875rem] py-[0.375rem] text-card-foreground">
              <List aria-hidden="true" className="size-4 shrink-0 opacity-75" strokeWidth={1.5} />
              <p className="truncate text-[length:var(--text-label)] leading-[1.5]">{tag}</p>
            </motion.div>
          )}
          <MakroTitle
            tag="h1"
            text={title}
            immediate
            byLine
            delay={introDelay + 0.12}
            className="mt-[clamp(1.25rem,2.4vw,2rem)] max-w-[12em] text-[length:var(--text-display)] leading-[1.25] tracking-[var(--heading-tracking)] text-white"
          />
          {description && (
            <motion.p {...appear(48, 0.45)} className="mt-[clamp(1rem,2vw,1.5rem)] max-w-[30rem] text-balance text-[length:var(--text-body-lg)] leading-[1.5] text-white/85">
              {description}
            </motion.p>
          )}
          {(primaryButton || secondaryButton) && (
            <motion.div {...appear(48, 0.6)} className="mt-[clamp(1.75rem,3.4vw,3rem)] flex flex-wrap items-center justify-center gap-x-[1rem] gap-y-[1.25rem]">
              {primaryButton && (
                <a href={primaryButton.href} className="btn-primary btn-lg">
                  {primaryButton.text}
                </a>
              )}
              {secondaryButton && (
                <a href={secondaryButton.href} className="btn-secondary btn-lg bg-card">
                  {secondaryButton.text}
                </a>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

const BoardStill = ({
  tag,
  title,
  description,
  primaryButton,
  secondaryButton,
  imageSrc,
  imageAlt = "",
  videoSrc,
  kpis = [],
  introDelay = 0,
  ariaLabel,
  className,
}: HeroBoardFrameMediaProps) => {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const sync = () => setNarrow(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const pinVideo = !!videoSrc && !reduce && !narrow;
  const dive = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: pinVideo ? ["start start", "end end"] : ["start start", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.6 });
  const imageY = useTransform(progress, [0, 1], ["0%", reduce ? "0%" : "5%"]);

  useEffect(() => {
    if (!pinVideo) return;
    const measure = () => {
      const board = boardRef.current;
      if (board) dive.set(Math.max(0, board.offsetTop - 88));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (contentRef.current) observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [pinVideo, dive]);
  const contentY = useTransform(() => -dive.get() * Math.min(1, Math.max(0, scrollYProgress.get() / 0.25)));

  const appear = (y: number, delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { ...spring, delay: delay + introDelay } };

  const body = (
    <>
      <div className="relative mx-auto flex w-[var(--container)] flex-col items-center text-center">
        {tag && (
          <motion.div {...appear(24, 0)} className="flex max-w-full items-center gap-[0.5rem] rounded-full bg-card px-[0.875rem] py-[0.375rem] text-card-foreground">
            <List aria-hidden="true" className="size-4 shrink-0 opacity-75" strokeWidth={1.5} />
            <p className="truncate text-[length:var(--text-label)] leading-[1.5]">{tag}</p>
          </motion.div>
        )}

        <MakroTitle
          tag="h1"
          text={title}
          immediate
          byLine
          delay={introDelay + 0.12}
          className="mt-[clamp(1.25rem,2.4vw,2rem)] max-w-[12em] text-[length:var(--text-display)] leading-[1.25] tracking-[var(--heading-tracking)]"
        />

        {description && (
          <motion.p {...appear(48, 0.45)} className="mt-[clamp(1rem,2vw,1.5rem)] max-w-[30rem] text-balance text-[length:var(--text-body-lg)] leading-[1.5] text-muted-foreground">
            {description}
          </motion.p>
        )}

        {(primaryButton || secondaryButton) && (
          <motion.div {...appear(48, 0.6)} className="mt-[clamp(1.75rem,3.4vw,3rem)] flex flex-wrap items-center justify-center gap-x-[1rem] gap-y-[1.25rem]">
            {primaryButton && (
              <a href={primaryButton.href} className="btn-primary btn-lg">
                {primaryButton.text}
              </a>
            )}
            {secondaryButton && (
              <a href={secondaryButton.href} className="btn-secondary btn-lg bg-card">
                {secondaryButton.text}
              </a>
            )}
          </motion.div>
        )}
      </div>

      <div ref={boardRef} className="relative mx-auto mt-[clamp(3rem,6vw,5.5rem)] w-[var(--container)]">
        <motion.div
          data-hero-board
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.01, delay: introDelay + BOARD_AT }}
          className="rounded-[var(--radius-card)] bg-card p-[clamp(0.375rem,1vw,0.75rem)]"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, clipPath: "inset(6% 6% 6% 6% round 16px)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 16px)" }}
            transition={{ ...calm, delay: introDelay + BOARD_AT }}
            className="aspect-[4/3] overflow-hidden rounded-[var(--radius-image)] sm:aspect-[16/10] lg:aspect-[16/9]"
          >
            {videoSrc ? (
              <motion.div style={{ y: imageY, scale: 1.12 }} className="relative size-full">
                <ScrollScrubVideo src={videoSrc} fallbackSrc={imageSrc} track={sectionRef} />
              </motion.div>
            ) : (
              <MotionMedia
                src={imageSrc}
                alt={imageAlt}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                style={{ y: imageY, scale: 1.12 }}
                className="size-full object-cover"
              />
            )}
          </motion.div>
        </motion.div>
        {kpis.slice(0, 3).map((kpi, i) => (
          <KpiCard key={`${i}-${kpi.label}`} kpi={kpi} index={i} progress={progress} delay={introDelay + BOARD_AT + 0.4 + i * 0.12} />
        ))}
      </div>
    </>
  );

  if (pinVideo) {
    return (
      <section ref={sectionRef} data-scene aria-label={ariaLabel ?? "Hero"} className={cn("relative isolate h-[300svh] bg-background text-foreground", className)}>
        <div className="sticky top-0 h-svh overflow-hidden">
          <motion.div ref={contentRef} style={{ y: contentY }} className="relative pb-[var(--section-space)] pt-[clamp(6.5rem,9vw,8.5rem)]">
            {body}
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      data-scene
      aria-label={ariaLabel ?? "Hero"}
      className={cn("relative isolate overflow-hidden bg-background pb-[var(--section-space)] pt-[clamp(6.5rem,9vw,8.5rem)] text-foreground", className)}
    >
      {body}
    </section>
  );
};

const BoardModel = ({
  tag,
  title,
  description,
  primaryButton,
  secondaryButton,
  model,
  modelAriaLabel = "3D house model",
  kpis = [],
  introDelay = 0,
  ariaLabel,
  className,
}: HeroBoardFrameMediaProps) => {
  const reduce = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const flatProgress = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 100, damping: 28, mass: 0.6 });
  const spin = useTransform(smoothScroll, [0, 1], reduce ? [-0.35, -0.35] : [-0.4, Math.PI * 0.85]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "120px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const appear = (y: number, delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { ...spring, delay: delay + introDelay } };

  const kpiGradients = [
    "from-[#ff2e93]/35 via-[#b54bff]/25 to-[#221061]/90 ring-[#ff4fa3]/50",
    "from-[#00e5ff]/35 via-[#00f5a0]/25 to-[#221061]/90 ring-[#00f5a0]/50",
    "from-[#ffe600]/35 via-[#ff7b00]/25 to-[#221061]/90 ring-[#ffe600]/50",
  ];

  return (
    <section
      ref={sectionRef}
      data-scene
      aria-label={ariaLabel ?? "Hero"}
      className={cn("relative isolate overflow-x-clip bg-transparent pb-[var(--section-space)] pt-[clamp(6rem,9vw,8rem)] text-foreground", className)}
    >
      <div className="relative mx-auto flex w-[var(--container)] flex-col items-center text-center">
        {tag && (
          <motion.div
            {...appear(24, 0)}
            className="flex max-w-full items-center gap-[0.5rem] rounded-full bg-gradient-to-r from-[#ff2e93] via-[#ff7b00] to-[#ffe600] p-[1.5px] shadow-[0_0_24px_rgba(255,46,147,0.45)]"
          >
            <div className="flex max-w-full items-center gap-[0.5rem] rounded-full bg-card/95 px-[0.95rem] py-[0.375rem] text-foreground">
              <List aria-hidden="true" className="size-4 shrink-0 text-accent" strokeWidth={1.75} />
              <p className="truncate text-[length:var(--text-label)] font-medium leading-[1.5]">{tag}</p>
            </div>
          </motion.div>
        )}

        <MakroTitle
          tag="h1"
          text={title}
          immediate
          byLine
          delay={introDelay + 0.1}
          className="mt-[clamp(1.25rem,2.4vw,1.85rem)] max-w-[12em] text-[length:var(--text-display)] font-medium leading-[1.12] tracking-[var(--heading-tracking)] text-white"
        />

        {description && (
          <motion.p
            {...appear(36, 0.35)}
            className="mt-[clamp(0.875rem,1.8vw,1.35rem)] max-w-[34rem] text-balance text-[length:var(--text-body-lg)] leading-[1.55] text-muted-foreground"
          >
            {description}
          </motion.p>
        )}

        {(primaryButton || secondaryButton) && (
          <motion.div
            {...appear(36, 0.5)}
            className="mt-[clamp(1.5rem,3vw,2.25rem)] flex flex-wrap items-center justify-center gap-x-[1rem] gap-y-[1rem]"
          >
            {primaryButton && (
              <a href={primaryButton.href} className="btn-primary btn-lg">
                {primaryButton.text}
              </a>
            )}
            {secondaryButton && (
              <a href={secondaryButton.href} className="btn-secondary btn-lg">
                {secondaryButton.text}
              </a>
            )}
          </motion.div>
        )}
      </div>

      <div className="relative mx-auto mt-[clamp(2rem,4.5vw,3.5rem)] w-[var(--container)]">
        <div
          ref={stageRef}
          data-hero-board
          role="img"
          aria-label={modelAriaLabel}
          className="relative h-[45svh] min-h-[280px] w-full overflow-hidden rounded-[var(--radius-card)] bg-[radial-gradient(ellipse_at_20%_15%,#ff4fa3_0%,transparent_52%),radial-gradient(ellipse_at_82%_18%,#00e5ff_0%,transparent_50%),radial-gradient(ellipse_at_50%_95%,#ffe600_0%,transparent_52%),linear-gradient(160deg,#2d1285_0%,#0f5c8a_52%,#190b4a_100%)] p-[clamp(0.5rem,1vw,0.85rem)] shadow-[0_2rem_4.5rem_-1.5rem_rgba(0,229,255,0.45)] ring-2 ring-white/25 sm:h-[clamp(24rem,56svh,38rem)]"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(255,255,255,0.22)_0%,transparent_64%)]" />
          <FloatingModelScene
            model={model}
            progress={flatProgress}
            spin={spin}
            started={true}
            active={inView}
            reduce={reduce}
            shadow={true}
            reflect={true}
            env="studio"
          />
        </div>

        {kpis.length > 0 && (
          <div className="mt-[clamp(1rem,2vw,1.5rem)] grid grid-cols-1 gap-[var(--gap)] sm:grid-cols-3">
            {kpis.slice(0, 3).map((kpi, i) => (
              <motion.div
                key={`${i}-${kpi.label}`}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring, delay: introDelay + 0.35 + i * 0.1 }}
                className={cn(
                  "flex flex-col justify-between gap-2 rounded-[var(--radius-image)] bg-gradient-to-br p-[clamp(1rem,1.6vw,1.35rem)] text-white shadow-[0_1rem_2.5rem_-1.25rem_rgba(18,8,46,0.75)] ring-1 backdrop-blur-xl",
                  kpiGradients[i % kpiGradients.length],
                )}
              >
                <p className="text-[length:var(--text-small)] leading-[1.3] text-white/85 [overflow-wrap:anywhere]">{kpi.label}</p>
                <div className="flex flex-wrap items-center gap-x-[0.5rem] gap-y-[0.25rem]">
                  <p className="whitespace-nowrap font-[family-name:var(--font-heading)] text-[length:clamp(1.5rem,2.8vw,2.25rem)] font-semibold leading-[1.08] tracking-[var(--heading-tracking)] text-white">
                    {kpi.value}
                  </p>
                  {kpi.delta && (
                    <p className="shrink-0 rounded-full bg-accent px-[0.5rem] py-[0.0625rem] text-[length:0.75rem] font-medium leading-[1.5] text-accent-foreground">
                      {kpi.delta}
                    </p>
                  )}
                </div>
                {kpi.trend && kpi.trend.length > 1 && <Spark points={kpi.trend} />}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const HeroBoardFrameMedia = (props: HeroBoardFrameMediaProps) =>
  props.model ? <BoardModel {...props} /> : props.videoSrc ? <BoardVideo {...props} /> : <BoardStill {...props} />;

export default HeroBoardFrameMedia;
