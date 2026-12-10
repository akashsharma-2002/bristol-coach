import React, { useRef, useState } from 'react';
import { ExternalLink, Pause, Play, Sparkles } from 'lucide-react';
import { MotionType } from '../types';

interface ExerciseMotionDemoProps {
  motionType: MotionType;
  exerciseName: string;
  muscleGroup: string;
  tempoLabel: string;
  compact?: boolean;
}

const GIF_CDN = 'https://cdn.jsdelivr.net/gh/omercotkd/exercises-gifs@main/assets';

interface VerifiedDemoAsset {
  veoMp4?: string;
  gifId: string;
  youtubeId: string;
  label: string;
}

const VERIFIED_DEMOS: Record<MotionType, VerifiedDemoAsset> = {
  incline_walk: {
    gifId: '3666',
    youtubeId: 'HwXYMPGjlUg',
    label: 'Incline Treadmill Walk',
  },
  chest_press: {
    veoMp4: './videos/chest_press.mp4',
    gifId: '0577',
    youtubeId: 'Qu7-ceCvq7w',
    label: 'Seated Chest Press Machine',
  },
  pec_fly: {
    veoMp4: './videos/pec_fly.mp4',
    gifId: '0596',
    youtubeId: 'a9vQ_hwIksU',
    label: 'Seated Pec Deck Fly',
  },
  shoulder_press: {
    veoMp4: './videos/shoulder_press.mp4',
    gifId: '0603',
    youtubeId: 'Gkk-6q7Rq-s',
    label: 'Seated Shoulder Press Machine',
  },
  tricep_pushdown: {
    veoMp4: './videos/tricep_pushdown.mp4',
    gifId: '0200',
    youtubeId: '1FoWlRS2Edc',
    label: 'Cable Rope Tricep Pushdown',
  },
  lateral_raise: {
    veoMp4: './videos/lateral_raise.mp4',
    gifId: '0334',
    youtubeId: 'Kl3LEzQ5Zqs',
    label: 'Dumbbell Lateral Raise',
  },
  leg_press: {
    veoMp4: './videos/leg_press.mp4',
    gifId: '1463',
    youtubeId: 'EotSw18oR9w',
    label: '45° Leg Press Machine',
  },
  leg_curl: {
    veoMp4: './videos/leg_curl.mp4',
    gifId: '0599',
    youtubeId: 'xdbEG3xGLI8',
    label: 'Seated Leg Curl Machine',
  },
  hip_abductor: {
    veoMp4: './videos/hip_abductor.mp4',
    gifId: '0597',
    youtubeId: 'tu4o4quPv2k',
    label: 'Seated Hip Abductor Machine',
  },
  goblet_squat: {
    gifId: '1760',
    youtubeId: 'lRYBbchqxtI',
    label: 'Dumbbell Goblet Squat',
  },
  glute_bridge: {
    gifId: '3013',
    youtubeId: 'R6n608M3czU',
    label: 'Floor Glute Bridge',
  },
  lat_pulldown: {
    gifId: '0150',
    youtubeId: 'bNmvKpJSWKM',
    label: 'Cable Lat Pulldown',
  },
  seated_row: {
    gifId: '0861',
    youtubeId: 'qD1WZ5pSuvk',
    label: 'Seated Cable Row',
  },
  plank_core: {
    gifId: '0464',
    youtubeId: 'UQ78pw0WNZI',
    label: 'Forearm Plank Core',
  },
};

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = ({
  motionType,
  exerciseName,
  muscleGroup,
  tempoLabel,
  compact = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const demo = VERIFIED_DEMOS[motionType] || VERIFIED_DEMOS.chest_press;
  const hasVeoVideo = Boolean(demo.veoMp4) && !videoFailed;
  const gifUrl = `${GIF_CDN}/${demo.gifId}.gif`;
  const youtubeUrl = `https://www.youtube.com/watch?v=${demo.youtubeId}`;

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPaused(false);
    } else {
      vid.pause();
      setPaused(true);
    }
  };

  return (
    <div className={`motion-stage ${compact ? 'is-compact' : ''}`}>
      <div className="motion-stage-top">
        <span className="motion-badge">
          <span className="motion-live-dot" />
          {hasVeoVideo ? 'VEO HD LOOP' : 'LIVE FORM GIF'}
        </span>
        <span className="motion-muscle">{muscleGroup}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="motion-video-link"
            onClick={(e) => e.stopPropagation()}
            title="Optional full YouTube audio walkthrough"
          >
            <span>YT Tip</span>
            <ExternalLink size={10} />
          </a>
          {hasVeoVideo && (
            <button
              type="button"
              className="motion-play-btn"
              onClick={togglePlay}
              aria-label={paused ? 'Play video' : 'Pause video'}
            >
              {paused ? <Play size={11} /> : <Pause size={11} />}
            </button>
          )}
        </div>
      </div>

      {hasVeoVideo ? (
        <div className="veo-video-viewport" onClick={togglePlay}>
          <video
            ref={videoRef}
            src={demo.veoMp4}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="veo-video-el"
          />
        </div>
      ) : (
        <div className="gif-studio-viewport">
          <img
            src={gifUrl}
            alt={`${exerciseName} animated form demonstration`}
            loading="lazy"
            className="gif-demo-img"
          />
        </div>
      )}

      <div className="motion-stage-bottom">
        <span className="motion-tempo" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Sparkles size={11} color="var(--accent)" />
          {tempoLabel}
        </span>
      </div>
    </div>
  );
};
