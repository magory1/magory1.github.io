%% Lab 6 - Sampling: from the Nyquist theorem to real sound
% Communication Lab 130661 - JCT
%
% Part A (sections 1-5): the circuit of Lab 6 -
%   sine -> ZOH -> x pulse train (PAM) -> spectrum
%                                   \-> LPF -> gain -> "scope"
% Part B (sections 6-8): the final task - sample REAL sound in several ways
%   and listen to the result.
%
% Run one section at a time: put the cursor in it and press Ctrl+Enter
% (Mac: Cmd+Enter). Every figure is saved as PNG in this folder for the
% report. No toolboxes are needed.

%% 1. Settings of the experiment
fm  = 1;          % frequency of the sine [Hz]
A   = 1;          % amplitude of the sine [V]
T   = 10;         % run time [s]  -> frequency resolution 1/T = 0.1 Hz
Fa  = 10000;      % "analog" time step: the simulation computes 10000 points per second
fmaxShow = 500;   % we look at the spectrum up to 500 Hz
fprintf('Run time %g s -> resolution %.2f Hz. Spectrum shown 0-%d Hz.\n', T, 1/T, fmaxShow);

%% 2. Sample the sine at fs = 10 Hz with 5% pulses (Lab 6, steps 1-6)
fs = 10;          % sampling frequency [Hz]
Pw = 5;           % pulse width [% of Ts]
[t, x, xz, p, y] = pam_sample(fm, A, T, Fa, fs, Pw);
[f, Y] = amp_spectrum(y, Fa);
fig = figure('Name', sprintf('fs = %g Hz', fs), 'Color', 'w', 'Position', [80 80 950 700]);
ax = subplot(3,1,1);
plot(ax, t, x, 'k', 'LineWidth', 1.5); hold(ax, 'on');
plot(ax, t, xz, 'b');
plot(ax, t, y / max(p) * A, 'r');             % pulses, scaled to fit on the same axis
xlim(ax, [0 3]); grid(ax, 'on'); xlabel(ax, 'Time [s]'); ylabel(ax, 'V');
legend(ax, 'x(t) - the sine', 'after the ZOH', 'PAM pulses (scaled)', 'Location', 'eastoutside');
title(ax, sprintf('Sampling a %g Hz sine at fs = %g Hz, pulse width %g%%', fm, fs, Pw));
ax = subplot(3,1,2);
plot(ax, f, Y, 'LineWidth', 1); grid(ax, 'on'); xlim(ax, [0 fmaxShow]);
xlabel(ax, 'Frequency [Hz]'); ylabel(ax, 'Amplitude');
title(ax, sprintf('Spectrum of the sampled signal, 0-%d Hz (no zoom)', fmaxShow));
hold(ax, 'on'); env = fs*A*abs(sinc_(f*Pw/100/fs));
plot(ax, f, env, 'r--');
legend(ax, 'spectrum', 'envelope f_s A |sinc(f\tau)|', 'Location', 'northeast');
ax = subplot(3,1,3);
plot(ax, f, Y, 'LineWidth', 1.2); grid(ax, 'on'); xlim(ax, [0 3*fs]);
xlabel(ax, 'Frequency [Hz]'); ylabel(ax, 'Amplitude');
title(ax, sprintf('Zoom: 0-%g Hz', 3*fs));
exportgraphics(fig, sprintf('A_spectrum_fs%g_pw%g.png', fs, Pw));
print_lines(f, Y, 3*fs);

%% 3. Lower and lower sampling rates (Lab 6, step 6)
% Before you run: fill in the "predicted" column of Table 1.
fsList = [4 3 2 1.5];
Pw = 5;
fig = figure('Name', 'Lower fs', 'Color', 'w', 'Position', [80 80 950 800]);
for i = 1:numel(fsList)
    fs = fsList(i);
    [t, x, xz, ~, y] = pam_sample(fm, A, T, Fa, fs, Pw);
    [f, Y] = amp_spectrum(y, Fa);
    ax = subplot(numel(fsList), 2, 2*i-1);
    plot(ax, t, x, 'k'); hold(ax, 'on'); plot(ax, t, xz, 'b', 'LineWidth', 1.2);
    tk = (0:floor(T*fs))/fs; plot(ax, tk, A*sin(2*pi*fm*tk), 'ro', 'MarkerFaceColor', 'r', 'MarkerSize', 4);
    xlim(ax, [0 4]); grid(ax, 'on'); ylabel(ax, 'V');
    title(ax, sprintf('fs = %g Hz: the samples', fs));
    ax = subplot(numel(fsList), 2, 2*i);
    plot(ax, f, Y, 'LineWidth', 1.2); grid(ax, 'on'); xlim(ax, [0 10]);
    title(ax, sprintf('fs = %g Hz: spectrum 0-10 Hz (max %.3g)', fs, max(Y(f <= 10))));
    ylabel(ax, 'Amplitude');
    fprintf('fs = %g Hz: ', fs); print_lines(f, Y, 10);
end
xlabel(ax, 'Frequency [Hz]');
exportgraphics(fig, 'A_lower_fs.png');

%% 4. Rebuild the analog signal (Lab 6, steps 7-8)
% A Butterworth low-pass of order 8, as close to ideal as possible.
% YOU choose the cutoff and the gain - and explain the choice in the report.
fs    = 4;        % then 1.5
fcRec = [];       % <-- cutoff frequency of the LPF [Hz]  (your choice)
Grec  = [];       % <-- gain after the LPF               (your choice)
Nrec  = 8;        % filter order
if isempty(fcRec) || isempty(Grec)
    error('Choose fcRec and Grec at the top of section 4 (preparation question 4).');
end
[t, x, ~, ~, y] = pam_sample(fm, A, T, Fa, fs, 5);
xr = Grec * butter_lpf(y, Fa, fcRec, Nrec);
fig = figure('Name', 'Reconstruction', 'Color', 'w', 'Position', [80 80 950 450]);
plot(t, x, 'k', 'LineWidth', 1.5); hold on;
plot(t, xr, 'r', 'LineWidth', 1.5); grid on;
xlim([2 8]); xlabel('Time [s]'); ylabel('V');
legend('x(t) - the original', 'rebuilt: LPF + gain', 'Location', 'eastoutside');
title(sprintf('Reconstruction: fs = %g Hz, Butterworth order %d, fc = %g Hz, gain = %g', fs, Nrec, fcRec, Grec));
exportgraphics(fig, sprintf('A_rebuilt_fs%g.png', fs));
[fr, Yr] = amp_spectrum(xr(Fa*2+1:end), Fa);
[~, i] = max(Yr); fprintf('Rebuilt signal: frequency %.2f Hz, amplitude %.3f V\n', fr(i), Yr(i));

%% 5. Narrower pulses: 1% instead of 5% (Lab 6, step 9)
fs = 10;
fig = figure('Name', 'Pulse width', 'Color', 'w', 'Position', [80 80 950 500]);
cols = {'b', 'r'}; PwList = [5 1];
for i = 1:2
    [~, ~, ~, ~, y] = pam_sample(fm, A, T, Fa, fs, PwList(i));
    [f, Y] = amp_spectrum(y, Fa);
    plot(f, Y, cols{i}); hold on;
end
for i = 1:2
    plot(f, fs*A*abs(sinc_(f*PwList(i)/100/fs)), [cols{i} '--']);
end
grid on; xlim([0 fmaxShow]); xlabel('Frequency [Hz]'); ylabel('Amplitude');
legend('pulse width 5%', 'pulse width 1%', 'envelope 5%', 'envelope 1%', 'Location', 'eastoutside');
title(sprintf('fs = %g Hz: the same samples, two pulse widths', fs));
exportgraphics(fig, 'A_pulse_width.png');


%% ======================= Part B - the final task ==========================
%% 6. Get a real sound
% SRC = 'mic'  -> record from the microphone (say one full sentence)
% SRC = 'song.mp3' (or .wav) -> a file of your own, put it in this folder
% SRC = 'sim'  -> a simulated voice (at home, without a microphone)
SRC = 'mic';
FS  = 48000;      % the reference rate: the microphone samples at 48 kHz
dur = 4;          % seconds
if strcmp(SRC, 'mic')
    fprintf('Recording %d s ... ', dur); s = rec_audio(dur, FS); disp('done.');
elseif strcmp(SRC, 'sim')
    s = sim_voice(dur, FS);
else
    [s, fsFile] = audioread(SRC); s = mean(s, 2);
    s = resample_fft(s, fsFile, FS);
    s = s(1:min(end, dur*FS));
end
s = s - mean(s);
B = f99(s, FS);
fprintf('99%% of the power is below %.0f Hz -> Nyquist: fs > %.0f Hz\n', B, 2*B);
fig = figure('Name', 'The sound', 'Color', 'w', 'Position', [80 80 950 650]);
ax = subplot(2,1,1); [P, f] = spec_db(s, FS);
plot(ax, f/1000, P); grid(ax, 'on'); xlim(ax, [0 FS/2000]); ylim(ax, [max(P)-80 max(P)+5]);
xline(ax, B/1000, 'r--', sprintf('99%% below %.0f Hz', B)); xlabel(ax, 'Frequency [kHz]'); ylabel(ax, 'dB');
title(ax, sprintf('Your sound (%s) at %d Hz', SRC, FS), 'Interpreter', 'none');
ax = subplot(2,1,2); stft_img(ax, s, FS); title(ax, 'Spectrogram');
exportgraphics(fig, 'B_sound.png');
audiowrite('B_original.wav', s/max(abs(s))*0.9, FS);
listen(s, FS);

%% 7. The final task: sample it in five ways
% The same sound, the same fsNew, five systems. Listen to each one and
% fill in Table 3. Then change fsNew (8000, 4000, and your own choice)
% and run again. fsNew must divide 48000.
fsNew = 8000;
fcAA  = 0.45*fsNew;   % anti-aliasing filter cutoff (Butterworth order 8)
fcRec = 0.45*fsNew;   % reconstruction filter cutoff (Butterworth order 8)
ways = { ...
  % name                                   kind       anti-alias  rebuild-LPF
  '1. Impulses, no filters'                'impulse'  false       false
  '2. Impulses + rebuild LPF'              'impulse'  false       true
  '3. Anti-alias + impulses + rebuild LPF' 'impulse'  true        true
  '4. Anti-alias + ZOH (staircase)'        'zoh'      true        false
  '5. Anti-alias + ZOH + rebuild LPF'      'zoh'      true        true };
fig = figure('Name', sprintf('Five ways, fs = %d', fsNew), 'Color', 'w', 'Position', [60 40 950 900]);
out = cell(size(ways,1), 1);
for i = 1:size(ways,1)
    out{i} = sample_audio(s, FS, fsNew, ways{i,2}, ways{i,3}, ways{i,4}, fcAA, fcRec);
    ax = subplot(size(ways,1), 1, i);
    [P, f] = spec_db(out{i}, FS);
    plot(ax, f/1000, P, 'LineWidth', 0.8); grid(ax, 'on'); xlim(ax, [0 FS/2000]);
    ylim(ax, [max(P)-80 max(P)+5]); ylabel(ax, 'dB');
    for k = 2:floor(FS/fsNew), xline(ax, k*fsNew/2000, ':', 'Color', [0.6 0.6 0.6]); end
    xline(ax, fsNew/2000, 'r--', 'fs/2');
    title(ax, sprintf('%s   (fs = %d Hz)', ways{i,1}, fsNew));
    audiowrite(sprintf('B_way%d_fs%d.wav', i, fsNew), out{i}/max(abs(out{i}))*0.9, FS);
end
xlabel(ax, 'Frequency [kHz]');
exportgraphics(fig, sprintf('B_five_ways_fs%d.png', fsNew));
for i = 1:size(ways,1)
    fprintf('Playing %s ...\n', ways{i,1});
    listen(out{i}, FS); pause(0.4);
end
% To hear one again:  soundsc(out{3}, FS)   or open B_way3_fs8000.wav

%% 8. Bonus: hear aliasing - a rising chirp sampled with no filter
% A tone that rises from 100 Hz to 12 kHz in 6 s. After sampling at fsNew
% with no anti-aliasing filter, what do you HEAR?
fsNew = 8000;
Tc = 6; t = (0:Tc*FS-1).'/FS;
c = 0.5*sin(2*pi*(100*t + (12000-100)/(2*Tc)*t.^2));
cs = sample_audio(c, FS, fsNew, 'impulse', false, true, 0, 0.45*fsNew);
fig = figure('Name', 'Chirp', 'Color', 'w', 'Position', [80 80 950 600]);
ax = subplot(2,1,1); stft_img(ax, c, FS); title(ax, 'The chirp (the truth)');
ax = subplot(2,1,2); stft_img(ax, cs, FS); ylim(ax, [0 FS/2000]); hold(ax, 'on');
tp = linspace(0, Tc, 400); plot(ax, tp, alias_of(100 + (12000-100)/Tc*tp, fsNew)/1000, 'w--', 'LineWidth', 1.5);
title(ax, sprintf('Sampled at %d Hz with no anti-aliasing filter, then rebuilt (dashed: predicted)', fsNew));
exportgraphics(fig, sprintf('B_chirp_fs%d.png', fsNew));
listen(c, FS); pause(0.3); listen(cs, FS);


%% ===================== helper functions (do not change) =====================

function [t, x, xz, p, y] = pam_sample(fm, A, T, Fa, fs, Pw)
% The circuit of Lab 6: sine -> ZOH (fs) -> multiply by a pulse train
% (period 1/fs, width Pw% of the period, AREA 1 like a delta).
t  = (0:round(T*Fa)-1).'/Fa;
x  = A*sin(2*pi*fm*t);
k  = floor(t*fs + 1e-9);                 % index of the last sample
xz = A*sin(2*pi*fm*k/fs);                % ZOH output: holds the last sample
ph = t*fs - k;                           % position inside the period, 0..1
p  = (ph < Pw/100 - 1e-9) * (fs/(Pw/100));   % height fs/duty -> area 1
y  = xz .* p;
end

function [f, Y] = amp_spectrum(y, Fa)
% One-sided amplitude spectrum: a sine of amplitude A gives a line of height A.
n = numel(y);
X = fft(y)/n;
Y = abs(X(1:floor(n/2)+1));
Y(2:end) = 2*Y(2:end);
f = (0:floor(n/2)).'*Fa/n;
end

function print_lines(f, Y, fmax)
% Print the lines of the spectrum below fmax.
m = f <= fmax;
if max(Y(m)) < 1e-9
    fprintf('no lines - the spectrum is only %.1e (look at the samples!)\n', max(Y(m)));
    return
end
thr = 0.05*max(Y(m));
pk = find(m & Y > thr & [true; Y(2:end) >= Y(1:end-1)] & [Y(1:end-1) >= Y(2:end); true]);
fprintf('lines below %g Hz: ', fmax);
fprintf('%.2f Hz (%.2f)  ', [f(pk).'; Y(pk).']);
fprintf('\n');
end

function s = sinc_(x)
s = ones(size(x)); i = x ~= 0; s(i) = sin(pi*x(i))./(pi*x(i));
end

function y = butter_lpf(x, Fs, fc, N)
% Analog Butterworth low-pass of order N (magnitude AND phase), applied
% with the FFT. Gain 1 at DC.
n = numel(x);
f = (0:n-1).'/n*Fs; f(f >= Fs/2) = f(f >= Fs/2) - Fs;
s = 1j*f/fc;
k = 1:N; pk = exp(1j*pi*(2*k + N - 1)/(2*N));   % poles on the unit circle (left half)
H = 1 ./ prod(s - pk, 2);
H = H / abs(1/prod(-pk));                       % DC gain = 1
y = real(ifft(fft(x(:)) .* H));
end

function y = sample_audio(x, FS, fsNew, kind, aa, rebuild, fcAA, fcRec)
% Sample a sound at fsNew and return it on the 48 kHz grid (so it can be played).
%   kind   'impulse' - one narrow pulse per sample (zeros in between)
%          'zoh'     - hold every sample until the next one (staircase, PAM)
%   aa     true = Butterworth order 8 at fcAA BEFORE sampling
%   rebuild true = Butterworth order 8 at fcRec AFTER sampling
M = FS/fsNew;
if M ~= round(M), error('fsNew must divide %d exactly.', FS); end
x = x(:);
x = x(1:floor(numel(x)/M)*M);
if aa, x = butter_lpf(x, FS, fcAA, 8); end
v = x(1:M:end);                               % the samples: fsNew numbers per second
y = zeros(numel(v)*M, 1);
switch kind
    case 'impulse', y(1:M:end) = v*M;         % gain M keeps the level (area of a pulse)
    case 'zoh',     y = kron(v, ones(M,1));
end
if rebuild, y = butter_lpf(y, FS, fcRec, 8); end
end

function fa = alias_of(f, fs)
fa = abs(f - fs*round(f/fs));
end

function x = rec_audio(dur, FS)
r = audiorecorder(FS, 16, 1);
recordblocking(r, dur);
x = getaudiodata(r);
if max(abs(x)) < 0.01, warning('Very quiet recording - check the microphone.'); end
end

function y = resample_fft(x, f1, f2)
% Change the sample rate of a file to f2 (simple FFT method).
if f1 == f2, y = x; return; end
y = interpft(x, round(numel(x)*f2/f1));
end

function [P, f] = spec_db(x, fs)
% Averaged spectrum in dB (Hann window, 50% overlap).
N = min(8192, 2^floor(log2(numel(x))));
w = 0.5 - 0.5*cos(2*pi*(0:N-1).'/N);
hop = N/2; nSeg = max(1, floor((numel(x)-N)/hop) + 1);
S = zeros(N/2+1, 1);
for k = 1:nSeg
    seg = x((k-1)*hop + (1:N));
    X = fft(seg(:).*w);
    S = S + abs(X(1:N/2+1)).^2;
end
P = 10*log10(S/nSeg + 1e-20);
f = (0:N/2).'*fs/N;
end

function fm = f99(x, fs)
% The frequency below which 99% of the power lies (ignoring below 80 Hz).
[P, f] = spec_db(x, fs);
p = 10.^(P/10); p(f < 80) = 0;
c = cumsum(p) / sum(p);
fm = f(find(c >= 0.99, 1));
end

function stft_img(ax, x, fs)
% Spectrogram: frequency versus time, color = power in dB.
N = 1024; hop = 256;
w = 0.5 - 0.5*cos(2*pi*(0:N-1).'/N);
nF = floor((numel(x)-N)/hop) + 1;
S = zeros(N/2+1, nF);
for k = 1:nF
    X = fft(x((k-1)*hop + (1:N)) .* w);
    S(:,k) = 20*log10(abs(X(1:N/2+1)) + 1e-12);
end
imagesc(ax, ((0:nF-1)*hop + N/2)/fs, (0:N/2)*fs/N/1000, S); axis(ax, 'xy'); colormap(ax, turbo);
m = max(S(:)); caxis(ax, [m-70 m]);
xlabel(ax, 'Time [s]'); ylabel(ax, 'Frequency [kHz]');
cb = colorbar(ax); cb.Label.String = 'dB';
end

function listen(x, fs)
% Play x (normalized). Skipped when MATLAB runs without a window.
if ~usejava('desktop'), return; end
x = 0.8 * x / max(abs(x) + eps);
try
    playblocking(audioplayer(x, fs));
catch
    disp('(no speaker - skipping playback)');
end
end

function x = sim_voice(dur, FS)
% A simulated voice, for working without a microphone: vowels plus some "s".
t = (0:round(dur*FS)-1).'/FS;
f0 = 120 + 15*sin(2*pi*0.7*t);
ph = 2*pi*cumsum(f0)/FS;
x = zeros(size(t));
for h = 1:40
    fh = h*mean(f0);
    g = exp(-((fh-700)/300).^2) + 0.6*exp(-((fh-1200)/400).^2) + 0.3*exp(-((fh-2600)/500).^2) + 0.02;
    x = x + g/h^0.3*sin(h*ph);
end
x = x .* max(0, sin(2*pi*2.2*t)).^0.5;
n = randn(size(t)); N = fft(n); f = (0:numel(t)-1).'/numel(t)*FS; f = min(f, FS-f);
N(f < 3500 | f > 9000) = 0; n = real(ifft(N));
x = x + 0.6*n/std(n) .* (mod(t, 1.4) > 1.15) * 0.15;
x = 0.3*x/max(abs(x)) + 0.001*randn(size(t));
end
