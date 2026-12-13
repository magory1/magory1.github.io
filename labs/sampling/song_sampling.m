%% Lab 6 - final task: sample YOUR song in five ways, and listen
% Communication Lab 130661 - JCT
%
% 1. Put a song file (mp3, wav, m4a...) in this folder.
% 2. Write its name in SONG below.
% 3. Press Run (F5). Use headphones.
%
% You will hear the original, then the same song through five sampling
% systems, one after the other. Before each one the figure shows its
% spectrum and MATLAB tells you what to listen for. Press Enter for the next.
% Then change fsNew (8000 -> 4000 -> your choice) and run again.
% No toolboxes are needed.

SONG  = 'song.mp3';   % <-- the name of your file
fsNew = 8000;         % <-- the new sampling rate [Hz] - must divide 48000
START = 30;           % from which second of the song
DUR   = 8;            % how many seconds to use

%% Load the song (converted to mono, 48 kHz)
FS = 48000;
if ~isfile(SONG)
    error('File "%s" not found. Put your song in this folder: %s', SONG, pwd);
end
[s, fsFile] = audioread(SONG);
s = mean(s, 2);                                     % stereo -> mono
n1 = min(numel(s), round(START*fsFile) + 1);
n2 = min(numel(s), n1 + round(DUR*fsFile) - 1);
s = s(n1:n2);
if fsFile ~= FS, s = interpft(s, round(numel(s)*FS/fsFile)); end
s = s - mean(s);
if mod(FS, fsNew) ~= 0
    error('fsNew = %d does not divide 48000. Try 24000 16000 12000 8000 6000 4800 4000 3000.', fsNew);
end
fprintf('\n%s: %.1f s from second %d, the file was sampled at %d Hz.\n', SONG, numel(s)/FS, START, fsFile);
fprintf('New sampling rate: fs = %d Hz -> everything above fs/2 = %d Hz is lost or folds back.\n\n', fsNew, fsNew/2);

%% The five ways
fc = 0.45*fsNew;      % both filters: Butterworth of order 8, cutoff 0.45*fs
ways = { ...
  % name                                   kind       anti-alias  rebuild   what to listen for
  '1. Impulses, no filters'                'impulse'  false       false     'copies of the spectrum at every k*fs: a harsh, metallic sound'
  '2. Impulses + rebuild LPF'              'impulse'  false       true      'the copies are gone, but folded tones remain: wrong notes, hiss'
  '3. Anti-alias + impulses + rebuild LPF' 'impulse'  true        true      'clean but muffled: nothing above fs/2'
  '4. Anti-alias + ZOH (staircase)'        'zoh'      true        false     'a staircase: weaker copies (sinc zeros at k*fs), still a buzz'
  '5. Anti-alias + ZOH + rebuild LPF'      'zoh'      true        true      'what a real sound card does: the best you can get at this fs' };

fig = figure('Name', sprintf('%s at fs = %d Hz', SONG, fsNew), 'Color', 'w', 'Position', [60 40 1000 950]);
ax = subplot(6,1,1); [P, f] = spec_db(s, FS);
plot(ax, f/1000, P, 'k'); grid(ax, 'on'); xlim(ax, [0 FS/2000]); ylim(ax, [max(P)-80 max(P)+5]);
xline(ax, fsNew/2000, 'r--', 'fs/2'); ylabel(ax, 'dB');
title(ax, sprintf('The original (%s) at 48 kHz', SONG), 'Interpreter', 'none');
fprintf('Playing the ORIGINAL ...\n');
listen(s, FS);

out = cell(5,1);
for i = 1:5
    out{i} = sample_audio(s, FS, fsNew, ways{i,2}, ways{i,3}, ways{i,4}, fc, fc);
    ax = subplot(6,1,i+1);
    [P, f] = spec_db(out{i}, FS);
    plot(ax, f/1000, P, 'LineWidth', 0.8); grid(ax, 'on'); xlim(ax, [0 FS/2000]);
    ylim(ax, [max(P)-80 max(P)+5]); ylabel(ax, 'dB');
    for k = 1:floor(FS/fsNew), xline(ax, k*fsNew/1000, ':', 'Color', [0.6 0.6 0.6]); end
    xline(ax, fsNew/2000, 'r--', 'fs/2');
    title(ax, ways{i,1});
    drawnow;
    audiowrite(sprintf('song_way%d_fs%d.wav', i, fsNew), out{i}/max(abs(out{i}))*0.9, FS);
    wait_enter(sprintf('\nNext: %s\n   Listen for: %s\n   Press Enter to play ...', ways{i,1}, ways{i,5}));
    listen(out{i}, FS);
end
xlabel(ax, 'Frequency [kHz]');
exportgraphics(fig, sprintf('song_five_ways_fs%d.png', fsNew));

fprintf('\nDone. The figure is saved as song_five_ways_fs%d.png and every way as song_way<N>_fs%d.wav\n', fsNew, fsNew);
fprintf('To hear one again:  soundsc(out{3}, FS)   (or open the wav file)\n');
fprintf('Now: grade each way 1-5 in Table 3, change fsNew and run again.\n');


%% ===================== helper functions (do not change) =====================

function y = sample_audio(x, FS, fsNew, kind, aa, rebuild, fcAA, fcRec)
% Sample at fsNew and return the result on the 48 kHz grid, so it can be played.
M = FS/fsNew;
x = x(:); x = x(1:floor(numel(x)/M)*M);
if aa, x = butter_lpf(x, FS, fcAA, 8); end
v = x(1:M:end);                               % the samples
y = zeros(numel(v)*M, 1);
switch kind
    case 'impulse', y(1:M:end) = v*M;         % narrow pulses, zeros in between
    case 'zoh',     y = kron(v, ones(M,1));   % hold every sample (staircase)
end
if rebuild, y = butter_lpf(y, FS, fcRec, 8); end
end

function y = butter_lpf(x, Fs, fc, N)
% Analog Butterworth low-pass of order N, applied with the FFT. Gain 1 at DC.
n = numel(x);
f = (0:n-1).'/n*Fs; f(f >= Fs/2) = f(f >= Fs/2) - Fs;
k = 1:N; pk = exp(1j*pi*(2*k + N - 1)/(2*N));
H = 1 ./ prod(1j*f/fc - pk, 2);
H = H / abs(1/prod(-pk));
y = real(ifft(fft(x(:)) .* H));
end

function [P, f] = spec_db(x, fs)
% Averaged spectrum in dB.
N = min(8192, 2^floor(log2(numel(x))));
w = 0.5 - 0.5*cos(2*pi*(0:N-1).'/N);
hop = N/2; nSeg = max(1, floor((numel(x)-N)/hop) + 1);
S = zeros(N/2+1, 1);
for k = 1:nSeg
    X = fft(x((k-1)*hop + (1:N)) .* w);
    S = S + abs(X(1:N/2+1)).^2;
end
P = 10*log10(S/nSeg + 1e-20);
f = (0:N/2).'*fs/N;
end

function listen(x, fs)
% Play x (normalized), and wait until it ends.
if ~usejava('desktop'), return; end
x = 0.8 * x / max(abs(x) + eps);
try
    playblocking(audioplayer(x, fs));
catch
    disp('(no speaker - skipping playback)');
end
end

function wait_enter(msg)
fprintf('%s', msg);
if usejava('desktop'), input('', 's'); else, fprintf('\n'); end
end
