/**
 * Adapted sound-generation implementation from Hardik Pandya's Solari project:
 * https://github.com/hardikpandya/solari-split-flap/blob/main/index.html
 *
 * Copyright (c) 2026 Hardik Pandya
 * Licensed under the MIT License:
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

export const MASTER_VOLUME = 1;
const MAX_ACTIVE_CLICKS = 10;

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export class FlapAudio {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeClicks = 0;
  private enabled = false;
  private operationId = 0;

  async enable(): Promise<boolean> {
    const operationId = ++this.operationId;
    const AudioContextConstructor =
      window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioContextConstructor) return false;

    try {
      if (!this.context) {
        this.context = new AudioContextConstructor();
        this.masterGain = this.context.createGain();
        this.masterGain.gain.value = 0;
        this.masterGain.connect(this.context.destination);
      }

      await this.context.resume();
      if (operationId !== this.operationId) {
        if (this.context.state === "running") await this.context.suspend();
        return false;
      }

      this.enabled = true;
      const now = this.context.currentTime;
      this.masterGain?.gain.cancelScheduledValues(now);
      this.masterGain?.gain.setTargetAtTime(MASTER_VOLUME, now, 0.012);
      return true;
    } catch (error) {
      if (operationId === this.operationId) this.enabled = false;
      console.error("Unable to enable split-flap audio.", error);
      return false;
    }
  }

  mute(): void {
    this.enabled = false;
    const operationId = ++this.operationId;
    if (!this.context || !this.masterGain) return;

    const now = this.context.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0, now, 0.006);

    window.setTimeout(() => {
      if (
        operationId === this.operationId &&
        !this.enabled &&
        this.context?.state === "running"
      ) {
        void this.context.suspend().catch((error: unknown) => {
          console.error("Unable to suspend split-flap audio.", error);
        });
      }
    }, 80);
  }

  playFlip(): void {
    const audioCtx = this.context;
    const masterGain = this.masterGain;
    if (
      !this.enabled ||
      !audioCtx ||
      !masterGain ||
      audioCtx.state !== "running" ||
      this.activeClicks >= MAX_ACTIVE_CLICKS
    ) {
      return;
    }

    const duration = 0.012;
    const now = audioCtx.currentTime;
    const bufferSize = Math.ceil(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.3;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3000 + Math.random() * 1000;
    filter.Q.value = 1.5;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.08 + Math.random() * 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    source.onended = () => {
      this.activeClicks -= 1;
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    source.start(now);
    source.stop(now + duration);
    this.activeClicks += 1;
  }

  dispose(): void {
    this.enabled = false;
    this.operationId += 1;
    if (this.context && this.context.state !== "closed") {
      void this.context.close().catch((error: unknown) => {
        console.error("Unable to close split-flap audio.", error);
      });
    }
    this.context = null;
    this.masterGain = null;
  }
}
