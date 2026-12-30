% Compares the Hamming, Hann, Blackman and Kaiser windows for FIR filter design.
% Runs in MATLAB or GNU Octave. No toolbox is needed.
N = 51;          % number of filter taps
beta = 6;        % shape of the Kaiser window
cutoff = 0.4;    % 1 is half the sampling rate
points = 16384;

n = 0:N-1;
x = 2*pi*n/(N-1);
r = 2*n/(N-1) - 1;
names = {'Hamming', 'Hann', 'Blackman', 'Kaiser'};
w = [0.54 - 0.46*cos(x);
     0.5 - 0.5*cos(x);
     0.42 - 0.5*cos(x) + 0.08*cos(2*x);
     besseli(0, beta*sqrt(max(0, 1 - r.^2))) / besseli(0, beta)];

% The ideal low-pass filter that each window cuts to length.
t = n - (N-1)/2;
ideal = sin(pi*cutoff*t) ./ (pi*t);
ideal(t == 0) = cutoff;

f = (0:points/2) / (points/2);
fprintf('%-10s%12s%15s%14s\n', 'Window', 'Main lobe', 'Side lobe dB', 'Stopband dB');
figure;
for k = 1:4
    H = abs(fft(w(k,:), points));
    H = 20*log10(max(H(1:points/2+1) / max(H), 1e-10));
    e = 2;
    while H(e+1) < H(e), e = e + 1; end

    h = ideal .* w(k,:);
    G = abs(fft(h, points));
    G = 20*log10(max(G(1:points/2+1) / max(G), 1e-10));
    s = ceil(cutoff*points/2) + 1;
    while G(s+1) < G(s), s = s + 1; end

    fprintf('%-10s%12.4f%15.1f%14.1f\n', names{k}, 4*(e-1)/points, max(H(e:end)), max(G(s:end)));

    subplot(2, 2, k);
    plot(f, H, f, G);
    title(names{k}); axis([0 1 -120 5]); grid on;
    legend('Window', 'Low-pass filter');
    xlabel('Frequency (1 is half the sampling rate)'); ylabel('Level, dB');
end
