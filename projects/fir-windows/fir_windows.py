"""Compares the Hamming, Hann, Blackman and Kaiser windows for FIR filter design.

    pip install numpy matplotlib
    python fir_windows.py            # table, results.csv and the two pictures
    python fir_windows.py --length 101 --beta 8.6
"""
import argparse
import csv
from pathlib import Path

import numpy as np

POINTS = 16384  # how finely the frequency axis is sampled
HERE = Path(__file__).parent


def windows(length: int, beta: float) -> dict[str, np.ndarray]:
    x = 2 * np.pi * np.arange(length) / (length - 1)
    r = 2 * np.arange(length) / (length - 1) - 1
    return {
        "Hamming": 0.54 - 0.46 * np.cos(x),
        "Hann": 0.5 - 0.5 * np.cos(x),
        "Blackman": 0.42 - 0.5 * np.cos(x) + 0.08 * np.cos(2 * x),
        "Kaiser": np.i0(beta * np.sqrt(np.maximum(0, 1 - r**2))) / np.i0(beta),
    }


def response_db(taps: np.ndarray) -> np.ndarray:
    """Magnitude from 0 to half the sampling rate, in dB, with its peak at 0."""
    magnitude = np.abs(np.fft.rfft(taps, POINTS))
    return 20 * np.log10(np.maximum(magnitude / magnitude.max(), 1e-10))


def first_dip(db: np.ndarray, start: int = 1) -> int:
    """Where the curve first stops falling. For a window, the edge of its main lobe."""
    k = start
    while k < len(db) - 1 and db[k + 1] < db[k]:
        k += 1
    return k


def low_pass(window: np.ndarray, cutoff: float) -> np.ndarray:
    """An ideal low-pass filter cut to length by the window. cutoff 1 is half the sampling rate."""
    n = np.arange(len(window)) - (len(window) - 1) / 2
    taps = cutoff * np.sinc(cutoff * n) * window
    return taps / taps.sum()


def measure(window: np.ndarray, cutoff: float) -> dict[str, float]:
    db = response_db(window)
    edge = first_dip(db)
    filter_db = response_db(low_pass(window, cutoff))
    stop = first_dip(filter_db, int(np.ceil(cutoff * POINTS / 2)))
    return {
        "main_lobe_width": 4 * edge / POINTS,  # both sides, 1 is half the sampling rate
        "highest_side_lobe_db": db[edge:].max(),
        "stopband_db": filter_db[stop:].max(),
    }


def draw(all_windows: dict[str, np.ndarray], cutoff: float) -> None:
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    colors = ["#257de0", "#f47230", "#00b894", "#f2a600"]
    pictures = [
        ("window-response.png", "How much each window leaks", lambda w: w),
        ("filter-response.png", "Low-pass filter made with each window", lambda w: low_pass(w, cutoff)),
    ]
    for file, title, taps in pictures:
        figure, axes = plt.subplots(2, 2, figsize=(9, 6), sharex=True, sharey=True, layout="constrained")
        for axis, (name, window), color in zip(axes.flat, all_windows.items(), colors):
            db = response_db(taps(window))
            axis.plot(np.linspace(0, 1, len(db)), db, color=color, linewidth=1.4)
            axis.set(title=name, ylim=(-120, 5), xlim=(0, 1))
            axis.grid(color="#e6e8ee")
            axis.spines[["top", "right"]].set_visible(False)
        figure.supxlabel("Frequency (1 is half the sampling rate)")
        figure.supylabel("Level, dB")
        figure.suptitle(title)
        figure.savefig(HERE / file, dpi=130)
        plt.close(figure)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--length", type=int, default=51, help="number of filter taps")
    parser.add_argument("--beta", type=float, default=6.0, help="shape of the Kaiser window")
    parser.add_argument("--cutoff", type=float, default=0.4, help="0 to 1, where 1 is half the sampling rate")
    parser.add_argument("--no-pictures", action="store_true")
    args = parser.parse_args()
    if args.length < 5 or args.beta < 0 or not 0 < args.cutoff < 1:
        parser.error("length must be 5 or more, beta 0 or more, cutoff between 0 and 1")

    all_windows = windows(args.length, args.beta)
    rows = [{"window": name, **measure(w, args.cutoff)} for name, w in all_windows.items()]
    print(f"{'Window':<10}{'Main lobe':>12}{'Side lobe dB':>15}{'Stopband dB':>14}")
    for r in rows:
        print(f"{r['window']:<10}{r['main_lobe_width']:>12.4f}{r['highest_side_lobe_db']:>15.1f}{r['stopband_db']:>14.1f}")
    with open(HERE / "results.csv", "w", newline="") as file:
        writer = csv.DictWriter(file, rows[0].keys(), lineterminator="\n")
        writer.writeheader()
        writer.writerows({k: v if isinstance(v, str) else f"{v:.4f}" for k, v in r.items()} for r in rows)
    if not args.no_pictures:
        draw(all_windows, args.cutoff)


if __name__ == "__main__":
    main()
