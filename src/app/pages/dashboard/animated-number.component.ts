import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-animated-number',
  imports: [CommonModule],
  standalone: true,
  template: `<span class="animated-number" [style.animation]="animationStyle">{{ displayValue }}</span>`,
  styles: [
    `
      .animated-number {
        display: inline-block;
      }

      @keyframes number-drop {
        0% {
          opacity: 0;
          transform: translateY(-18px) scale(0.94);
        }

        100% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `
  ]
})
export class AnimatedNumberComponent implements OnChanges, OnDestroy {
  @Input() value = 0;
  @Input() duration = 650;

  protected displayValue = 0;
  protected animationStyle = 'none';

  private intervalId: number | null = null;
  private animationFrameId: number | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value']) {
      this.animateTo(this.value);
    }
  }

  ngOnDestroy(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
    }

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  private animateTo(target: number): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    const startValue = this.displayValue;
    const difference = target - startValue;

    if (difference === 0) {
      this.displayValue = target;
      return;
    }

    const steps = Math.min(Math.abs(difference), 20);
    const stepDuration = Math.max(35, Math.floor(this.duration / steps));
    let currentStep = 0;

    this.intervalId = window.setInterval(() => {
      currentStep += 1;
      const progress = currentStep / steps;
      this.displayValue = Math.round(startValue + difference * progress);

      this.animationStyle = 'none';
      this.animationFrameId = requestAnimationFrame(() => {
        this.animationStyle = 'number-drop 260ms cubic-bezier(0.22, 1, 0.36, 1)';
        this.animationFrameId = null;
      });

      if (currentStep >= steps) {
        if (this.intervalId !== null) {
          window.clearInterval(this.intervalId);
          this.intervalId = null;
        }

        this.displayValue = target;
      }
    }, stepDuration);
  }
}
