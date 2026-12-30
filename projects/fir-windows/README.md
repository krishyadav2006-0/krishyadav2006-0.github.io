# FIR Window Analysis

Compares the Hamming, Hann (also called Hanning), Blackman and Kaiser windows for FIR filter design: how finely each separates frequencies, how much it leaks, and how well a low-pass filter made with it blocks.

**[Try it with live charts](https://krishyadav2006-0.github.io/projects/fir-windows/)**

![How much each window leaks](./window-response.png)

## Results for 51 taps, Kaiser beta 6, cutoff 0.4

| Window | Main lobe width | Highest side lobe | Filter stopband |
| --- | --- | --- | --- |
| Hamming | 0.164 | -42.3 dB | -53.7 dB |
| Hann | 0.160 | -31.5 dB | -44.0 dB |
| Blackman | 0.240 | -58.1 dB | -75.3 dB |
| Kaiser | 0.173 | -44.0 dB | -62.7 dB |

Frequencies run from 0 to 1, where 1 is half the sampling rate. The width is measured between the first dips on both sides.

## Run it

```
pip install numpy matplotlib
python fir_windows.py                          # table, results.csv and two pictures
python fir_windows.py --length 101 --beta 8.6  # try other values
```

`fir_windows.m` does the same in MATLAB or GNU Octave and needs no toolbox. Its numbers were checked in Octave and match the table. The live charts use `fir.js`, which a test compares with `results.csv`.
