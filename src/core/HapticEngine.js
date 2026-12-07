/**
 * HapticEngine — Physical Feedback Layer
 * ════════════════════════════════════════════════════════════════
 * Connects directly to the NervousSystem to provide physical vibrations
 * using the `navigator.vibrate` API.
 * 
 * It reads the system's performance tier and fatigue. If the system is 
 * overloaded (or the battery is dying), it will autonomously disable 
 * haptics to preserve the device's physical energy.
 * ════════════════════════════════════════════════════════════════
 */

class HapticEngine {
  constructor() {
    this.ns = null;
    this.isEnabled = typeof navigator !== 'undefined' && 'vibrate' in navigator;
    this._unsubscribers = [];
  }

  init(nervousSystem) {
    if (!this.isEnabled) return;
    this.ns = nervousSystem;

    // Connect to user-initiated Nervous System events only (avoids browser vibrate interventions)
    this._unsubscribers.push(
      this.ns.subscribe('BUTTON_CLICK', () => this.trigger('light'))
    );

    // Bind to raw clicks for immediate tactile response
    const onClick = () => this.trigger('light');
    window.addEventListener('click', onClick, { passive: true });
    
    this._unsubscribers.push(() => window.removeEventListener('click', onClick));

    if (process.env.NODE_ENV === 'development') {
      console.debug('[HapticEngine] Connected to Nervous System. Physical feedback active (V20).');
    }
  }

  trigger(intensity = 'light') {
    if (!this.isEnabled || !this.ns) return;
    if (typeof navigator !== 'undefined' && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      return;
    }

    // Biological limitation: Don't vibrate if the system is exhausted or dying
    if (this.ns.fatigue > 80 || this.ns.performanceTier === 0) {
      return; 
    }

    try {
      switch (intensity) {
        case 'light':
          navigator.vibrate(10); // Quick, sharp tap
          break;
        case 'medium':
          navigator.vibrate(25); // Noticeable bump
          break;
        case 'heavy':
          navigator.vibrate([40, 30, 40]); // Warning rumble
          break;
        case 'pulse':
          navigator.vibrate([15, 20, 15]); // Heartbeat-like
          break;
        default:
          navigator.vibrate(10);
      }
    } catch (e) {
      // Ignore if user hasn't interacted with document yet or browser blocks it
    }
  }

  stop() {
    this._unsubscribers.forEach(unsub => unsub());
    this._unsubscribers = [];
    if (this.ns) {
      this.ns.unregister('HapticVelocityTick');
    }
  }
}

export const hapticEngine = new HapticEngine();
export default hapticEngine;
