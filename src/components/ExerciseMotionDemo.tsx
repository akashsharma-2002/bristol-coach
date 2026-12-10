import React, { useState } from 'react';
import { ExternalLink, Pause, Play, RefreshCw } from 'lucide-react';
import { MotionType } from '../types';

interface ExerciseMotionDemoProps {
  motionType: MotionType;
  exerciseName: string;
  muscleGroup?: string;
  tempoLabel?: string;
  compact?: boolean;
}

const GIF_CDN = 'https://cdn.jsdelivr.net/gh/omercotkd/exercises-gifs@main/assets';

const VERIFIED_GIF_DEMOS: Record<MotionType, { gifId: string; youtubeId: string; label: string }> = {
  incline_walk: { gifId: '3666', youtubeId: 'HwXYMPGjlUg', label: 'Treadmill Warm-Up Walk' },
  elliptical_walk: { gifId: '2141', youtubeId: 'E1552S4w2p4', label: 'Elliptical Cardio Warm-Up' },
  ankle_circles: { gifId: '1368', youtubeId: 'V9r2bS4xI5A', label: 'Ankle Circles Mobility' },
  knee_circles: { gifId: '0257', youtubeId: 'Q5g5mG3xX7o', label: 'Knee Circles Warm-Up' },
  wrist_circles: { gifId: '1428', youtubeId: 'mSZWSQSSEjE', label: 'Wrist Circles Mobility' },
  neck_stretch: { gifId: '1403', youtubeId: 'wQylqaCl8Zo', label: 'Neck Side Stretch' },
  dynamic_chest_stretch: { gifId: '1167', youtubeId: '3B-3Khbht5s', label: 'Dynamic Chest & Arm Openers' },
  spine_stretch: { gifId: '1363', youtubeId: 'g_tea8ZNk5A', label: 'Spine Mobility Stretch' },
  hip_flexor_stretch: { gifId: '1564', youtubeId: 'UGEpQ1BRx-4', label: 'Hip Flexor & Quad Stretch' },
  wall_calf_stretch: { gifId: '1377', youtubeId: 'f1HzSAuB-Vw', label: 'Wall Calf Stretch' },
  chest_shoulder_stretch: { gifId: '1271', youtubeId: 'M850P6c2h9U', label: 'Chest & Shoulder Stretch' },
  hamstring_stretch: { gifId: '1511', youtubeId: 'FDwpEdxZ4H4', label: 'Hamstring Cooldown Stretch' },
  glute_stretch: { gifId: '1424', youtubeId: 'eKp2f5-j9_E', label: 'Seated Glute Stretch' },
  lower_back_stretch: { gifId: '0690', youtubeId: '2eA2sUHeApk', label: 'Seated Lower Back Stretch' },
  upper_back_stretch: { gifId: '1365', youtubeId: 'wQylqaCl8Zo', label: 'Upper Back Stretch' },
  dynamic_stretch: { gifId: '1167', youtubeId: '3B-3Khbht5s', label: 'Dynamic Mobility Stretch' },
  static_stretch: { gifId: '1511', youtubeId: 'g_tea8ZNk5A', label: 'Deep Static Stretch' },
  bodyweight_squat: { gifId: '1760', youtubeId: 'aclHkVaku9U', label: 'Bench-Tap Squat demo' },
  incline_pushup: { gifId: '0493', youtubeId: 'Me9bHNFQgOA', label: 'Incline Push-Up demo' },
  dead_bug: { gifId: '0276', youtubeId: '4XLEnwUr1d8', label: 'Controlled Dead Bug demo' },
  chest_press: { gifId: '0577', youtubeId: 'Qu7-ceCvq7w', label: 'Chest Press demo' },
  pec_fly: { gifId: '0596', youtubeId: 'a9vQ_hwIksU', label: 'Pec Deck Fly demo' },
  shoulder_press: { gifId: '0603', youtubeId: 'Gkk-6q7Rq-s', label: 'Shoulder Press demo' },
  tricep_pushdown: { gifId: '0200', youtubeId: '1FoWlRS2Edc', label: 'Tricep Pushdown demo' },
  lateral_raise: { gifId: '0334', youtubeId: 'Kl3LEzQ5Zqs', label: 'Lateral Raise demo' },
  leg_press: { gifId: '1463', youtubeId: 'EotSw18oR9w', label: 'Leg Press demo' },
  leg_curl: { gifId: '0599', youtubeId: 'xdbEG3xGLI8', label: 'Seated Leg Curl demo' },
  hip_abductor: { gifId: '0597', youtubeId: 'tu4o4quPv2k', label: 'Hip Abductor demo' },
  goblet_squat: { gifId: '1760', youtubeId: 'lRYBbchqxtI', label: 'Goblet Squat demo' },
  glute_bridge: { gifId: '3013', youtubeId: 'R6n608M3czU', label: 'Glute Bridge demo' },
  lat_pulldown: { gifId: '0150', youtubeId: 'bNmvKpJSWKM', label: 'Lat Pulldown demo' },
  seated_row: { gifId: '0861', youtubeId: 'qD1WZ5pSuvk', label: 'Seated Row demo' },
  plank_core: { gifId: '0464', youtubeId: 'UQ78pw0WNZI', label: 'Forearm Plank demo' },
};

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = ({
  motionType,
  exerciseName,
}) => {
  const [paused, setPaused] = useState(false);
  const demo = VERIFIED_GIF_DEMOS[motionType] || VERIFIED_GIF_DEMOS.chest_press;
  const gifUrl = `${GIF_CDN}/${demo.gifId}.gif`;
  const youtubeUrl = `https://www.youtube.com/watch?v=${demo.youtubeId}`;

  return (
    <div className={`rf-demo-card ${paused ? 'is-paused' : ''}`}>
      <div className="rf-demo-viewport">
        <img
          src={gifUrl}
          alt={`${exerciseName} muscle-highlighted movement animation`}
          className="rf-demo-img"
          style={{ opacity: paused ? 0.55 : 1 }}
        />

        <span className="rf-demo-top-pill">{demo.label}</span>

        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rf-demo-yt-pill"
          title="Optional YouTube trainer walkthrough"
        >
          <span>YT</span>
          <ExternalLink size={10} />
        </a>

        <div className="rf-demo-controls">
          <button
            type="button"
            className="rf-demo-pause-btn"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume demo' : 'Pause demo'}
          >
            {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
          </button>

          <div className="rf-demo-scrub">
            <div className="rf-demo-scrub-fill" />
          </div>

          <span className="rf-demo-time">
            <RefreshCw size={11} /> 0:06
          </span>
        </div>
      </div>
    </div>
  );
};
