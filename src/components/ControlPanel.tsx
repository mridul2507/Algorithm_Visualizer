import { Play, Pause, SkipForward, SkipBack, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Label } from './ui/label';

interface Props {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
  onPlay: () => void;
  onPause: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  disabled?: boolean;
}

export function ControlPanel({
  isPlaying,
  currentStep,
  totalSteps,
  speed,
  onPlay,
  onPause,
  onStepForward,
  onStepBackward,
  onReset,
  onSpeedChange,
  disabled = false
}: Props) {
  const speedToSlider = (ms: number) => Math.round(11 - ((ms - 50) / 1950) * 9);
  const sliderToSpeed = (value: number) => Math.round(2000 - ((value - 1) / 9) * 1950);

  const getSpeedLabel = (ms: number) => {
    if (ms <= 200) return 'Very Fast';
    if (ms <= 500) return 'Fast';
    if (ms <= 1000) return 'Normal';
    if (ms <= 1500) return 'Slow';
    return 'Very Slow';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={onStepBackward}
          disabled={disabled || currentStep === 0}
        >
          <SkipBack className="size-4" />
        </Button>

        {isPlaying ? (
          <Button variant="default" size="icon" onClick={onPause} disabled={disabled}>
            <Pause className="size-4" />
          </Button>
        ) : (
          <Button
            variant="default"
            size="icon"
            onClick={onPlay}
            disabled={disabled || currentStep >= totalSteps - 1}
          >
            <Play className="size-4" />
          </Button>
        )}

        <Button
          variant="outline"
          size="icon"
          onClick={onStepForward}
          disabled={disabled || currentStep >= totalSteps - 1}
        >
          <SkipForward className="size-4" />
        </Button>

        <Button variant="outline" size="icon" onClick={onReset} disabled={disabled}>
          <RotateCcw className="size-4" />
        </Button>

        <div className="ml-4 text-sm text-muted-foreground">
          Step {currentStep + 1} / {totalSteps}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="speed">Animation Speed</Label>
          <span className="text-sm text-muted-foreground">
            {getSpeedLabel(speed)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">Slow</span>
          <Slider
            id="speed"
            min={1}
            max={10}
            step={1}
            value={[speedToSlider(speed)]}
            onValueChange={(values) => onSpeedChange(sliderToSpeed(values[0]))}
            disabled={disabled}
            className="flex-1"
          />
          <span className="text-xs text-muted-foreground">Fast</span>
        </div>
      </div>
    </div>
  );
}
