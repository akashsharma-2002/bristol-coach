import React, { useState } from 'react';
import { ExternalLink, Play, Video, X } from 'lucide-react';
import { MotionType } from '../types';

interface ExerciseMotionDemoProps {
  motionType: MotionType;
  exerciseName: string;
  muscleGroup: string;
  tempoLabel: string;
  compact?: boolean;
}

interface VerifiedDemoVideo {
  youtubeId: string;
  title: string;
  coach: string;
  isVerticalShort?: boolean;
}

const VERIFIED_FORM_VIDEOS: Record<MotionType, VerifiedDemoVideo> = {
  incline_walk: {
    youtubeId: 'HwXYMPGjlUg',
    title: 'Incline Treadmill Proper Posture',
    coach: 'Shubham Gupta',
    isVerticalShort: true,
  },
  chest_press: {
    youtubeId: 'Qu7-ceCvq7w',
    title: 'The Perfect Machine Chest Press',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  pec_fly: {
    youtubeId: 'a9vQ_hwIksU',
    title: 'The Perfect Pec Deck Fly',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  shoulder_press: {
    youtubeId: 'Gkk-6q7Rq-s',
    title: 'Machine Shoulder Press Form',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  tricep_pushdown: {
    youtubeId: '1FoWlRS2Edc',
    title: 'Cable Tricep Rope Pushdown Form',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  lateral_raise: {
    youtubeId: 'Kl3LEzQ5Zqs',
    title: 'Perfect Dumbbell Lateral Raise',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  leg_press: {
    youtubeId: 'EotSw18oR9w',
    title: 'The Perfect Leg Press Form',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  leg_curl: {
    youtubeId: 'xdbEG3xGLI8',
    title: 'Perfect Seated Leg Curl Setup',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  hip_abductor: {
    youtubeId: 'tu4o4quPv2k',
    title: 'Hip Abduction Machine Form',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  goblet_squat: {
    youtubeId: 'lRYBbchqxtI',
    title: 'How to Do a Goblet Squat',
    coach: 'SquatCouple',
    isVerticalShort: true,
  },
  glute_bridge: {
    youtubeId: 'R6n608M3czU',
    title: 'The Right Way to Do a Glute Bridge',
    coach: 'Form Guide',
    isVerticalShort: false,
  },
  lat_pulldown: {
    youtubeId: 'bNmvKpJSWKM',
    title: 'The Perfect Lat Pulldown',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  seated_row: {
    youtubeId: 'qD1WZ5pSuvk',
    title: 'Seated Cable Row Form Tips',
    coach: 'DeltaBolic (Andrew Kwong)',
    isVerticalShort: true,
  },
  plank_core: {
    youtubeId: 'UQ78pw0WNZI',
    title: 'Proper Forearm Plank Posture',
    coach: 'Active Annie',
    isVerticalShort: true,
  },
};

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = ({
  motionType,
  exerciseName,
  muscleGroup,
  tempoLabel,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const video = VERIFIED_FORM_VIDEOS[motionType] || VERIFIED_FORM_VIDEOS.chest_press;

  const posterUrl = `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`;
  const embedUrl = `https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&playsinline=1&loop=1&playlist=${video.youtubeId}&rel=0&modestbranding=1`;
  const watchUrl = `https://www.youtube.com/watch?v=${video.youtubeId}`;

  return (
    <div className={`motion-stage ${compact && !isPlaying ? 'is-compact' : ''}`}>
      <div className="motion-stage-top">
        <span className="motion-badge">
          <Video size={11} />
          REAL MACHINE VIDEO
        </span>
        <span className="motion-muscle">{muscleGroup}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="motion-video-link"
            onClick={(e) => e.stopPropagation()}
            title="Open full video on YouTube"
          >
            <span>YouTube</span>
            <ExternalLink size={10} />
          </a>
          {isPlaying && (
            <button
              type="button"
              className="motion-play-btn"
              onClick={(e) => {
                e.stopPropagation();
                setIsPlaying(false);
              }}
              aria-label="Close video player"
              title="Close video"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {isPlaying ? (
        <div
          className={`real-video-frame-wrap ${video.isVerticalShort ? 'is-vertical' : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <iframe
            src={embedUrl}
            title={`${exerciseName} real posture demonstration`}
            className="real-video-iframe"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <button
          type="button"
          className="real-photo-viewport video-poster-btn"
          onClick={(e) => {
            e.stopPropagation();
            setIsPlaying(true);
          }}
          aria-label={`Play real trainer form video for ${exerciseName}`}
        >
          <img
            src={posterUrl}
            alt={`${exerciseName} real machine demonstration preview`}
            loading="lazy"
            className="real-demo-img is-active"
          />
          <div className="real-photo-scrim" />

          <div className="video-play-center">
            <span className="video-play-circle">
              <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />
            </span>
            <span className="video-play-caption">Tap to Watch Proper Posture</span>
          </div>

          <div className="real-phase-pill">
            <span className="phase-step">HD LOOP</span>
            <span>{video.coach}</span>
          </div>
        </button>
      )}

      <div className="motion-stage-bottom">
        <span className="motion-tempo">
          {tempoLabel} · {video.title}
        </span>
      </div>
    </div>
  );
};
