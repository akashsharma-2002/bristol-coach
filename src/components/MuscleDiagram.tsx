import React from 'react';
import { MotionType } from '../types';

interface MuscleDiagramProps {
  motionType: MotionType;
}

type MuscleZone =
  | 'chest'
  | 'shoulders'
  | 'triceps'
  | 'biceps'
  | 'back'
  | 'core'
  | 'quads'
  | 'glutes'
  | 'hamstrings';

const MOTION_MUSCLES: Record<MotionType, { zones: MuscleZone[]; tags: string[] }> = {
  incline_walk: { zones: ['quads', 'hamstrings', 'glutes'], tags: ['Cardio Warm-Up', 'Legs'] },
  elliptical_walk: { zones: ['quads', 'glutes', 'shoulders'], tags: ['Cardio Warm-Up', 'Full Body'] },
  ankle_circles: { zones: ['hamstrings', 'quads'], tags: ['Ankles', 'Calves', 'Joint Prep'] },
  knee_circles: { zones: ['quads', 'hamstrings'], tags: ['Knees', 'Joint Prep'] },
  wrist_circles: { zones: ['biceps', 'triceps'], tags: ['Wrists', 'Forearms'] },
  neck_stretch: { zones: ['shoulders', 'back'], tags: ['Neck', 'Upper Traps'] },
  dynamic_chest_stretch: { zones: ['chest', 'shoulders'], tags: ['Chest', 'Shoulders'] },
  spine_stretch: { zones: ['back', 'core'], tags: ['Spine', 'Torso Mobility'] },
  hip_flexor_stretch: { zones: ['quads', 'glutes'], tags: ['Hip Flexors', 'Quads'] },
  wall_calf_stretch: { zones: ['hamstrings'], tags: ['Calves', 'Ankles'] },
  chest_shoulder_stretch: { zones: ['chest', 'shoulders'], tags: ['Chest', 'Front Delts'] },
  hamstring_stretch: { zones: ['hamstrings'], tags: ['Hamstrings', 'Back Legs'] },
  glute_stretch: { zones: ['glutes'], tags: ['Glutes', 'Hips'] },
  lower_back_stretch: { zones: ['back', 'core'], tags: ['Lower Back', 'Spine'] },
  upper_back_stretch: { zones: ['back', 'shoulders'], tags: ['Upper Back', 'Posture'] },
  dynamic_stretch: { zones: ['chest', 'shoulders', 'back', 'glutes'], tags: ['Mobility', 'Shoulders', 'Hips'] },
  static_stretch: { zones: ['chest', 'hamstrings', 'glutes', 'back'], tags: ['Stretch', 'Recovery', 'Hips'] },
  bodyweight_squat: { zones: ['quads', 'glutes', 'core'], tags: ['Quads', 'Glutes', 'Knees'] },
  incline_pushup: { zones: ['chest', 'shoulders', 'triceps', 'core'], tags: ['Chest', 'Arms', 'Core'] },
  dead_bug: { zones: ['core'], tags: ['Deep Core', 'Lower Back'] },
  chest_press: { zones: ['chest', 'shoulders', 'triceps'], tags: ['Chest', 'Shoulders', 'Triceps'] },
  pec_fly: { zones: ['chest', 'shoulders'], tags: ['Inner Chest', 'Pecs'] },
  shoulder_press: { zones: ['shoulders', 'triceps', 'core'], tags: ['Shoulders', 'Triceps'] },
  tricep_pushdown: { zones: ['triceps'], tags: ['Triceps', 'Arms'] },
  lateral_raise: { zones: ['shoulders'], tags: ['Side Delts', 'Shoulders'] },
  leg_press: { zones: ['quads', 'glutes', 'hamstrings'], tags: ['Quads', 'Glutes', 'Bone Load'] },
  leg_curl: { zones: ['hamstrings', 'glutes'], tags: ['Hamstrings', 'Back Legs'] },
  hip_abductor: { zones: ['glutes'], tags: ['Outer Glutes', 'Hips'] },
  goblet_squat: { zones: ['quads', 'glutes', 'core'], tags: ['Quads', 'Glutes', 'Core'] },
  glute_bridge: { zones: ['glutes', 'hamstrings', 'core'], tags: ['Glutes', 'Hamstrings'] },
  lat_pulldown: { zones: ['back', 'biceps'], tags: ['Lats', 'Posture', 'Back'] },
  seated_row: { zones: ['back', 'biceps', 'shoulders'], tags: ['Mid Back', 'Posture'] },
  plank_core: { zones: ['core', 'shoulders'], tags: ['Core', 'Abs', 'Stability'] },
};

export const MuscleDiagram: React.FC<MuscleDiagramProps> = ({ motionType }) => {
  const info = MOTION_MUSCLES[motionType] || MOTION_MUSCLES.chest_press;
  const has = (z: MuscleZone) => info.zones.includes(z);

  const baseFill = '#D7DDD8';
  const activeFill = 'var(--muscle-glow)';

  return (
    <div className="rf-muscle-panel">
      <svg viewBox="0 0 148 136" width="136" height="124" aria-label="Muscles worked diagram">
        {/* FRONT VIEW */}
        <g transform="translate(8, 4)">
          <circle cx="28" cy="11" r="8" fill={baseFill} />
          <rect x="24" y="19" width="8" height="5" rx="2" fill={baseFill} />
          {/* Torso */}
          <path d="M15 24 L41 24 L37 64 L19 64 Z" fill={baseFill} />
          {/* Shoulders */}
          <ellipse cx="14" cy="29" rx="5.5" ry="6" fill={has('shoulders') ? activeFill : baseFill} />
          <ellipse cx="42" cy="29" rx="5.5" ry="6" fill={has('shoulders') ? activeFill : baseFill} />
          {/* Chest */}
          <rect x="17" y="27" width="10" height="11" rx="3" fill={has('chest') ? activeFill : '#C6CEC8'} />
          <rect x="29" y="27" width="10" height="11" rx="3" fill={has('chest') ? activeFill : '#C6CEC8'} />
          {/* Core / Abs */}
          <rect x="21" y="40" width="14" height="20" rx="4" fill={has('core') ? activeFill : '#C6CEC8'} />
          {/* Arms */}
          <rect x="8" y="34" width="6" height="28" rx="3" fill={has('biceps') ? activeFill : baseFill} />
          <rect x="42" y="34" width="6" height="28" rx="3" fill={has('biceps') ? activeFill : baseFill} />
          {/* Quads / Legs */}
          <rect x="17" y="65" width="9.5" height="31" rx="4.5" fill={has('quads') ? activeFill : baseFill} />
          <rect x="29.5" y="65" width="9.5" height="31" rx="4.5" fill={has('quads') ? activeFill : baseFill} />
          <rect x="18" y="97" width="7.5" height="26" rx="3.5" fill={baseFill} />
          <rect x="30.5" y="97" width="7.5" height="26" rx="3.5" fill={baseFill} />
        </g>

        {/* BACK VIEW */}
        <g transform="translate(80, 4)">
          <circle cx="28" cy="11" r="8" fill={baseFill} />
          <rect x="24" y="19" width="8" height="5" rx="2" fill={baseFill} />
          {/* Back Torso */}
          <path d="M15 24 L41 24 L37 64 L19 64 Z" fill={has('back') ? activeFill : baseFill} />
          {/* Rear Shoulders */}
          <ellipse cx="14" cy="29" rx="5.5" ry="6" fill={has('shoulders') ? activeFill : baseFill} />
          <ellipse cx="42" cy="29" rx="5.5" ry="6" fill={has('shoulders') ? activeFill : baseFill} />
          {/* Triceps */}
          <rect x="8" y="34" width="6" height="15" rx="3" fill={has('triceps') ? activeFill : baseFill} />
          <rect x="42" y="34" width="6" height="15" rx="3" fill={has('triceps') ? activeFill : baseFill} />
          <rect x="8" y="49" width="6" height="13" rx="3" fill={baseFill} />
          <rect x="42" y="49" width="6" height="13" rx="3" fill={baseFill} />
          {/* Glutes */}
          <ellipse cx="22.5" cy="68" rx="6.2" ry="7.5" fill={has('glutes') ? activeFill : '#C6CEC8'} />
          <ellipse cx="33.5" cy="68" rx="6.2" ry="7.5" fill={has('glutes') ? activeFill : '#C6CEC8'} />
          {/* Hamstrings */}
          <rect x="17" y="75" width="9.5" height="22" rx="4.5" fill={has('hamstrings') ? activeFill : baseFill} />
          <rect x="29.5" y="75" width="9.5" height="22" rx="4.5" fill={has('hamstrings') ? activeFill : baseFill} />
          {/* Calves */}
          <rect x="18" y="98" width="7.5" height="25" rx="3.5" fill={baseFill} />
          <rect x="30.5" y="98" width="7.5" height="25" rx="3.5" fill={baseFill} />
        </g>
      </svg>

      <div className="rf-muscle-tags">
        {info.tags.map((tag) => (
          <span key={tag} className="rf-muscle-tag">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
};
