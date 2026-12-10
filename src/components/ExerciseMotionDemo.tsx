import React, { useEffect, useState } from 'react';
import { ExternalLink, Pause, Play } from 'lucide-react';
import { MotionType } from '../types';

interface ExerciseMotionDemoProps {
  motionType: MotionType;
  exerciseName: string;
  muscleGroup: string;
  tempoLabel: string;
  compact?: boolean;
}

const RAW_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

const REAL_EXERCISE_MEDIA: Record<
  MotionType,
  { frames: [string, string]; startLabel: string; peakLabel: string; videoQuery: string }
> = {
  incline_walk: {
    frames: [`${RAW_BASE}/Walking_Treadmill/0.jpg`, `${RAW_BASE}/Walking_Treadmill/1.jpg`],
    startLabel: 'STRIDE',
    peakLabel: 'UPRIGHT POSTURE',
    videoQuery: 'incline treadmill walking form gym beginner shorts',
  },
  chest_press: {
    frames: [`${RAW_BASE}/Machine_Bench_Press/0.jpg`, `${RAW_BASE}/Machine_Bench_Press/1.jpg`],
    startLabel: 'START · MID-CHEST',
    peakLabel: 'PRESS & SQUEEZE',
    videoQuery: 'seated chest press machine proper form beginner shorts',
  },
  pec_fly: {
    frames: [`${RAW_BASE}/Butterfly/0.jpg`, `${RAW_BASE}/Butterfly/1.jpg`],
    startLabel: 'CONTROLLED STRETCH',
    peakLabel: 'SQUEEZE CHEST (1s)',
    videoQuery: 'pec deck butterfly machine proper form beginner shorts',
  },
  shoulder_press: {
    frames: [
      `${RAW_BASE}/Machine_Shoulder_Military_Press/0.jpg`,
      `${RAW_BASE}/Machine_Shoulder_Military_Press/1.jpg`,
    ],
    startLabel: 'START · EAR LEVEL',
    peakLabel: 'PRESS OVERHEAD',
    videoQuery: 'seated shoulder press machine proper form beginner shorts',
  },
  tricep_pushdown: {
    frames: [
      `${RAW_BASE}/Triceps_Pushdown_-_Rope_Attachment/0.jpg`,
      `${RAW_BASE}/Triceps_Pushdown_-_Rope_Attachment/1.jpg`,
    ],
    startLabel: 'ELBOWS PINNED',
    peakLabel: 'PUSH & SPREAD ROPE',
    videoQuery: 'cable tricep rope pushdown proper form beginner shorts',
  },
  lateral_raise: {
    frames: [`${RAW_BASE}/Side_Lateral_Raise/0.jpg`, `${RAW_BASE}/Side_Lateral_Raise/1.jpg`],
    startLabel: 'START · SOFT ELBOW',
    peakLabel: 'SHOULDER HEIGHT',
    videoQuery: 'dumbbell lateral raise proper form beginner shorts',
  },
  leg_press: {
    frames: [`${RAW_BASE}/Leg_Press/0.jpg`, `${RAW_BASE}/Leg_Press/1.jpg`],
    startLabel: 'LOWER TO 90°',
    peakLabel: 'DRIVE HEELS · SOFT KNEE',
    videoQuery: 'leg press machine proper form glutes beginner shorts',
  },
  leg_curl: {
    frames: [`${RAW_BASE}/Seated_Leg_Curl/0.jpg`, `${RAW_BASE}/Seated_Leg_Curl/1.jpg`],
    startLabel: 'LEGS EXTENDED',
    peakLabel: 'CURL & SQUEEZE (1s)',
    videoQuery: 'seated leg curl machine proper form beginner shorts',
  },
  hip_abductor: {
    frames: [`${RAW_BASE}/Thigh_Abductor/0.jpg`, `${RAW_BASE}/Thigh_Abductor/1.jpg`],
    startLabel: 'START POSITION',
    peakLabel: 'PRESS OUT · HOLD 1s',
    videoQuery: 'seated hip abductor machine glutes proper form shorts',
  },
  goblet_squat: {
    frames: [`${RAW_BASE}/Goblet_Squat/0.jpg`, `${RAW_BASE}/Goblet_Squat/1.jpg`],
    startLabel: 'STAND TALL',
    peakLabel: 'SIT BACK · CHEST UP',
    videoQuery: 'dumbbell goblet squat proper form beginner shorts',
  },
  glute_bridge: {
    frames: [`${RAW_BASE}/Butt_Lift_Bridge/0.jpg`, `${RAW_BASE}/Butt_Lift_Bridge/1.jpg`],
    startLabel: 'START ON MAT',
    peakLabel: 'LIFT & SQUEEZE (2s)',
    videoQuery: 'glute bridge proper form beginner shorts',
  },
  lat_pulldown: {
    frames: [
      `${RAW_BASE}/Wide-Grip_Lat_Pulldown/0.jpg`,
      `${RAW_BASE}/Wide-Grip_Lat_Pulldown/1.jpg`,
    ],
    startLabel: 'FULL STRETCH',
    peakLabel: 'PULL TO UPPER CHEST',
    videoQuery: 'lat pulldown machine proper form beginner shorts',
  },
  seated_row: {
    frames: [`${RAW_BASE}/Seated_Cable_Rows/0.jpg`, `${RAW_BASE}/Seated_Cable_Rows/1.jpg`],
    startLabel: 'REACH FORWARD TALL',
    peakLabel: 'PULL TO BELLY BUTTON',
    videoQuery: 'seated cable row proper form beginner shorts',
  },
  plank_core: {
    frames: [`${RAW_BASE}/Plank/0.jpg`, `${RAW_BASE}/Plank/1.jpg`],
    startLabel: 'BRACE CORE',
    peakLabel: 'STRAIGHT LINE HOLD',
    videoQuery: 'forearm plank proper form beginner shorts',
  },
};

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = ({
  motionType,
  exerciseName,
  muscleGroup,
  tempoLabel,
  compact = false,
}) => {
  const [paused, setPaused] = useState(false);
  const [frameIndex, setFrameIndex] = useState<0 | 1>(0);
  const media = REAL_EXERCISE_MEDIA[motionType] || REAL_EXERCISE_MEDIA.chest_press;

  // Smooth real-person movement loop: alternates Start <-> Peak contraction every 1.8s (4 reps / ~7.2s cycle)
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setFrameIndex((prev) => (prev === 0 ? 1 : 0));
    }, 1700);
    return () => window.clearInterval(id);
  }, [paused]);

  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    media.videoQuery || `${exerciseName} proper form shorts`
  )}`;

  return (
    <div className={`motion-stage ${paused ? 'is-paused' : ''} ${compact ? 'is-compact' : ''}`}>
      <div className="motion-stage-top">
        <span className="motion-badge">
          <span className="motion-live-dot" />
          REAL FORM DEMO
        </span>
        <span className="motion-muscle">{muscleGroup}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="motion-video-link"
            onClick={(e) => e.stopPropagation()}
            title="Watch real trainer video on YouTube"
          >
            <span>Video</span>
            <ExternalLink size={10} />
          </a>
          <button
            type="button"
            className="motion-play-btn"
            onClick={(e) => {
              e.stopPropagation();
              setPaused((p) => !p);
            }}
            aria-label={paused ? 'Play form demo' : 'Pause form demo'}
          >
            {paused ? <Play size={11} /> : <Pause size={11} />}
          </button>
        </div>
      </div>

      <div
        className="real-photo-viewport"
        onClick={(e) => {
          e.stopPropagation();
          setFrameIndex((prev) => (prev === 0 ? 1 : 0));
        }}
      >
        <img
          src={media.frames[0]}
          alt={`${exerciseName} start position`}
          loading="lazy"
          className={`real-demo-img ${frameIndex === 0 ? 'is-active' : ''}`}
        />
        <img
          src={media.frames[1]}
          alt={`${exerciseName} peak position`}
          loading="lazy"
          className={`real-demo-img ${frameIndex === 1 ? 'is-active' : ''}`}
        />
        <div className="real-photo-scrim" />
        <div className="real-phase-pill">
          <span className="phase-step">{frameIndex === 0 ? '1/2' : '2/2'}</span>
          <span>{frameIndex === 0 ? media.startLabel : media.peakLabel}</span>
        </div>
      </div>

      <div className="motion-stage-bottom">
        <span className="motion-tempo">{tempoLabel}</span>
        <div className="motion-loop-track">
          <div className="motion-loop-fill" />
        </div>
      </div>
    </div>
  );
};
