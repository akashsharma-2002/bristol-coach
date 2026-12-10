import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { MotionType } from '../types';

interface ExerciseMotionDemoProps {
  motionType: MotionType;
  muscleGroup: string;
  tempoLabel: string;
  compact?: boolean;
}

export const ExerciseMotionDemo: React.FC<ExerciseMotionDemoProps> = ({
  motionType,
  muscleGroup,
  tempoLabel,
  compact = false,
}) => {
  const [paused, setPaused] = useState(false);

  const renderRig = () => {
    switch (motionType) {
      case 'incline_walk':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Incline treadmill base */}
            <path d="M40 108 L230 92 L236 102 L42 118 Z" className="rig-machine" />
            <line x1="214" y1="94" x2="226" y2="38" className="rig-machine-stroke" strokeWidth="5" />
            <line x1="210" y1="40" x2="236" y2="34" className="rig-accent-stroke" strokeWidth="4" />
            {/* Moving belt dashes */}
            <line x1="56" y1="108" x2="218" y2="95" className="rig-belt" strokeDasharray="10 10" />
            {/* Walking athlete */}
            <g className="anim-bob">
              <circle cx="136" cy="30" r="10" className="rig-body" />
              <line x1="136" y1="42" x2="132" y2="74" className="rig-limb" strokeWidth="6" />
              {/* Arms */}
              <line x1="135" y1="48" x2="154" y2="66" className="rig-limb anim-arm-a" strokeWidth="5" />
              <line x1="135" y1="48" x2="116" y2="66" className="rig-limb anim-arm-b" strokeWidth="5" />
              {/* Legs */}
              <line x1="132" y1="74" x2="152" y2="99" className="rig-accent-stroke anim-leg-a" strokeWidth="6" />
              <line x1="132" y1="74" x2="112" y2="103" className="rig-limb anim-leg-b" strokeWidth="6" />
            </g>
            <text x="50" y="30" className="rig-label">3% INCLINE</text>
          </svg>
        );

      case 'chest_press':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Pin-loaded machine frame & seat */}
            <rect x="48" y="24" width="16" height="92" rx="4" className="rig-machine" />
            <rect x="64" y="84" width="46" height="10" rx="4" className="rig-machine" />
            <rect x="74" y="42" width="10" height="44" rx="4" className="rig-machine" />
            {/* Weight stack */}
            <rect x="206" y="34" width="28" height="78" rx="4" className="rig-machine" />
            <rect x="210" y="62" width="20" height="22" rx="2" className="rig-accent-fill anim-stack" />
            {/* Seated athlete */}
            <circle cx="96" cy="34" r="9" className="rig-body" />
            <line x1="92" y1="45" x2="92" y2="82" className="rig-limb" strokeWidth="6" />
            <line x1="92" y1="82" x2="126" y2="82" className="rig-limb" strokeWidth="6" />
            <line x1="126" y1="82" x2="128" y2="112" className="rig-limb" strokeWidth="6" />
            {/* Glowing chest highlight */}
            <circle cx="101" cy="56" r="7" className="rig-muscle-glow" />
            {/* Pressing arm & machine handle */}
            <g className="anim-press-x">
              <line x1="96" y1="54" x2="152" y2="54" className="rig-accent-stroke" strokeWidth="6" />
              <line x1="152" y1="42" x2="152" y2="66" className="rig-machine-stroke" strokeWidth="5" />
            </g>
            <text x="168" y="26" className="rig-label">PUSH → SQUEEZE</text>
          </svg>
        );

      case 'pec_fly':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Top-down view of Pec Deck */}
            <rect x="122" y="82" width="36" height="16" rx="6" className="rig-machine" />
            <circle cx="140" cy="70" r="12" className="rig-body" />
            {/* Glowing chest */}
            <ellipse cx="140" cy="60" rx="14" ry="7" className="rig-muscle-glow" />
            {/* Left sweeping arm */}
            <g className="anim-fly-left">
              <path d="M126 68 Q94 60 88 34" fill="none" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" />
              <circle cx="88" cy="34" r="5" className="rig-accent-fill" />
            </g>
            {/* Right sweeping arm */}
            <g className="anim-fly-right">
              <path d="M154 68 Q186 60 192 34" fill="none" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" />
              <circle cx="192" cy="34" r="5" className="rig-accent-fill" />
            </g>
            <text x="86" y="114" className="rig-label">ARC TOGETHER · 1s SQUEEZE</text>
          </svg>
        );

      case 'shoulder_press':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Backrest & seat */}
            <rect x="114" y="48" width="52" height="58" rx="8" className="rig-machine" />
            <circle cx="140" cy="40" r="10" className="rig-body" />
            <line x1="140" y1="52" x2="140" y2="96" className="rig-limb" strokeWidth="8" />
            {/* Shoulder glows */}
            <circle cx="122" cy="58" r="7" className="rig-muscle-glow" />
            <circle cx="158" cy="58" r="7" className="rig-muscle-glow" />
            {/* Pressing handles */}
            <g className="anim-press-up">
              <path d="M122 58 L100 58 L100 32" fill="none" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M158 58 L180 58 L180 32" fill="none" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="90" y1="30" x2="110" y2="30" className="rig-machine-stroke" strokeWidth="5" />
              <line x1="170" y1="30" x2="190" y2="30" className="rig-machine-stroke" strokeWidth="5" />
            </g>
            <text x="14" y="28" className="rig-label">PRESS ↑ SMOOTH</text>
          </svg>
        );

      case 'tricep_pushdown':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Cable Tower */}
            <rect x="194" y="14" width="22" height="104" rx="4" className="rig-machine" />
            <line x1="194" y1="22" x2="156" y2="22" className="rig-machine-stroke" strokeWidth="4" />
            {/* Athlete standing */}
            <circle cx="116" cy="30" r="9" className="rig-body" />
            <line x1="116" y1="40" x2="116" y2="82" className="rig-limb" strokeWidth="6" />
            <line x1="116" y1="82" x2="110" y2="116" className="rig-limb" strokeWidth="6" />
            <line x1="116" y1="82" x2="124" y2="116" className="rig-limb" strokeWidth="6" />
            {/* Upper arm pinned */}
            <line x1="118" y1="48" x2="128" y2="70" className="rig-limb" strokeWidth="6" />
            <circle cx="122" cy="59" r="6" className="rig-muscle-glow" />
            {/* Animated forearm & cable */}
            <g className="anim-tricep">
              <line x1="156" y1="22" x2="156" y2="72" className="rig-belt" strokeWidth="2" />
              <line x1="128" y1="70" x2="156" y2="74" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" />
              <circle cx="156" cy="74" r="5" className="rig-accent-fill" />
            </g>
            <text x="20" y="28" className="rig-label">ELBOWS PINNED ↓</text>
          </svg>
        );

      case 'lateral_raise':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            <circle cx="140" cy="28" r="9" className="rig-body" />
            <line x1="140" y1="39" x2="140" y2="82" className="rig-limb" strokeWidth="7" />
            <line x1="140" y1="82" x2="130" y2="116" className="rig-limb" strokeWidth="6" />
            <line x1="140" y1="82" x2="150" y2="116" className="rig-limb" strokeWidth="6" />
            <circle cx="126" cy="46" r="6" className="rig-muscle-glow" />
            <circle cx="154" cy="46" r="6" className="rig-muscle-glow" />
            {/* Left dumbbell arm */}
            <g className="anim-lat-left">
              <line x1="128" y1="46" x2="90" y2="68" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" />
              <rect x="82" y="64" width="12" height="7" rx="3" className="rig-accent-fill" />
            </g>
            {/* Right dumbbell arm */}
            <g className="anim-lat-right">
              <line x1="152" y1="46" x2="190" y2="68" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" />
              <rect x="186" y="64" width="12" height="7" rx="3" className="rig-accent-fill" />
            </g>
            <text x="16" y="26" className="rig-label">TO SHOULDER HEIGHT</text>
          </svg>
        );

      case 'leg_press':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Angled leg press sled & seat */}
            <path d="M54 96 L108 96 L72 60 Z" className="rig-machine" />
            <line x1="100" y1="104" x2="224" y2="34" className="rig-machine-stroke" strokeWidth="5" />
            {/* Athlete seated */}
            <circle cx="64" cy="56" r="9" className="rig-body" />
            <line x1="70" y1="64" x2="98" y2="90" className="rig-limb" strokeWidth="7" />
            <circle cx="102" cy="88" r="8" className="rig-muscle-glow" />
            {/* Moving sled + leg drive */}
            <g className="anim-leg-press">
              <line x1="98" y1="90" x2="142" y2="62" className="rig-accent-stroke" strokeWidth="7" strokeLinecap="round" />
              <line x1="142" y1="62" x2="180" y2="52" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" />
              <rect x="178" y="34" width="12" height="40" rx="4" transform="rotate(-28 184 54)" className="rig-accent-fill" />
            </g>
            <text x="16" y="26" className="rig-label">PUSH HEELS · SOFT KNEES</text>
          </svg>
        );

      case 'leg_curl':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            <rect x="74" y="42" width="12" height="50" rx="4" className="rig-machine" />
            <rect x="84" y="82" width="56" height="10" rx="4" className="rig-machine" />
            <circle cx="96" cy="34" r="9" className="rig-body" />
            <line x1="94" y1="44" x2="94" y2="82" className="rig-limb" strokeWidth="7" />
            <line x1="94" y1="82" x2="142" y2="82" className="rig-limb" strokeWidth="7" />
            <circle cx="122" cy="86" r="7" className="rig-muscle-glow" />
            <g className="anim-leg-curl">
              <line x1="142" y1="82" x2="180" y2="94" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" />
              <circle cx="180" cy="94" r="7" className="rig-accent-fill" />
            </g>
            <text x="150" y="30" className="rig-label">CURL UNDER · SQUEEZE</text>
          </svg>
        );

      case 'hip_abductor':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Top-down outer glute abductor */}
            <rect x="116" y="84" width="48" height="20" rx="8" className="rig-machine" />
            <circle cx="140" cy="80" r="11" className="rig-body" />
            <circle cx="124" cy="82" r="8" className="rig-muscle-glow" />
            <circle cx="156" cy="82" r="8" className="rig-muscle-glow" />
            <g className="anim-abduct-left">
              <line x1="130" y1="76" x2="108" y2="38" className="rig-accent-stroke" strokeWidth="7" strokeLinecap="round" />
              <rect x="96" y="32" width="14" height="14" rx="4" className="rig-accent-fill" />
            </g>
            <g className="anim-abduct-right">
              <line x1="150" y1="76" x2="172" y2="38" className="rig-accent-stroke" strokeWidth="7" strokeLinecap="round" />
              <rect x="170" y="32" width="14" height="14" rx="4" className="rig-accent-fill" />
            </g>
            <text x="82" y="118" className="rig-label">PRESS OUT · PAUSE 1s</text>
          </svg>
        );

      case 'goblet_squat':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Target bench behind */}
            <rect x="76" y="88" width="38" height="10" rx="3" className="rig-machine" />
            <line x1="84" y1="98" x2="84" y2="118" className="rig-machine-stroke" strokeWidth="4" />
            <line x1="106" y1="98" x2="106" y2="118" className="rig-machine-stroke" strokeWidth="4" />
            {/* Squatting athlete */}
            <g className="anim-squat">
              <circle cx="148" cy="30" r="9" className="rig-body" />
              <line x1="146" y1="40" x2="136" y2="76" className="rig-limb" strokeWidth="7" />
              <rect x="152" y="48" width="10" height="16" rx="3" className="rig-accent-fill" />
              <circle cx="134" cy="76" r="8" className="rig-muscle-glow" />
              <line x1="136" y1="76" x2="156" y2="94" className="rig-accent-stroke" strokeWidth="7" strokeLinecap="round" />
              <line x1="156" y1="94" x2="148" y2="116" className="rig-accent-stroke" strokeWidth="6" strokeLinecap="round" />
            </g>
            <text x="178" y="34" className="rig-label">SIT BACK · TALL CHEST</text>
          </svg>
        );

      case 'glute_bridge':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            {/* Mat */}
            <line x1="40" y1="108" x2="240" y2="108" className="rig-machine-stroke" strokeWidth="5" />
            {/* Head/shoulders planted */}
            <circle cx="76" cy="96" r="8" className="rig-body" />
            <g className="anim-bridge">
              <line x1="88" y1="100" x2="142" y2="72" className="rig-accent-stroke" strokeWidth="7" strokeLinecap="round" />
              <circle cx="142" cy="72" r="9" className="rig-muscle-glow" />
              <line x1="142" y1="72" x2="178" y2="76" className="rig-accent-stroke" strokeWidth="7" strokeLinecap="round" />
              <line x1="178" y1="76" x2="188" y2="105" className="rig-limb" strokeWidth="6" strokeLinecap="round" />
            </g>
            <text x="148" y="30" className="rig-label">DRIVE HEELS · 2s SQUEEZE</text>
          </svg>
        );

      case 'lat_pulldown':
      case 'seated_row':
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            <rect x="118" y="88" width="44" height="12" rx="4" className="rig-machine" />
            <circle cx="140" cy="48" r="9" className="rig-body" />
            <line x1="140" y1="58" x2="140" y2="90" className="rig-limb" strokeWidth="7" />
            <ellipse cx="140" cy="72" rx="14" ry="8" className="rig-muscle-glow" />
            <g className="anim-pulldown">
              <line x1="88" y1="22" x2="192" y2="22" className="rig-accent-stroke" strokeWidth="5" strokeLinecap="round" />
              <line x1="140" y1="4" x2="140" y2="22" className="rig-belt" strokeWidth="2" />
              <line x1="126" y1="62" x2="100" y2="24" className="rig-accent-stroke" strokeWidth="5" />
              <line x1="154" y1="62" x2="180" y2="24" className="rig-accent-stroke" strokeWidth="5" />
            </g>
            <text x="16" y="28" className="rig-label">PULL ELBOWS DOWN</text>
          </svg>
        );

      case 'plank_core':
      default:
        return (
          <svg viewBox="0 0 280 130" className="motion-svg" aria-hidden="true">
            <line x1="36" y1="106" x2="244" y2="106" className="rig-machine-stroke" strokeWidth="5" />
            <g className="anim-plank-breath">
              <circle cx="80" cy="68" r="8" className="rig-body" />
              {/* Straight spine line */}
              <line x1="90" y1="74" x2="210" y2="92" className="rig-accent-stroke" strokeWidth="7" strokeLinecap="round" />
              {/* Forearm support */}
              <line x1="94" y1="75" x2="94" y2="102" className="rig-limb" strokeWidth="6" />
              <line x1="94" y1="102" x2="72" y2="102" className="rig-limb" strokeWidth="5" />
              {/* Toes planted */}
              <line x1="210" y1="92" x2="216" y2="104" className="rig-limb" strokeWidth="5" />
              {/* Glowing braced core */}
              <ellipse cx="144" cy="83" rx="18" ry="8" className="rig-muscle-glow" />
            </g>
            <text x="134" y="34" className="rig-label">STRAIGHT LINE · BRACE ABS</text>
          </svg>
        );
    }
  };

  return (
    <div className={`motion-stage ${paused ? 'is-paused' : ''} ${compact ? 'is-compact' : ''}`}>
      <div className="motion-stage-top">
        <span className="motion-badge">
          <span className="motion-live-dot" />
          6s FORM LOOP
        </span>
        <span className="motion-muscle">{muscleGroup}</span>
        <button
          type="button"
          className="motion-play-btn"
          onClick={(e) => {
            e.stopPropagation();
            setPaused((p) => !p);
          }}
          aria-label={paused ? 'Play form demo' : 'Pause form demo'}
        >
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>
      </div>

      <div className="motion-canvas">{renderRig()}</div>

      <div className="motion-stage-bottom">
        <span className="motion-tempo">{tempoLabel}</span>
        <div className="motion-loop-track">
          <div className="motion-loop-fill" />
        </div>
      </div>
    </div>
  );
};
