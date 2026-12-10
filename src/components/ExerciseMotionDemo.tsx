import React from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { MotionType } from '../types';

interface ExerciseMotionDemoProps {
  motionType: MotionType;
  exerciseName: string;
  muscleGroup: string;
  tempoLabel: string;
  compact?: boolean;
}

const GIF_CDN = 'https://cdn.jsdelivr.net/gh/omercotkd/exercises-gifs@main/assets';

interface VerifiedGifDemo {
  gifId: string;
  youtubeId: string;
  label: string;
}

const VERIFIED_GIF_DEMOS: Record<MotionType, VerifiedGifDemo> = {
  incline_walk: {
    gifId: '3666',
    youtubeId: 'HwXYMPGjlUg',
    label: 'Incline Treadmill Walk',
  },
  chest_press: {
    gifId: '0577',
    youtubeId: 'Qu7-ceCvq7w',
    label: 'Seated Chest Press Machine',
  },
  pec_fly: {
    gifId: '0596',
    youtubeId: 'a9vQ_hwIksU',
    label: 'Seated Pec Deck Fly',
  },
  shoulder_press: {
    gifId: '0603',
    youtubeId: 'Gkk-6q7Rq-s',
    label: 'Seated Shoulder Press Machine',
  },
  tricep_pushdown: {
    gifId: '0200',
    youtubeId: '1FoWlRS2Edc',
    label: 'Cable Rope Tricep Pushdown',
  },
  lateral_raise: {
    gifId: '0334',
    youtubeId: 'Kl3LEzQ5Zqs',
    label: 'Dumbbell Lateral Raise',
  },
  leg_press: {
    gifId: '1463',
    youtubeId: 'EotSw18oR9w',
    label: '45° Leg Press Machine',
  },
  leg_curl: {
    gifId: '0599',
    youtubeId: 'xdbEG3xGLI8',
    label: 'Seated Leg Curl Machine',
  },
  hip_abductor: {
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
  const demo = VERIFIED_GIF_DEMOS[motionType] || VERIFIED_GIF_DEMOS.chest_press;
  const gifUrl = `${GIF_CDN}/${demo.gifId}.gif`;
  const youtubeUrl = `https://www.youtube.com/watch?v=${demo.youtubeId}`;

  return (
    <div className={`motion-stage ${compact ? 'is-compact' : ''}`}>
      <div className="motion-stage-top">
        <span className="motion-badge">
          <span className="motion-live-dot" />
          LIVE FORM GIF
        </span>
        <span className="motion-muscle">{muscleGroup}</span>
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
      </div>

      <div className="gif-studio-viewport">
        <img
          src={gifUrl}
          alt={`${exerciseName} animated form demonstration`}
          loading="lazy"
          className="gif-demo-img"
        />
      </div>

      <div className="motion-stage-bottom">
        <span className="motion-tempo" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Sparkles size={11} color="var(--accent)" />
          {tempoLabel}
        </span>
      </div>
    </div>
  );
};
