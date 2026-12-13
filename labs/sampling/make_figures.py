"""Theory figures for Lab 6 (sampling). Run: python make_figures.py"""
import numpy as np
import matplotlib.pyplot as plt

plt.rcParams.update({"font.size": 11, "axes.grid": True, "grid.alpha": 0.3,
                     "axes.spines.top": False, "axes.spines.right": False})
BLUE, RED, GRAY, GREEN = "#1f5fbf", "#d1342f", "#8a8a8a", "#2e8b57"

# 1. PAM: the sine, the ZOH and the flat-top pulses -------------------------
fs, duty = 2.5, 0.25
t = np.linspace(0, 2, 4000)
x = np.sin(2 * np.pi * t) * 0.8 + 0.3
k = np.floor(t * fs + 1e-9)
xz = np.sin(2 * np.pi * k / fs) * 0.8 + 0.3
pulse = (t * fs - k) < duty
fig, ax = plt.subplots(figsize=(9, 3.2))
ax.plot(t, x, color="k", lw=2, label="x(t)")
ax.plot(t, xz, color=BLUE, lw=1, ls="--", label="after the ZOH (holds each sample)")
ax.fill_between(t, 0, np.where(pulse, xz, 0), color=RED, alpha=0.55, step=None, label="PAM: ZOH × pulse train")
ax.plot(k[np.r_[True, np.diff(k) > 0]] / fs, np.sin(2 * np.pi * k[np.r_[True, np.diff(k) > 0]] / fs) * 0.8 + 0.3,
        "o", color=RED, ms=6)
ax.axhline(0, color="k", lw=0.8)
ax.annotate("", xy=(0.4, -0.75), xytext=(0.8, -0.75), arrowprops=dict(arrowstyle="<->"))
ax.text(0.6, -0.68, "$T_s$", ha="center")
ax.annotate("", xy=(0.4, -0.45), xytext=(0.5, -0.45), arrowprops=dict(arrowstyle="<->", color=RED))
ax.text(0.52, -0.42, r"$\tau$ = width", color=RED)
ax.set_xlabel("Time")
ax.set_yticks([])
ax.set_xlim(0, 2)
ax.set_ylim(-0.9, 1.25)
ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.22), fontsize=9, ncol=3, frameon=False)
fig.tight_layout()
fig.savefig("pam.png", dpi=150)

# 2. The lines you should see: 1 Hz sine at fs = 4 and fs = 1.5 -------------
fig, axs = plt.subplots(2, 1, figsize=(9, 4.4), sharex=True)
for ax, fs in zip(axs, [4, 1.5]):
    ks = np.arange(0, 8)
    lines = sorted(set([abs(k * fs + s) for k in ks for s in (-1, 1)]))
    lines = [l for l in lines if l <= 10.01]
    for l in lines:
        base = l <= fs / 2 + 1e-9
        ax.vlines(l, 0, 1, color=(RED if base and l != 1 else BLUE), lw=3)
        ax.text(l, 1.05, f"{l:g}", ha="center", fontsize=9)
    for k in range(1, 7):
        if k * fs <= 10:
            ax.axvline(k * fs, color=GRAY, ls=":", lw=1)
    ax.axvspan(0, fs / 2, color=GREEN, alpha=0.12)
    ax.text(fs / 4, 0.55, "0 … fs/2", ha="center", color=GREEN, fontsize=9)
    ax.set_ylim(0, 1.25)
    ax.set_yticks([])
    ax.set_title(f"fs = {fs:g} Hz: lines at k·fs ± 1 Hz" + ("   (red: an alias inside 0…fs/2)" if fs < 2 else ""), fontsize=11)
axs[1].set_xlim(0, 10)
axs[1].set_xlabel("Frequency [Hz]")
fig.tight_layout()
fig.savefig("lines_theory.png", dpi=150)

# 3. Same samples: 1 Hz at fs = 1.5 Hz looks like 0.5 Hz ---------------------
fs = 1.5
t = np.linspace(0, 4, 4000)
n = np.arange(0, 4 * fs + 1) / fs
fig, ax = plt.subplots(figsize=(9, 3.2))
ax.plot(t, np.sin(2 * np.pi * 1 * t), color=GRAY, lw=1.2, label="1 Hz sine (the truth)")
ax.plot(t, -np.sin(2 * np.pi * 0.5 * t), color=BLUE, lw=2, label="0.5 Hz sine")
ax.plot(n, np.sin(2 * np.pi * 1 * n), "o", color=RED, ms=8, label="samples at fs = 1.5 Hz")
ax.set_xlabel("Time [s]")
ax.set_yticks([-1, 0, 1])
ax.set_title("At fs = 1.5 Hz, a 1 Hz sine and a 0.5 Hz sine give exactly the same samples")
ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.2), ncol=3, frameon=False)
fig.tight_layout()
fig.savefig("same_samples.png", dpi=150)

# 4. Spectrum copies: enough fs versus too little fs --------------------------
def band(f, B=3400):
    return np.clip(1 - np.abs(f) / B, 0, None) ** 0.7

fig, axs = plt.subplots(2, 1, figsize=(9, 4.6), sharex=True)
f = np.linspace(-20000, 20000, 4000)
for ax, fs_, ttl in [(axs[0], 8000, "fs = 8 kHz > 2·3.4 kHz: the copies do not touch – an LPF gets the signal back"),
                     (axs[1], 5000, "fs = 5 kHz < 2·3.4 kHz: the copies overlap – aliasing")]:
    total = np.zeros_like(f)
    for k in range(-4, 5):
        c = band(f - k * fs_)
        total += c
        ax.fill_between(f / 1e3, c, color=BLUE if k == 0 else GRAY, alpha=0.6 if k == 0 else 0.3, lw=0)
    ax.plot(f / 1e3, total, color=RED if fs_ < 6800 else "k", lw=1)
    ax.axvspan(-fs_ / 2e3, fs_ / 2e3, color=GREEN, alpha=0.08)
    ax.axvline(fs_ / 2e3, color=GREEN, ls="--", lw=1)
    ax.axvline(-fs_ / 2e3, color=GREEN, ls="--", lw=1)
    ax.set_yticks([])
    ax.set_title(ttl, fontsize=11)
axs[1].set_xlabel("Frequency [kHz]")
axs[1].set_xlim(-14, 14)
fig.tight_layout()
fig.savefig("copies.png", dpi=150)
print("saved pam.png lines_theory.png same_samples.png copies.png")
