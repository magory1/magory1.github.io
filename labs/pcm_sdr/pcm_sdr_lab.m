function out = pcm_sdr_lab(cmd)
%PCM_SDR_LAB  From voice to bits and back: sampling, quantization and an SDR link.
%
%   pcm_sdr_lab              opens the lab GUI
%   pcm_sdr_lab('selftest')  runs the whole chain (no radio) and saves PNGs
%
%   The steps follow the tabs:
%     0 Connect   - find the ADALM-Pluto and test the cable TX -> RX
%     1 Record    - microphone, audio file, demo voice, tone or chirp
%     2 Zoom      - pick a short window (5 ms) of the "analog" signal
%     3 Sample    - choose fs, anti-aliasing on/off: time and spectrum
%     4 Quantize  - choose b: levels, codes, error, SQNR, bit rate
%     5 SDR link  - send the bits with BPSK: ADALM-Pluto (TX->cable->RX)
%                   or a simulated channel, then listen to what arrived
%
%   "Analog" here is a 192 kHz time grid (the recording is interpolated
%   from 48 kHz), so sampling at fs shows copies of the spectrum at k*fs.
%   Only the radio needs a toolbox (Communications Toolbox Support Package
%   for ADALM-PLUTO Radio). Everything else is plain MATLAB.
%
%   Communication Lab 130661 - JCT

if nargin < 1, cmd = 'gui'; end
if strcmpi(cmd, 'snrcalc'), out = snrCalcTest(); return, end
selftest = strcmpi(cmd, 'selftest'); plutotest = any(strcmpi(cmd, {'plutotest', 'cablerepeat'}));

% -------------------------------------------------------------- constants
Fa     = 192e3;                          % the "analog" grid
FSA    = 48e3;                           % microphone and speaker rate
FSLIST = [2 4 6 8 12 16 24 32 48]*1e3;   % all divide 192 kHz
WINLIST = [1 2 5 10 20 50];              % window lengths [ms]
ALPHA  = 0.35;  SPAN = 8;                % root raised cosine
BARKER = [1 1 1 1 1 -1 -1 1 1 -1 1 -1 1].';
PRE    = repmat(BARKER, 4, 1);           % 52-symbol preamble
GUARD  = 64;                             % zero symbols around each frame
HERE   = fileparts(mfilename('fullpath'));
BLUE = [0.12 0.37 0.75]; RED = [0.82 0.20 0.18]; GREEN = [0.18 0.55 0.34];
GRAY = [0.55 0.55 0.55]; ORANGE = [0.85 0.51 0.17];

% ------------------------------------------------------------------ state
x48 = []; xa = []; srcName = '';         % recording at 48 kHz and on Fa grid
t0 = 0; winS = 5e-3;                     % zoom window
sel = [0 0]; rawPk = NaN;                % marked part of the recording [s], peak at the microphone
fs = 8e3; M = Fa/fs; aaOn = false; aaOrder = 8;
xin = []; xs = []; ys = [];              % filtered analog, samples, impulse train
b = 3; V = 1; L = 8; D = 0.25; kq = []; xq = [];
tbl8 = struct('x', [], 'xq', [], 'code', {{}});
LK = struct('done', false);              % last link result
pluto = struct('id', '', 'pkg', exist('comm.SDRTxPluto', 'class') == 8, 'serial', '', 'cableOK', false);
lastDir = pwd;
pl = struct('ap', [], 'h', gobjects(1, 0));   % the sound that is playing and its moving lines
cab = struct('valid', false);              % last cable test (for saving the graph)

% ===================================================================== UI
vis = 'on'; if selftest || plutotest, vis = 'off'; end
fig = uifigure('Name', 'PCM over SDR - Communication Lab 130661 | JCT', ...
    'Position', [30 30 1520 900], 'Visible', vis, 'Color', 'w', ...
    'CloseRequestFcn', @onClose);
FONT = 'Times New Roman';                % serif, like a LaTeX document
set(fig, 'DefaultAxesFontName', FONT, 'DefaultTextFontName', FONT, 'DefaultConstantLineFontName', FONT);
G = uigridlayout(fig, [2 1]); G.RowHeight = {44, '1x'}; G.Padding = [8 6 8 8];
H = uigridlayout(G, [1 4]); H.ColumnWidth = {'1x', 330, 210, 210}; H.Padding = [4 2 4 2];
uilabel(H, 'Text', 'From voice to bits and back:  connect  >  record  >  zoom  >  sample  >  quantize  >  send', ...
    'FontSize', 17, 'FontWeight', 'bold', 'FontColor', [0.13 0.2 0.3]);
stat = uilabel(H, 'Text', 'Start at tab 1: record your voice.', 'FontSize', 13, 'FontColor', GRAY);
uibutton(H, 'Text', 'Choose folder for figures', 'FontSize', 13, 'ButtonPushedFcn', @(~,~) pickDir());
uibutton(H, 'Text', 'Save all report figures', 'FontSize', 13, 'FontWeight', 'bold', ...
    'BackgroundColor', BLUE, 'FontColor', 'w', 'ButtonPushedFcn', @(~,~) saveAll());
TG = uitabgroup(G);

% --------------------------------------------------------- tab 0: connect
T0 = uitab(TG, 'Title', '  0  Connect  ');
g0 = uigridlayout(T0, [1 2]); g0.ColumnWidth = {300, '1x'}; g0.Padding = [6 6 6 6];
P0 = ctrlPanel(g0);
g0r = uigridlayout(g0, [2 1]); g0r.RowHeight = {'0.9x', '1x'}; g0r.Padding = [0 0 0 0];
A0 = gobjects(2, 1); A0(1) = uiaxes(g0r);
g0b = uigridlayout(g0r, [1 2]); g0b.ColumnWidth = {'1.25x', '1x'}; g0b.Padding = [0 0 0 0];
tbSet = uitable(g0b, 'ColumnName', {'Setting', 'Value', 'What it means'}, 'RowName', {}, ...
    'ColumnWidth', {150, 150, 'auto'}, 'FontSize', 12, 'Data', plutoSettings(struct()));
A0(2) = uiaxes(g0b);
lbl(P0, 'Before you start');
cbAnt = uicheckbox(P0, 'Text', 'The antennas are removed', 'ValueChangedFcn', @(~,~) checklist());
cbCab = uicheckbox(P0, 'Text', 'SMA cable from TX to RX', 'ValueChangedFcn', @(~,~) checklist());
cbUsb = uicheckbox(P0, 'Text', 'USB cable in, the LED blinks', 'ValueChangedFcn', @(~,~) checklist());
lbl(P0, 'Step 1: find the radio');
gd0 = uigridlayout(P0, [1 2]); gd0.ColumnWidth = {'1x', 26}; gd0.Padding = [0 0 0 0];
uibutton(gd0, 'Text', 'Find the radio', 'ButtonPushedFcn', @(~,~) findRadio());
lamp0 = uilamp(gd0, 'Color', [0.7 0.7 0.7]);
lbl(P0, 'Step 2: test the cable');
btnCable = uibutton(P0, 'Text', 'Test the cable', 'FontSize', 15, 'FontWeight', 'bold', ...
    'BackgroundColor', GREEN, 'FontColor', 'w', 'Enable', 'off', 'ButtonPushedFcn', @(~,~) cableTest());
res0 = uilabel(P0, 'Text', 'Not tested yet', 'FontSize', 15, 'FontWeight', 'bold', 'FontColor', GRAY, ...
    'HorizontalAlignment', 'center', 'WordWrap', 'on');
P0.RowHeight{res0.Layout.Row} = 46;
uibutton(P0, 'Text', 'Save the graph', 'ButtonPushedFcn', @(~,~) saveCable());
info0 = infoBox(P0, 7);
titles(A0, {'The setup: one Pluto, a cable from TX to RX', 'Cable test: spectrum of what came back'});
drawSetup(A0(1));

% ---------------------------------------------------------- tab 1: record
T1 = uitab(TG, 'Title', '  1  Record  ');
[P1, A1] = tabLayout(T1, 3);
lbl(P1, 'Source'); ddSrc = uidropdown(P1, 'Items', {'Microphone', 'Audio file', 'Demo voice', 'Test tone', 'Chirp 100 Hz - 20 kHz'}, ...
    'Value', 'Microphone', 'ValueChangedFcn', @(~,~) srcChanged());
lbl(P1, 'Length [s]'); spDur = uispinner(P1, 'Limits', [1 10], 'Value', 3, 'Step', 1);
lbl(P1, 'Tone frequency [Hz]'); spTone = uispinner(P1, 'Limits', [50 23000], 'Value', 1000, 'Step', 100, 'Enable', 'off');
btnRec = uibutton(P1, 'Text', 'Record', 'FontSize', 15, 'FontWeight', 'bold', ...
    'BackgroundColor', RED, 'FontColor', 'w', 'ButtonPushedFcn', @(~,~) getSource());
gq = uigridlayout(P1, [1 2]); gq.Padding = [0 0 0 0];
uibutton(gq, 'Text', 'Play all', 'ButtonPushedFcn', @(~,~) playAll());
uibutton(gq, 'Text', 'Stop', 'ButtonPushedFcn', @(~,~) stopPlay());
lbl(P1, 'Mark a part: drag on the top graph, or type');
gs = uigridlayout(P1, [1 4]); gs.ColumnWidth = {34, '1x', 20, '1x'}; gs.Padding = [0 0 0 0]; gs.ColumnSpacing = 4;
uilabel(gs, 'Text', 'From'); spS1 = uispinner(gs, 'Limits', [0 10000], 'Step', 10, 'ValueDisplayFormat', '%.0f ms', 'ValueChangedFcn', @(~,~) setSel([spS1.Value spS2.Value]/1e3));
uilabel(gs, 'Text', 'to'); spS2 = uispinner(gs, 'Limits', [0 10000], 'Step', 10, 'ValueDisplayFormat', '%.0f ms', 'ValueChangedFcn', @(~,~) setSel([spS1.Value spS2.Value]/1e3));
gp = uigridlayout(P1, [1 2]); gp.Padding = [0 0 0 0];
uibutton(gp, 'Text', 'Play the part', 'ButtonPushedFcn', @(~,~) playSel());
uibutton(gp, 'Text', 'Clear the mark', 'ButtonPushedFcn', @(~,~) setSel([0 Inf]));
lbl(P1, 'Voltage range: from -A to +A [V]'); spV1 = uispinner(P1, 'Limits', [0.1 2], 'Value', 1, 'Step', 0.1, ...
    'ValueDisplayFormat', 'A = %.2f V', 'ValueChangedFcn', @(~,~) rangeChanged(spV1.Value));
info1 = infoBox(P1, 9);
saveBtn(P1, 1);
titles(A1, {'The signal in time', 'Spectrogram: which frequencies, when', 'Average spectrum'});

% ------------------------------------------------------------ tab 2: zoom
T2 = uitab(TG, 'Title', '  2  Zoom  ');
[P2, A2] = tabLayout(T2, 2);
lbl(P2, 'Window length'); ddWin = uidropdown(P2, 'Items', compose('%g ms', WINLIST), 'Value', '5 ms', ...
    'ValueChangedFcn', @(~,~) winChanged());
lbl(P2, 'Window start [ms]'); spT0 = uispinner(P2, 'Limits', [0 10000], 'Value', 0, 'Step', 1, ...
    'ValueDisplayFormat', '%.1f', 'ValueChangedFcn', @(~,~) t0Changed(spT0.Value/1e3));
slT0 = uislider(P2, 'Limits', [0 1], 'Value', 0, 'MajorTicks', [], 'MinorTicks', [], ...
    'ValueChangedFcn', @(s,~) t0Changed(s.Value));
uibutton(P2, 'Text', 'Jump to a loud part', 'ButtonPushedFcn', @(~,~) loudest());
info2 = infoBox(P2, 5);
saveBtn(P2, 2);
titles(A2, {'Where the window is', 'The window: the analog signal'});

% ---------------------------------------------------------- tab 3: sample
T3 = uitab(TG, 'Title', '  3  Sample  ');
[P3, A3] = tabLayout(T3, 3);
lbl(P3, 'Sampling rate fs'); ddFs = uidropdown(P3, 'Items', compose('%g kHz', FSLIST/1e3), 'Value', '8 kHz', ...
    'ValueChangedFcn', @(~,~) chainFrom(3));
cbAA = uicheckbox(P3, 'Text', 'Anti-aliasing filter (before sampling)', 'Value', false, ...
    'ValueChangedFcn', @(~,~) chainFrom(3));
lbl(P3, 'Filter order (Butterworth, cutoff 0.45 fs)'); ddOrd = uidropdown(P3, 'Items', {'2', '4', '8'}, 'Value', '8', ...
    'ValueChangedFcn', @(~,~) chainFrom(3));
lbl(P3, 'Spectrum shown'); ddSpan = uidropdown(P3, 'Items', {'0 to 4 fs', '0 to 24 kHz', '0 to 96 kHz'}, 'Value', '0 to 4 fs', ...
    'ValueChangedFcn', @(~,~) drawSample());
uibutton(P3, 'Text', 'Listen: samples rebuilt (LPF)', 'ButtonPushedFcn', @(~,~) playSamples());
info3 = infoBox(P3, 6);
saveBtn(P3, 3);
titles(A3, {'Samples in the window', 'Spectrum before sampling', 'Spectrum after sampling: copies at k fs'});

% -------------------------------------------------------- tab 4: quantize
T4 = uitab(TG, 'Title', '  4  Quantize  ');
g4 = uigridlayout(T4, [1 3]); g4.ColumnWidth = {300, '1x', 370}; g4.Padding = [6 6 6 6];
P4 = ctrlPanel(g4);
lbl(P4, 'Bits per sample b'); spB = uispinner(P4, 'Limits', [1 16], 'Value', 3, 'ValueChangedFcn', @(~,~) chainFrom(4));
lbl(P4, 'Full scale: the range is -A to +A [V]'); spV = uispinner(P4, 'Limits', [0.1 2], 'Value', 1, 'Step', 0.1, ...
    'ValueDisplayFormat', 'A = %.2f V', 'ValueChangedFcn', @(~,~) rangeChanged(spV.Value));
lbl(P4, 'Your answers'); ga = uigridlayout(P4, [4 3]); ga.ColumnWidth = {120, '1x', 28}; ga.Padding = [0 0 0 0]; ga.RowSpacing = 4;
[efL, okL] = ansRow(ga, 'Levels L');
[efD, okD] = ansRow(ga, 'Step Δ [V]');
[efR, okR] = ansRow(ga, 'Bit rate R [kb/s]');
[efN, okN] = ansRow(ga, 'Bits in window');
uibutton(P4, 'Text', 'Check my answers', 'ButtonPushedFcn', @(~,~) checkAnswers());
cbReveal = uicheckbox(P4, 'Text', 'Show the answers (lecturer)', 'ValueChangedFcn', @(~,~) drawQuant());
info4 = infoBox(P4, 6);
uibutton(P4, 'Text', 'Listen: quantized', 'ButtonPushedFcn', @(~,~) playQuant());
saveBtn(P4, 4);
g4m = uigridlayout(g4, [3 1]); g4m.RowHeight = {'1.6x', '1x', '1x'}; g4m.Padding = [0 0 0 0];
A4 = gobjects(3, 1); for i = 1:3, A4(i) = uiaxes(g4m); end
titles(A4, {'Quantization: levels and codes', 'Quantization error e = xq - x', 'Signal and quantization noise (spectrum)'});
g4r = uigridlayout(g4, [5 1]); g4r.RowHeight = {22, 300, 34, 22, '1x'}; g4r.Padding = [0 0 0 0];
uilabel(g4r, 'Text', 'Your table: the first 8 samples in the window', 'FontWeight', 'bold');
tb = uitable(g4r, 'ColumnName', {'n', 't [ms]', 'x [V]', 'xq [V]', 'code'}, ...
    'ColumnEditable', [false false false true true], 'ColumnWidth', {32, 62, 62, 80, 80}, 'RowName', {}, ...
    'FontSize', 13);
uibutton(g4r, 'Text', 'Check my table', 'ButtonPushedFcn', @(~,~) checkTable());
uilabel(g4r, 'Text', 'The bits of the window (MSB first)', 'FontWeight', 'bold');
taBits = uitextarea(g4r, 'Editable', 'off', 'FontName', 'Courier New', 'FontSize', 13);

% -------------------------------------------------------- tab 5: SDR link
T5 = uitab(TG, 'Title', '  5  SDR link  ');
[P5, A5] = tabLayout(T5, 3);
lbl(P5, 'Channel'); ddMode = uidropdown(P5, 'Items', {'Simulation (no radio)', 'ADALM-Pluto: TX -> cable -> RX'}, ...
    'ValueChangedFcn', @(~,~) modeChanged());
gd = uigridlayout(P5, [1 2]); gd.ColumnWidth = {'1x', 26}; gd.Padding = [0 0 0 0];
uibutton(gd, 'Text', 'Find the radio', 'ButtonPushedFcn', @(~,~) findRadio());
lamp = uilamp(gd, 'Color', [0.7 0.7 0.7]);
lbl(P5, 'Carrier [MHz]'); spFc = uispinner(P5, 'Limits', [70 6000], 'Value', 2450, 'Step', 1, ...
    'ValueChangedFcn', @(~,~) set(tbSet, 'Data', plutoSettings(struct('fc', spFc.Value), tbSet.Data)));
lbl(P5, 'TX gain [dB] (Pluto)'); spTxG = uispinner(P5, 'Limits', [-89 -10], 'Value', -20, 'Step', 5);
lbl(P5, 'Eb/N0 [dB] (simulation)'); spEbN0 = uispinner(P5, 'Limits', [-5 30], 'Value', 12, 'Step', 1);
lbl(P5, 'Seconds to send'); spSec = uispinner(P5, 'Limits', [0.2 10], 'Value', 2, 'Step', 0.5);
uibutton(P5, 'Text', 'Send and receive', 'FontSize', 15, 'FontWeight', 'bold', ...
    'BackgroundColor', GREEN, 'FontColor', 'w', 'ButtonPushedFcn', @(~,~) runLink());
uibutton(P5, 'Text', 'Listen: what arrived', 'ButtonPushedFcn', @(~,~) playRx());
info5 = infoBox(P5, 8);
saveBtn(P5, 5);
titles(A5, {'Spectrum: sent and received', 'Constellation (received symbols)', 'The window: sent and received samples'});

fontname(fig, FONT); taBits.FontName = 'Courier New'; set([tb tbSet], 'FontName', FONT);
srcChanged(); modeChanged(); clearAll();
if selftest, out = runSelftest(); return, end
if plutotest, out = runPlutoTest(); return, end
drawnow; autoFind();
if nargout, out = fig; end

% =========================================================== tab 1 logic
    function srcChanged()
        s = ddSrc.Value;
        spTone.Enable = matlab.lang.OnOffSwitchState(strcmp(s, 'Test tone'));
        spDur.Enable  = matlab.lang.OnOffSwitchState(~any(strcmp(s, {'Audio file', 'Demo voice'})));
        switch s
            case 'Microphone', btnRec.Text = 'Record';
            case 'Audio file', btnRec.Text = 'Load a file';
            case 'Demo voice', btnRec.Text = 'Load';
            otherwise, btnRec.Text = 'Make the signal';
        end
    end

    function getSource()
        s = ddSrc.Value; T = spDur.Value; t = (0:round(T*FSA)-1).'/FSA;
        try
            switch s
                case 'Microphone'
                    r = audiorecorder(FSA, 16, 1);
                    for c = 3:-1:1, say(sprintf('Recording starts in %d ...', c)); pause(0.6); end
                    say(sprintf('Recording %g s - speak now!', T)); recordblocking(r, T);
                    x = getaudiodata(r); name = 'microphone';
                    pk = max(abs(x));
                    if pk < 1e-4                                       % pure silence: do not show it as a voice
                        say('The microphone gave only silence. Nothing was kept.');
                        uialert(fig, ['The microphone gave only silence. Mac: System Settings > Privacy & Security > Microphone: ' ...
                            'turn MATLAB on, then restart MATLAB. Windows: Settings > Privacy > Microphone. ' ...
                            'Meanwhile you can use Demo voice.'], 'No sound from the microphone');
                        return
                    elseif pk < 0.02
                        uialert(fig, 'Very quiet recording: you may see mostly noise. Speak closer to the microphone and record again.', 'Quiet recording', 'Icon', 'warning');
                    end
                case 'Audio file'
                    [f, p] = uigetfile({'*.wav;*.mp3;*.m4a;*.flac', 'Audio files'}, 'Choose a song', lastDir);
                    if isequal(f, 0), return, end
                    lastDir = p; [x, fr] = audioread(fullfile(p, f)); x = mean(x, 2);
                    x = x(1:min(end, round(10*fr)));
                    x = interpft(x, round(numel(x)*FSA/fr)); name = f;
                case 'Demo voice'
                    fn = fullfile(HERE, 'demo_voice.wav');
                    if exist(fn, 'file'), [x, fr] = audioread(fn); x = interpft(mean(x, 2), round(size(x, 1)*FSA/fr));
                    else, x = simVoice(3, FSA); end
                    name = 'demo voice';
                case 'Test tone'
                    x = 0.9*sin(2*pi*spTone.Value*t); name = sprintf('tone %g Hz', spTone.Value);
                otherwise
                    x = 0.9*sin(2*pi*(100*t + (20e3 - 100)/(2*T)*t.^2)); name = 'chirp';
            end
        catch e
            uialert(fig, e.message, 'Could not get the sound'); return
        end
        rawPk = NaN; if strcmp(s, 'Microphone'), rawPk = pk; end
        setSignal(x, name);
        if strcmp(s, 'Microphone'), say('Playing what was recorded. Now mark a part, or go to tab 2.'); playAll(); end
    end

    function setSignal(x, name)
        x = x(:) - mean(x); n = numel(x);
        w = ones(n, 1); r = min(round(0.01*FSA), floor(n/4));          % 10 ms fade in/out
        w(1:r) = 0.5 - 0.5*cos(pi*(0:r-1)'/r); w(end-r+1:end) = flipud(w(1:r));
        x = x.*w; x = 0.9*x/max(abs(x) + eps);                           % peak 0.9 V
        x48 = x; srcName = name;
        xa = real(interpft(x, numel(x)*Fa/FSA));                         % band-limited "analog" grid
        slT0.Limits = [0 max(numel(xa)/Fa - winS, 1e-3)];
        spT0.Limits = [0 1e3*slT0.Limits(2)];
        stopPlay(); sel = [0 numel(x48)/FSA]; V = spV.Value; drawRecord(); loudest(); say(sprintf('Got %s. Now pick a window (tab 2).', name));
    end

    function drawRecord()
        if isempty(x48), return, end
        ax = A1(1); cla(ax); t = (0:numel(x48)-1)/FSA;
        plot(ax, t, x48, 'Color', BLUE, 'HitTest', 'off', 'PickableParts', 'none');
        xlabel(ax, 'Time [s]'); ylabel(ax, 'Amplitude [V]'); xlim(ax, [0 t(end)]);
        title(ax, sprintf('The signal in time: %s   (drag with the mouse to mark a part)', srcName), 'Interpreter', 'none');
        rangeLines(ax);
        stftImg(A1(2), x48, FSA, 1024, 256, 70); ylim(A1(2), [0 FSA/2000]);
        title(A1(2), 'Spectrogram: which frequencies, when');
        disableDefaultInteractivity(ax); ax.ButtonDownFcn = @(~,~) selDown();
        drawSel();
    end

    function rangeLines(ax)
        % the voltage range -A to +A: dashed lines, and the axis shows at least that range
        yline(ax, [-V V], '--', {'-A', '+A'}, 'Color', RED, 'LabelHorizontalAlignment', 'left', 'HandleVisibility', 'off', 'HitTest', 'off', 'PickableParts', 'none');
        ylim(ax, [-1 1]*1.08*max(V, 0.9));
    end

    function p = selPart()
        p = x48(max(1, floor(sel(1)*FSA) + 1):min(end, ceil(sel(2)*FSA)));
    end

    function drawSel()
        % the marked part: red area, its spectrum and its voltages
        whole = sel(1) <= 0 && sel(2) >= numel(x48)/FSA - 1e-6; p = selPart();
        ax = A1(1); delete(findobj(ax, 'Tag', 'sel'));
        if ~whole
            hold(ax, 'on'); y = ylim(ax);
            patch(ax, sel([1 2 2 1]), y([1 1 2 2]), RED, 'FaceAlpha', 0.15, 'EdgeColor', RED, 'Tag', 'sel', 'HitTest', 'off', 'PickableParts', 'none');
            hold(ax, 'off');
        end
        spS1.Value = 1e3*sel(1); spS2.Value = 1e3*sel(2);
        [P, f] = psdDb(p, FSA); ax = A1(3); cla(ax);
        plot(ax, f/1e3, P - max(P), 'Color', BLUE); grid(ax, 'on'); xlim(ax, [0 FSA/2e3]); ylim(ax, [-80 5]);
        B99 = f99(p, FSA); xline(ax, B99/1e3, '--', sprintf('99%% of the power below %.1f kHz', B99/1e3), ...
            'Color', RED, 'LabelVerticalAlignment', 'bottom');
        xlabel(ax, 'Frequency [kHz]'); ylabel(ax, 'dB'); title(ax, iff(whole, 'Average spectrum', 'Spectrum of the marked part'));
        out1 = 100*mean(abs(p) > V);
        info1.Value = {sprintf('Source: %s,  %.2f s', srcName, numel(x48)/FSA), ...
            iff(isnan(rawPk), 'Scaled to a peak of 0.9 V', sprintf('Mic peak: %.0f%% of full scale (shown as 0.9 V)', 100*rawPk)), '', ...
            iff(whole, 'Whole recording:', sprintf('Marked part: %.0f to %.0f ms', 1e3*sel)), ...
            sprintf('Voltage: %+.2f V to %+.2f V', min(p), max(p)), sprintf('Outside -A to +A: %.2f%%', out1), ...
            sprintf('99%% of the power below %.0f Hz', B99), sprintf('-> Nyquist: fs > %.0f Hz', 2*B99), ...
            'Save the 3 figures for the report.'};
    end

    function setSel(v)
        % mark a part of the recording [s]; the 5 ms window jumps to its loudest place
        if isempty(x48), return, end
        T = numel(x48)/FSA; v = sort(min(max(v, 0), T));
        if diff(v) < 0.02, v = min(v(1), T - 0.02) + [0 0.02]; end         % at least 20 ms
        sel = v; drawSel(); loudest();
        say(sprintf('Marked %.0f to %.0f ms.', 1e3*sel));
    end

    % Buttons call these functions, so they always use the present signal
    % (a handle like @() play(x48) would keep the empty x48 of the start).
    function playAll(), if ~isempty(x48), play(x48, 0); end, end
    function playSel(), if ~isempty(x48), play(selPart(), sel(1)); end, end
    function playSamples(), if ~isempty(xs), play(rebuild(ys), 0); end, end
    function playQuant(), if ~isempty(xq), play(rebuild(impulses(xq)), 0); end, end

    function play(x, tStart)
        % play x (at FSA) and move a line along the graphs; tStart = where x begins in the recording [s]
        stopPlay(); x = 0.8*x(:)/max(abs(x(:)) + eps); T = numel(x48)/FSA;
        try
            pl.ap = audioplayer(x, FSA);
            for a = [A1(1) A1(2) A2(1)]
                hold(a, 'on'); pl.h(end+1) = plot(a, tStart*[1 1], ylim(a), 'Color', iff(a == A1(2), [1 1 1], [0 0 0]), 'LineWidth', 2, ...
                    'Tag', 'playhead', 'HitTest', 'off', 'PickableParts', 'none', 'HandleVisibility', 'off'); hold(a, 'off');
            end
            pl.ap.TimerPeriod = 0.05; pl.ap.TimerFcn = @(p,~) movePlay(p, tStart, T); pl.ap.StopFcn = @(~,~) endPlay();
            startPlayer(pl.ap);
        catch e
            endPlay(); say(['Could not play: ' e.message]);
        end
    end

    function movePlay(p, tStart, T)
        if ~isvalid(fig), return, end
        t = tStart + (p.CurrentSample - 1)/FSA; k = isgraphics(pl.h); set(pl.h(k), 'XData', [t t]);
        stat.Text = sprintf('Playing: %.1f of %.1f s', t, T); drawnow limitrate;
    end

    function endPlay()
        delete(findall(fig, 'Tag', 'playhead')); pl.h = gobjects(1, 0);
    end

    function stopPlay()
        if ~isempty(pl.ap) && isvalid(pl.ap), pl.ap.StopFcn = ''; stop(pl.ap); end
        endPlay();
    end

    function selDown()
        if isempty(x48), return, end
        x1 = A1(1).CurrentPoint(1, 1); hold(A1(1), 'on'); y = ylim(A1(1)); delete(findobj(A1(1), 'Tag', 'sel'));
        h = patch(A1(1), [x1 x1 x1 x1], y([1 1 2 2]), RED, 'FaceAlpha', 0.15, 'EdgeColor', RED, 'Tag', 'sel', 'HitTest', 'off', 'PickableParts', 'none');
        hold(A1(1), 'off');
        fig.WindowButtonMotionFcn = @(~,~) set(h, 'XData', [x1 A1(1).CurrentPoint(1, 1)*[1 1] x1]);
        fig.WindowButtonUpFcn = @(~,~) selUp(x1);
    end

    function selUp(x1)
        x2 = A1(1).CurrentPoint(1, 1); fig.WindowButtonMotionFcn = ''; fig.WindowButtonUpFcn = '';
        if abs(x2 - x1) < 0.005, setSel([0 Inf]); else, setSel([x1 x2]); end     % a click without a drag clears the mark
    end

    function rangeChanged(v)
        % one voltage range for the whole lab: tab 1 and tab 4 stay the same
        spV.Value = v; spV1.Value = v; V = v; drawRecord(); chainFrom(4);
    end

% =========================================================== tab 2 logic
    function winChanged()
        winS = sscanf(ddWin.Value, '%g')*1e-3;
        if ~isempty(xa)
            slT0.Limits = [0 max(numel(xa)/Fa - winS, 1e-3)]; spT0.Limits = [0 1e3*slT0.Limits(2)];
            t0 = min(t0, slT0.Limits(2));
        end
        chainFrom(2);
    end

    function t0Changed(v)
        if isempty(xa), return, end
        t0 = min(max(v, 0), slT0.Limits(2)); slT0.Value = t0; spT0.Value = 1e3*t0; chainFrom(2);
    end

    function loudest()
        if isempty(xa), return, end
        e = movmean(x48.^2, round(0.03*FSA)); te = (0:numel(x48)-1).'/FSA;
        e(te < sel(1) + winS/2 | te > sel(2) - winS/2) = -1; [~, i] = max(e);         % only inside the marked part
        t0Changed(max(0, i/FSA - winS/2));
    end

    function drawZoom()
        ax = A2(1); cla(ax); t = (0:numel(x48)-1)/FSA;
        plot(ax, t, x48, 'Color', [0.6 0.7 0.85]); hold(ax, 'on');
        z = max(0.03, 4*winS);                                              % show the window in context
        xl = [max(0, t0 - z) min(t(end), t0 + winS + z)];
        patch(ax, [t0 t0+winS t0+winS t0], [-1 -1 1 1], RED, 'FaceAlpha', 0.15, 'EdgeColor', RED);
        xlim(ax, xl); rangeLines(ax); xlabel(ax, 'Time [s]'); ylabel(ax, 'V');
        title(ax, sprintf('The window: %g ms starting at %.1f ms (red)', winS*1e3, t0*1e3));
        [ta, va] = winAnalog(xa); ax = A2(2); cla(ax);
        plot(ax, (ta - t0)*1e3, va, 'Color', BLUE, 'LineWidth', 2); grid(ax, 'on');
        xlim(ax, [0 winS*1e3]); rangeLines(ax); xlabel(ax, 'Time in the window [ms]'); ylabel(ax, 'Amplitude [V]');
        title(ax, 'The window: an analog signal - a value at every moment');
        info2.Value = {sprintf('Window: %g ms', winS*1e3), sprintf('Start: %.1f ms', t0*1e3), ...
            sprintf('Voltage: %+.2f V to %+.2f V', min(va), max(va)), 'Choose a part where the voice is loud', ...
            '(a vowel: a, e, o).'};
    end

% =========================================================== tab 3 logic
    function chainFrom(step)
        if isempty(xa), return, end
        if step <= 3
            fs = FSLIST(strcmp(ddFs.Items, ddFs.Value)); M = Fa/fs;
            aaOn = cbAA.Value; aaOrder = str2double(ddOrd.Value); ddOrd.Enable = matlab.lang.OnOffSwitchState(aaOn);
            if aaOn, xin = butterLpf(xa, Fa, 0.45*fs, aaOrder); else, xin = xa; end
            xs = xin(1:M:end); ys = impulses(xs);
        end
        b = spB.Value; V = spV.Value; L = 2^b; D = 2*V/L;
        [kq, xq] = quant(xs, b, V);
        LK.done = false;
        drawZoom(); drawSample(); drawQuant(); fillTable(); drawLink();
    end

    function drawSample()
        if isempty(xs), return, end
        [ta, va] = winAnalog(xa); [n, tn] = winIdx();
        ax = A3(1); cla(ax);
        plot(ax, (ta - t0)*1e3, va, 'Color', GRAY, 'LineWidth', 1.5); hold(ax, 'on');
        leg = {'analog x(t)'};
        if aaOn, [~, vf] = winAnalog(xin); plot(ax, (ta - t0)*1e3, vf, '--', 'Color', GREEN, 'LineWidth', 1.2); leg{end+1} = 'after the filter'; end
        stems(ax, (tn - t0)*1e3, xs(n+1), BLUE); leg{end+1} = 'samples x[n]';
        grid(ax, 'on'); xlim(ax, [0 winS*1e3]); rangeLines(ax); xlabel(ax, 'Time in the window [ms]'); ylabel(ax, 'V');
        legend(ax, leg, 'Location', 'northeastoutside');
        title(ax, sprintf('fs = %g kHz:  Ts = %.4g µs,  %d samples in %g ms', fs/1e3, 1e6/fs, numel(n), winS*1e3));
        fmax = spanMax();
        [P0, f] = psdDb(xa, Fa); ref = max(P0);
        ax = A3(2); cla(ax);
        plot(ax, f/1e3, P0 - ref, 'Color', BLUE); hold(ax, 'on'); leg = {'original'};
        if aaOn, P1 = psdDb(xin, Fa); plot(ax, f/1e3, P1 - ref, 'Color', GREEN, 'LineWidth', 1.3); leg{end+1} = 'after the anti-aliasing filter'; end
        shade(ax, fs/2e3, fmax/1e3); xline(ax, fs/2e3, '--', 'fs/2', 'Color', RED, 'LineWidth', 1.5);
        grid(ax, 'on'); xlim(ax, [0 fmax/1e3]); ylim(ax, [-90 5]); xlabel(ax, 'Frequency [kHz]'); ylabel(ax, 'dB');
        legend(ax, leg, 'Location', 'northeast'); title(ax, 'Before sampling: everything right of fs/2 (red area) will fold back');
        Ps = psdDb(ys, Fa); ax = A3(3); cla(ax);
        plot(ax, f/1e3, P0 - ref, 'Color', [0.75 0.8 0.9]); hold(ax, 'on');
        plot(ax, f/1e3, Ps - ref, 'Color', RED);
        for kk = 1:floor(fmax/fs), xline(ax, kk*fs/1e3, ':', sprintf('%d fs', kk), 'Color', [0.3 0.3 0.3], 'LabelOrientation', 'horizontal'); end
        xline(ax, fs/2e3, '--', 'Color', RED, 'LineWidth', 1.2);
        grid(ax, 'on'); xlim(ax, [0 fmax/1e3]); ylim(ax, [-90 5]); xlabel(ax, 'Frequency [kHz]'); ylabel(ax, 'dB');
        legend(ax, {'original', 'sampled'}, 'Location', 'northeast');
        title(ax, sprintf('After sampling at %g kHz: the spectrum repeats every fs', fs/1e3));
        pa = sum(abs(fft(xa)).^2 .* (abs(fftFreq(numel(xa), Fa)) > fs/2)) / sum(abs(fft(xa)).^2);
        info3.Value = {sprintf('fs = %g kHz,  Ts = %.4g µs', fs/1e3, 1e6/fs), sprintf('fs/2 = %g kHz', fs/2e3), ...
            sprintf('Samples in the window: N = %d', numel(n)), sprintf('Power above fs/2: %.2f%%', 100*pa), ...
            ['Anti-aliasing: ' onoff(aaOn) ' ' iff(aaOn, sprintf('(order %d, %.2f kHz)', aaOrder, 0.45*fs/1e3), '')], ...
            'Listen with and without the filter.'};
    end

    function f = spanMax()
        switch ddSpan.Value
            case '0 to 4 fs', f = min(Fa/2, 4*fs);
            case '0 to 24 kHz', f = 24e3;
            otherwise, f = Fa/2;
        end
    end

% =========================================================== tab 4 logic
    function drawQuant()
        if isempty(xq), return, end
        [n, tn] = winIdx(); tw = (tn - t0)*1e3; show = cbReveal.Value || tblOk();
        ax = A4(1); cla(ax); hold(ax, 'on');
        if L <= 64, for i = 0:L, hl = yline(ax, -V + i*D, 'Color', [0.85 0.85 0.85]); hl.Annotation.LegendInformation.IconDisplayStyle = 'off'; end, end
        [ta, va] = winAnalog(xin); plot(ax, (ta - t0)*1e3, va, 'Color', GRAY, 'LineWidth', 1.5);
        plot(ax, tw, xs(n+1), 'o', 'Color', BLUE, 'MarkerFaceColor', BLUE, 'MarkerSize', 6);
        q = xq(n+1); s8 = min(8, numel(n)); if ~show, q(1:s8) = NaN; end
        stairs(ax, [tw tw(end) + 1e3/fs], [q; q(end)], 'Color', RED, 'LineWidth', 1.8);
        plot(ax, tw, q, 's', 'Color', RED, 'MarkerFaceColor', RED, 'MarkerSize', 6);
        if L <= 16
            lv = -V + ((0:L-1) + 0.5)*D;
            yticks(ax, lv); yticklabels(ax, compose('%+.3f  %s', lv.', string(dec2bin(0:L-1, b))));
        else, yticks(ax, 'auto'); yticklabels(ax, 'auto');
        end
        xlim(ax, [0 winS*1e3]); ylim(ax, [-V V]*1.02); box(ax, 'on'); xlabel(ax, 'Time in the window [ms]');
        ylabel(ax, iff(L <= 16, 'Level [V] and code', 'V'));
        legend(ax, {'analog', 'sample x[n]', 'quantized xq[n]'}, 'Location', 'northeastoutside');
        title(ax, sprintf('b = %d bits:  L = %d levels between -%.2g and +%.2g V', b, L, V, V));
        if ~show, subtitle(ax, 'The red points of your 8 table samples appear when your table is correct.', 'Color', GRAY); end
        e = xq(n+1) - xs(n+1); if ~show, e(1:s8) = NaN; end
        ax = A4(2); cla(ax); stems(ax, tw, e, RED); hold(ax, 'on');
        yline(ax, [-D/2 D/2], '--', {'-Δ/2', '+Δ/2'}, 'Color', BLUE);
        grid(ax, 'on'); xlim(ax, [0 winS*1e3]); ylim(ax, [-D D]*0.75 + [-1e-9 1e-9]);
        xlabel(ax, 'Time in the window [ms]'); ylabel(ax, 'e [V]'); title(ax, 'Quantization error: always between -Δ/2 and +Δ/2 (if no clipping)');
        [Px, f] = psdDb(xs, fs); Pe = psdDb(xq - xs, fs); ref = max(Px);
        ax = A4(3); cla(ax); plot(ax, f/1e3, Px - ref, 'Color', BLUE); hold(ax, 'on'); plot(ax, f/1e3, Pe - ref, 'Color', RED);
        grid(ax, 'on'); xlim(ax, [0 fs/2e3]); ylim(ax, [-110 5]); xlabel(ax, 'Frequency [kHz]'); ylabel(ax, 'dB');
        legend(ax, {'signal', 'quantization noise'}, 'Location', 'northeast');
        [sq, clip] = sqnr();
        title(ax, sprintf('SQNR measured %.1f dB  (6.02b + 1.76 = %.1f dB for a full-scale sine)', sq, 6.02*b + 1.76));
        Rk = fs*b/1e3; nb = numel(n)*b;
        okL.Text = ''; okD.Text = ''; okR.Text = ''; okN.Text = '';
        info4.Value = {sprintf('fs = %g kHz,  b = %d', fs/1e3, b), ...
            ['L = ' iff(show, sprintf('%d', L), '?') '     Δ = ' iff(show, sprintf('%.4g V', D), '?')], ...
            ['R = fs · b = ' iff(show, sprintf('%g kb/s', Rk), '?')], ['Bits in the window: ' iff(show, sprintf('%d', nb), '?')], ...
            sprintf('SQNR measured: %.1f dB', sq), sprintf('Clipped samples: %.2f%%', 100*clip)};
        c = string(dec2bin(kq(n+1), b)).'; taBits.Value = {sprintf('%d samples x %d bits = %d bits:', numel(n), b, nb), ...
            char(strjoin(c(1:min(end, 400)), ' '))};
        if ~show, taBits.Value = {'The bits appear when your table is correct.'}; end
    end

    function [sq, clip] = sqnr()
        e = xq - xs; sq = 10*log10(mean(xs.^2)/mean(e.^2)); clip = mean(abs(xs) > V);
    end

    function fillTable()
        if isempty(xs), return, end
        n = winIdx(); n = n(1:min(8, end));
        xr = round(xs(n+1)*100)/100;                  % the student works with 2 decimals
        [k8, q8] = quant(xr, b, V);
        tbl8.x = xr; tbl8.xq = q8; tbl8.code = cellstr(dec2bin(k8, b)); tbl8.ok = false;
        tb.Data = [num2cell((0:numel(n)-1).'), compose('%.3f', 1e3*(n.'/fs - t0)), compose('%.2f', xr), ...
            repmat({''}, numel(n), 2)];
        tb.ColumnFormat = {'numeric', 'char', 'char', 'char', 'char'};
        removeStyle(tb);
    end

    function ok = tblOk()
        ok = isfield(tbl8, 'ok') && tbl8.ok;
    end

    function checkTable()
        d = tb.Data; removeStyle(tb); good = 0; nr = size(d, 1);
        for r = 1:nr
            v = str2double(strrep(d{r, 4}, ',', '.')); okv = abs(v - tbl8.xq(r)) < 5e-4;
            okc = strcmp(strtrim(d{r, 5}), tbl8.code{r});
            addStyle(tb, uistyle('BackgroundColor', iff(okv, [0.85 0.95 0.85], [0.98 0.85 0.85])), 'cell', [r 4]);
            addStyle(tb, uistyle('BackgroundColor', iff(okc, [0.85 0.95 0.85], [0.98 0.85 0.85])), 'cell', [r 5]);
            good = good + (okv && okc);
        end
        tbl8.ok = good == nr; drawQuant();
        say(sprintf('Table: %d of %d rows correct.', good, nr));
    end

    function checkAnswers()
        if isempty(xs), return, end
        n = winIdx(); want = [L, D, fs*b/1e3, numel(n)*b];
        ef = [efL efD efR efN]; ok = [okL okD okR okN];
        for i = 1:4
            v = str2double(strrep(ef(i).Value, ',', '.')); good = abs(v - want(i)) <= 1e-3*max(1, abs(want(i)));
            ok(i).Text = iff(good, '✓', '✗'); ok(i).FontColor = iff(good, GREEN, RED);
        end
    end

% =========================================================== tab 5 logic
    function modeChanged()
        p = startsWith(ddMode.Value, 'ADALM'); spEbN0.Enable = matlab.lang.OnOffSwitchState(~p); spTxG.Enable = matlab.lang.OnOffSwitchState(p);
        if p && isempty(pluto.id), findRadio(); end
    end

    function autoFind()
        % At start-up: if a Pluto is plugged in, use it.
        if ~pluto.pkg, say('Simulation mode (no Pluto support package). Start at tab 1.'); return, end
        findRadio();
        if ~isempty(pluto.id), ddMode.Value = ddMode.Items{2}; modeChanged(); say(['ADALM-Pluto found (' pluto.id '). Tick the checklist and test the cable.']); end
    end

    function checklist()
        ready = ~isempty(pluto.id) && cbAnt.Value && cbCab.Value && cbUsb.Value;
        btnCable.Enable = matlab.lang.OnOffSwitchState(ready);
    end

    function cableTest()
        % Send 4000 known random bits (BPSK, 64 kb/s) at TX gain -20 dB and compare.
        res0.Text = 'Testing ...'; res0.FontColor = GRAY; drawnow;
        rs = RandStream('mt19937ar', 'Seed', 7); bits = randi(rs, [0 1], 4000, 1);
        Rb = 64e3; sps = 4; Fs = sps*Rb; h = rrc(ALPHA, SPAN, sps);
        sym = [zeros(GUARD, 1); 2*bits - 1; zeros(GUARD, 1)];
        up = zeros(numel(sym)*sps, 1); up(1:sps:end) = sym;
        w = conv(up, h); w = w/max(abs(w))*0.8;
        try
            r = plutoLink(w, Fs, 2*numel(w) + 1000, -20);
        catch e
            res0.Text = 'Radio error'; res0.FontColor = RED; info0.Value = {e.message}; say(['Radio error: ' e.message]); return
        end
        % find the copy of w in what came back, then compare
        N = 2^nextpow2(numel(r)); c = abs(ifft(fft(r, N).*conj(fft(w, N))));
        [~, i0] = max(c(1:numel(r) - numel(w) + 1));
        seg = r(i0:i0 + numel(w) - 1);
        [snr, g, dly, e, seg] = alignSnr(w, seg);      % seg is now aligned to w
        cab.valid = true; cab.dly = dly;
        y = conv(seg*exp(-1j*angle(g)), h); y = y(numel(h):sps:end); y = y(GUARD + (1:numel(bits)));
        nerr = sum((real(y) > 0) ~= bits); lvl = 20*log10(rms(r) + eps);
        % spectrum
        B0 = (1 + ALPHA)*Rb; ax = A0(2); cla(ax); hold(ax, 'on');
        [Pt, f] = perDb(w, Fs, 31); Pr = perDb(seg, Fs, 31); Pe = perDb(e, Fs, 31); ref = max(Pr);
        plot(ax, f/1e3, Pt - max(Pt), 'Color', BLUE); plot(ax, f/1e3, Pr - ref, 'Color', RED);
        plot(ax, f/1e3, Pe - ref, 'Color', ORANGE, 'LineWidth', 1.3);
        inb = abs(f) < 0.5*B0; top = 10*log10(mean(10.^(Pr(inb)/10))) - ref; err = 10*log10(mean(10.^(Pe(inb)/10))) - ref; xa0 = 0.4*B0/1e3;
        annotation_arrow(ax, xa0, top, err, sprintf('SNR %.1f dB', snr));
        cab.top = top; cab.err = err; cab.snr = snr;
        B = (1 + ALPHA)*Rb; xline(ax, [-B B]/2e3, '--', 'Color', GREEN);
        hold(ax, 'off'); grid(ax, 'on'); xlim(ax, [-Fs Fs]/2e3); ylim(ax, [-70 5]);
        xlabel(ax, 'Frequency offset from the carrier [kHz]'); ylabel(ax, 'dB');
        legend(ax, {'sent', 'received', 'error'}, 'Location', 'southwest');
        title(ax, sprintf('Cable test: SNR %.1f dB,  %d bit errors of %d', snr, nerr, numel(bits)));
        info0.Value = {sprintf('Sent %d known bits, 64 kb/s, TX gain -20 dB', numel(bits)), ...
            sprintf('Carrier %g MHz', spFc.Value), sprintf('SNR of what came back: %.1f dB', snr), ...
            sprintf('Bit errors: %d of %d', nerr, numel(bits)), sprintf('Level at the receiver: %.0f dBFS', lvl)};
        if nerr == 0 && snr > 10
            pluto.cableOK = true; res0.Text = 'Cable OK - go to tab 1'; res0.FontColor = GREEN;
            say('Cable OK. The Pluto is ready. Go to tab 1.');
        elseif snr < 3
            pluto.cableOK = false; res0.Text = 'No signal through the cable'; res0.FontColor = RED;
            info0.Value = [info0.Value; {''; 'Almost nothing came back: are the antennas'; 'still on? Connect a cable from TX to RX.'}];
            say('No signal: check the cable from TX to RX.');
        else
            pluto.cableOK = false; res0.Text = 'Weak signal - check the cable'; res0.FontColor = ORANGE;
            info0.Value = [info0.Value; {''; 'The signal is weak: check that both SMA'; 'connectors are tight.'}];
            say('Weak signal: check the cable.');
        end
    end

    function findRadio()
        if ~pluto.pkg
            lamp.Color = RED; lamp0.Color = RED; say('No Pluto support package: install "Communications Toolbox Support Package for ADALM-PLUTO Radio".');
            return
        end
        try
            say('Looking for an ADALM-Pluto ...'); r = findPlutoRadio;
        catch e
            r = []; say(['findPlutoRadio: ' e.message]);
        end
        if isempty(r)
            pluto.id = ''; lamp.Color = RED; lamp0.Color = RED; say('No radio found. Check the USB cable and LED1, or use Simulation.');
            info0.Value = {'No radio found.', 'Check the USB cable (a data cable, not', 'charge-only) and that the LED blinks.', 'Without a radio, tab 5 runs in simulation.'};
        else
            pluto.id = r(1).RadioID; pluto.serial = r(1).SerialNum; lamp.Color = GREEN; lamp0.Color = GREEN;
            try
                say('Reading the radio ...'); rxi = sdrrx('Pluto', 'RadioID', pluto.id); I = info(rxi); release(rxi);
            catch
                I = struct();
            end
            I.RadioID = pluto.id; I.SerialNum = r(1).SerialNum; tbSet.Data = plutoSettings(I, tbSet.Data);
            say(sprintf('Found ADALM-Pluto %s (serial %s).', r(1).RadioID, r(1).SerialNum));
            info0.Value = {sprintf('Radio found: ADALM-Pluto at %s', r(1).RadioID), ['Serial: ' r(1).SerialNum], '', ...
                'Now tick the checklist and press', 'Test the cable.'};
            checklist();
        end
    end

    function runLink()
        if isempty(xq), uialert(fig, 'First record and quantize (tabs 1 to 4).', 'Nothing to send'); return, end
        usePl = startsWith(ddMode.Value, 'ADALM');
        if usePl && isempty(pluto.id), findRadio(); if isempty(pluto.id), return, end, end
        if usePl && ~pluto.cableOK
            msg = 'First pass the cable test in tab 0. The Pluto sends only through the cable.';
            if strcmp(fig.Visible, 'on'), uialert(fig, msg, 'Test the cable first'); else, disp(msg); end
            say(msg); return
        end
        nS = min(numel(xq), round(spSec.Value*fs));
        bits = reshape((dec2bin(kq(1:nS), b) - '0').', [], 1);
        Rb = fs*b; sps = 4; while sps*Rb < 70e3, sps = 2*sps; end          % Pluto needs >= 65 kS/s
        Fs = sps*Rb; h = rrc(ALPHA, SPAN, sps);
        hdr = [dec2bin(numel(bits), 24) dec2bin(b - 1, 4) dec2bin(find(FSLIST == fs) - 1, 4)] - '0';
        sym = [zeros(GUARD, 1); PRE; 2*repmat(hdr.', 3, 1) - 1; 2*bits - 1; zeros(GUARD, 1)];
        up = zeros(numel(sym)*sps, 1); up(1:sps:end) = sym;
        wave = conv(up, h); wave = wave/max(abs(wave))*0.8;
        say(sprintf('Sending %d bits at %g kb/s (%d samples per bit, %g kS/s) ...', numel(bits), Rb/1e3, sps, Fs/1e3)); drawnow;
        try
            if usePl, r = plutoLink(wave, Fs, 2*numel(wave) + 4*sps*numel(PRE));
            else, r = simChannel(wave, Fs, sps, spEbN0.Value, numel(sym) - 2*GUARD); end
        catch e
            if strcmp(fig.Visible, 'on'), uialert(fig, e.message, 'Link failed'); else, disp(getReport(e)); end
            say(['Link failed: ' e.message]); return
        end
        res = receive(r, Fs, sps, h, numel(sym) - 2*GUARD);
        if ~res.ok, if strcmp(fig.Visible, 'on'), uialert(fig, res.msg, 'No frame found'); else, disp(res.msg); end, say(res.msg); return, end
        LK = res; LK.done = true; LK.bits = bits; LK.Fs = Fs; LK.sps = sps; LK.Rb = Rb; LK.wave = wave; LK.rxRaw = r;
        LK.nS = nS; LK.usePl = usePl;
        nb = min(numel(res.bits), numel(bits)); LK.nerr = sum(res.bits(1:nb) ~= bits(1:nb)) + (numel(bits) - nb);
        rb = [res.bits(1:nb); zeros(numel(bits) - nb, 1)];
        kr = bin2dec(char(reshape(rb, b, []).' + '0')); LK.kr = kr; LK.xr = -V + (kr + 0.5)*D;
        LK.sampErr = sum(kr ~= kq(1:nS));
        drawLink(); say(sprintf('Done: %d bit errors out of %d (BER %.2g).', LK.nerr, numel(bits), LK.nerr/numel(bits)));
    end

    function r = simChannel(wave, Fs, sps, ebn0, nsym)
        Eb = sum(abs(wave).^2)/nsym;                                       % energy per bit (1 bit per symbol)
        N0 = Eb/10^(ebn0/10);
        n = numel(wave); off = randi(n);
        r = [wave; wave; wave]; r = r(off:off + 2*n + 4*sps*numel(PRE) - 1);  % transmitRepeat-like capture
        t = (0:numel(r)-1).'/Fs;
        r = r.*exp(1j*(2*pi*150*t + 2*pi*rand)) + sqrt(N0/2)*(randn(size(r)) + 1j*randn(size(r)));
    end

    function r = plutoLink(wave, Fs, ncap, txg)
        if nargin < 4, txg = spTxG.Value; end
        id = pluto.id; SPF = 2^16; K = ceil(ncap/SPF);
        tx = sdrtx('Pluto', 'RadioID', id, 'CenterFrequency', spFc.Value*1e6, 'BasebandSampleRate', Fs, 'Gain', txg);
        rx = sdrrx('Pluto', 'RadioID', id, 'CenterFrequency', spFc.Value*1e6, 'BasebandSampleRate', Fs, ...
            'SamplesPerFrame', SPF, 'OutputDataType', 'double', 'GainSource', 'AGC Slow Attack', ...
            'EnableBurstMode', true, 'NumFramesInBurst', K);
        c = onCleanup(@() cellfun(@release, {rx, tx}));                    % always stop the transmitter
        transmitRepeat(tx, complex(wave)); pause(0.5);                       % Pluto wants I/Q (complex)
        for i = 1:K, rx(); end                                              % let the AGC settle
        r = zeros(K*SPF, 1); lost = false;
        for i = 1:K, [d, ~, ov] = rx(); r((i-1)*SPF + (1:SPF)) = d; lost = lost || (ov && i > 1); end   % a burst is contiguous
        if lost, say('Warning: samples were lost (overflow). Try again.'); end
    end

    function res = receive(r, Fs, sps, h, nFrameSym)
        res = struct('ok', false, 'msg', '');
        r = r(:) - mean(r);
        % 1. coarse frequency offset: BPSK squared has a line at 2 df
        N = 2^nextpow2(numel(r)); Z = abs(fftshift(fft(r.^2, N))); fz = (-N/2:N/2-1).'*Fs/N;
        m = abs(fz) < Fs/4; [pk, i] = max(Z.*m); df = 0;
        if pk > 8*median(Z(m)), df = fz(i)/2; end
        r = r.*exp(-1j*2*pi*df*(0:numel(r)-1).'/Fs);
        % 2. matched filter and timing phase (max energy)
        y = conv(r, h); E = zeros(sps, 1);
        for p = 1:sps, E(p) = mean(abs(y(p:sps:end)).^2); end
        [~, p] = max(E); s = y(p:sps:end);
        % 3. frame start: correlate with the preamble
        c = conv(s, flipud(PRE)); c = c(numel(PRE):end);
        lim = numel(s) - nFrameSym + 1;
        if lim < 1, res.msg = 'The capture is shorter than one frame.'; return, end
        [cm, i0] = max(abs(c(1:lim)));
        if cm < 0.5*numel(PRE)*sqrt(mean(abs(s).^2)), res.msg = 'No preamble found: is the radio sending? Check cable and gain.'; return, end
        f = s(i0:i0 + nFrameSym - 1); th0 = angle(c(i0));
        % 4. phase: preamble, then follow it in blocks of 256 symbols
        nb = ceil(numel(f)/256); ph = zeros(nb, 1);
        for k = 1:nb, seg = f((k-1)*256 + 1:min(k*256, end)); ph(k) = angle(sum(seg.^2))/2; end
        ph = unwrap(2*ph)/2; ph = ph + pi*round((th0 - ph(1))/pi);
        ph = repelem(ph, 256, 1); f = f.*exp(-1j*ph(1:numel(f)));
        f = f/mean(abs(real(f)));
        d = real(f) > 0; np = numel(PRE);
        hb = reshape(d(np + (1:96)), 32, 3); hdr = sum(hb, 2) >= 2;
        nbits = bin2dec(char(hdr(1:24).' + '0'));
        res.hdrB = bin2dec(char(hdr(25:28).' + '0')) + 1; res.hdrFs = FSLIST(min(9, bin2dec(char(hdr(29:32).' + '0')) + 1));
        pay = f(np + 96 + (1:min(nbits, numel(f) - np - 96)));
        res.ok = true; res.bits = double(real(pay) > 0); res.sym = pay; res.df = df;
        mu = mean(abs(real(pay))); res.ebn0 = 10*log10(mu^2/(var(abs(real(pay))) + var(imag(pay))));
    end

    function drawLink()
        for ax = A5.', cla(ax); end
        if ~LK.done
            info5.Value = {'Press "Send and receive".', '', 'Simulation: choose Eb/N0.', 'Pluto: connect TX -> RX', 'with the cable FIRST, then send.'};
            return
        end
        [Pt, f] = psdDb(LK.wave, LK.Fs, true); [Pr, fr] = psdDb(LK.rxRaw, LK.Fs, true); Bw = (1 + ALPHA)*LK.Rb;
        ax = A5(1); plot(ax, f/1e3, Pt - max(Pt), 'Color', BLUE); hold(ax, 'on'); plot(ax, fr/1e3, Pr - max(Pr), 'Color', RED);
        xline(ax, [-Bw/2 Bw/2]/1e3, '--', {'-B/2', '+B/2'}, 'Color', GREEN);
        grid(ax, 'on'); xlim(ax, [-1 1]*LK.Fs/2e3); ylim(ax, [-70 5]); xlabel(ax, 'Frequency offset from the carrier [kHz]'); ylabel(ax, 'dB');
        legend(ax, {'sent', 'received'}, 'Location', 'southwest');
        title(ax, sprintf('B = (1 + α) R = %.3g kHz  (R = %g kb/s, α = %.2f)', Bw/1e3, LK.Rb/1e3, ALPHA));
        nb = min(numel(LK.bits), numel(LK.bits)); s = LK.sym(1:min(end, nb)); tru = LK.bits(1:numel(s));
        i = randperm(numel(s), min(4000, numel(s))); bad = (real(s(i)) > 0) ~= tru(i);
        ax = A5(2); plot(ax, real(s(i(~bad))), imag(s(i(~bad))), '.', 'Color', BLUE); hold(ax, 'on');
        plot(ax, real(s(i(bad))), imag(s(i(bad))), 'x', 'Color', RED, 'LineWidth', 1.5, 'MarkerSize', 8);
        xline(ax, 0, '--k'); axis(ax, 'equal'); m = max(2, 1.1*max(abs(s(i)))); xlim(ax, [-m m]); ylim(ax, [-m m]*0.75);
        grid(ax, 'on'); xlabel(ax, 'I'); ylabel(ax, 'Q');
        title(ax, sprintf('%d bit errors of %d:  BER = %.2g', LK.nerr, numel(LK.bits), LK.nerr/numel(LK.bits)));
        [n, tn] = winIdx(); n = n(n < LK.nS); tw = (tn(1:numel(n)) - t0)*1e3;
        ax = A5(3);
        if isempty(n)
            title(ax, 'The window is outside the part that was sent - send more seconds.');
        else
            stairs(ax, [tw tw(end) + 1e3/fs], [xq(n+1); xq(n(end)+1)], 'Color', BLUE, 'LineWidth', 2); hold(ax, 'on');
            stairs(ax, [tw tw(end) + 1e3/fs], [LK.xr(n+1); LK.xr(n(end)+1)], '--', 'Color', RED, 'LineWidth', 2);
            bad = find(LK.kr(n+1) ~= kq(n+1)); plot(ax, tw(bad), LK.xr(n(bad)+1), 'o', 'Color', RED, 'MarkerSize', 10, 'LineWidth', 1.5);
            grid(ax, 'on'); xlim(ax, [0 winS*1e3]); ylim(ax, [-V V]*1.05); xlabel(ax, 'Time in the window [ms]'); ylabel(ax, 'V');
            legend(ax, {'sent xq[n]', 'received'}, 'Location', 'northeastoutside');
            title(ax, sprintf('Samples with an error in the window: %d of %d', numel(bad), numel(n)));
        end
        sq = 10*log10(mean(xs(1:LK.nS).^2)/mean((LK.xr - xs(1:LK.nS)).^2));
        info5.Value = {iff(LK.usePl, sprintf('ADALM-Pluto %s, %g MHz, TX gain %g dB', pluto.id, spFc.Value, spTxG.Value), ...
            sprintf('Simulation, Eb/N0 = %g dB', spEbN0.Value)), ...
            sprintf('Sent: %d bits, R = %g kb/s, B = %.3g kHz', numel(LK.bits), LK.Rb/1e3, (1+ALPHA)*LK.Rb/1e3), ...
            sprintf('Bit errors: %d   BER = %.2g', LK.nerr, LK.nerr/numel(LK.bits)), ...
            sprintf('Wrong samples: %d of %d', LK.sampErr, LK.nS), ...
            sprintf('Eb/N0 estimated from the symbols: %.1f dB', LK.ebn0), ...
            sprintf('Frequency offset corrected: %.0f Hz', LK.df), ...
            sprintf('SQNR after the link: %.1f dB', sq), ...
            sprintf('Header read: b = %d, fs = %g kHz', LK.hdrB, LK.hdrFs/1e3)};
    end

    function playRx()
        if ~LK.done, return, end
        play(rebuild(impulses([LK.xr; zeros(numel(xq) - LK.nS, 1)])), 0);
    end

% ========================================================= shared helpers
    function [n, tn] = winIdx()
        n = ceil(t0*fs - 1e-9):ceil((t0 + winS)*fs - 1e-9) - 1; n = n(n < numel(xs)); tn = n/fs;
    end

    function [ta, va] = winAnalog(v)
        i = floor(t0*Fa) + 1:min(numel(v), ceil((t0 + winS)*Fa) + 1); ta = (i - 1)/Fa; va = v(i);
    end

    function y = impulses(v)
        y = zeros(numel(v)*M, 1); y(1:M:end) = v*M;        % area M: the baseband copy keeps its level
    end

    function y = rebuild(yi)
        if isempty(yi), y = []; return, end
        y = butterLpf(yi, Fa, min(0.48*fs, 22e3), 8); y = y(1:Fa/FSA:end);
    end

    function clearAll()
        for ax = [A1; A2; A3; A4; A5].', cla(ax); end
        tb.Data = {}; taBits.Value = {''};
        info1.Value = {'1. Choose the source.', '2. Press Record (or Load).', '3. Look at the time and the', '    spectrogram, and listen.'};
        drawLink();
    end

    function say(s), stat.Text = s; drawnow limitrate; end

    function pickDir()
        d = uigetdir(lastDir, 'Folder for the report figures'); if ~isequal(d, 0), lastDir = d; say(['Figures go to ' d]); end
    end

    function saveBtn(P, k)
        uibutton(P, 'Text', 'Save the figures of this step', 'ButtonPushedFcn', @(~,~) saveTab(k));
    end

    function files = saveTab(k)
        names = {{'1a_time', '1b_spectrogram', '1c_spectrum'}, {'2a_window_place', '2b_window'}, ...
            {'3a_samples', '3b_spectrum_before', '3c_spectrum_after'}, {'4a_quantization', '4b_error', '4c_noise_spectrum'}, ...
            {'5a_link_spectrum', '5b_constellation', '5c_sent_received'}};
        AX = {A1, A2, A3, A4, A5}; files = {};
        tag = sprintf('fs%gk_b%d', fs/1e3, b);
        for i = 1:numel(AX{k})
            if isempty(AX{k}(i).Children), continue, end
            fn = fullfile(lastDir, sprintf('fig%s_%s.png', names{k}{i}, tag));
            exportgraphics(AX{k}(i), fn, 'Resolution', 200); files{end+1} = fn; %#ok<AGROW>
        end
        say(sprintf('Saved %d figures in %s', numel(files), lastDir));
    end

    function fn = saveCable()
        fn = '';
        if ~cab.valid || isempty(A0(2).Children), say('No cable test yet: press Test the cable first.'); return, end
        fn = fullfile(lastDir, 'fig0_cable_test.png'); exportgraphics(A0(2), fn, 'Resolution', 200);
        say(['Saved the cable-test graph: ' fn]);
    end

    function saveAll()
        if isempty(xq), say('Nothing to save yet.'); return, end
        files = {}; for k = 1:5, files = [files saveTab(k)]; end %#ok<AGROW>
        if cab.valid, fc = saveCable(); if ~isempty(fc), files{end+1} = fc; end, end
        d = tb.Data; tag = sprintf('fs%gk_b%d', fs/1e3, b);
        if ~isempty(d)
            T = cell2table(d, 'VariableNames', {'n', 't_ms', 'x_V', 'xq_V', 'code'});
            writetable(T, fullfile(lastDir, sprintf('table_%s.csv', tag)));
        end
        [sq, clip] = sqnr(); fid = fopen(fullfile(lastDir, sprintf('summary_%s.txt', tag)), 'w');
        fprintf(fid, 'Source: %s\nWindow: %g ms at %.1f ms\nfs = %g Hz, Ts = %g us, anti-aliasing %s\n', ...
            srcName, winS*1e3, t0*1e3, fs, 1e6/fs, onoff(aaOn));
        fprintf(fid, 'b = %d, L = %d, A = %g V, step = %g V\nR = %g kb/s, bits in window = %d\nSQNR = %.2f dB (theory %.2f), clipped %.2f%%\n', ...
            b, L, V, D, fs*b/1e3, numel(winIdx())*b, sq, 6.02*b + 1.76, 100*clip);
        if LK.done, fprintf(fid, 'Link: %s\nbits %d, errors %d, BER %.3g, wrong samples %d, Eb/N0 est %.1f dB\n', ...
                iff(LK.usePl, 'ADALM-Pluto', sprintf('simulation %g dB', spEbN0.Value)), numel(LK.bits), LK.nerr, ...
                LK.nerr/numel(LK.bits), LK.sampErr, LK.ebn0); end
        fclose(fid);
        say(sprintf('Saved %d figures, the table and a summary in %s', numel(files), lastDir));
    end

    function onClose(~, ~)
        stopPlay();
        delete(fig);
    end

% ================================================================ selftest
    function o = runSelftest()
        o = struct(); od = fullfile(HERE, 'selftest'); if ~exist(od, 'dir'), mkdir(od); end
        lastDir = od; shots = {};
        ddSrc.Value = 'Demo voice'; srcChanged(); getSource();
        ddFs.Value = '8 kHz'; spB.Value = 3; chainFrom(3);
        shots{end+1} = shot(1, 'gui_1_record'); shots{end+1} = shot(2, 'gui_2_zoom'); shots{end+1} = shot(3, 'gui_3_sample');
        % fill the table like a student, with one mistake, then fix it
        setSel([0.4 0.7]); o.selT0 = t0; rangeChanged(0.5); o.selClip = mean(abs(xs) > V); shots{end+1} = shot(1, 'gui_1_marked'); shots{end+1} = shot(2, 'gui_2_marked');
        rangeChanged(1); setSel([0 Inf]);
        d = tb.Data; for r = 1:size(d, 1), d{r, 4} = sprintf('%.3f', tbl8.xq(r)); d{r, 5} = tbl8.code{r}; end
        d{3, 5} = '111'; tb.Data = d; checkTable(); o.tableWithMistake = tbl8.ok;
        efL.Value = '8'; efD.Value = '0.25'; efR.Value = '24'; efN.Value = '7'; checkAnswers();
        shots{end+1} = shot(4, 'gui_4_quantize_student');
        d{3, 5} = tbl8.code{3}; tb.Data = d; checkTable(); o.tableCorrect = tbl8.ok;
        shots{end+1} = shot(4, 'gui_4_quantize');
        [o.sqnr3, ~] = sqnr();
        spEbN0.Value = 12; runLink(); o.ber12 = LK.nerr/numel(LK.bits); o.df12 = LK.df; shots{end+1} = shot(5, 'gui_5_link_12dB');
        spEbN0.Value = 3; runLink(); o.ber3 = LK.nerr/numel(LK.bits); shots{end+1} = shot(5, 'gui_5_link_3dB');
        spB.Value = 8; chainFrom(4); [o.sqnr8, ~] = sqnr(); spEbN0.Value = 12; runLink(); o.ber8 = LK.nerr/numel(LK.bits);
        o.hdr = [LK.hdrB LK.hdrFs];
        % aliasing: a 3 kHz tone sampled at 4 kHz, with and without the filter
        ddSrc.Value = 'Test tone'; srcChanged(); spTone.Value = 3000; getSource(); ddFs.Value = '4 kHz'; spB.Value = 8;
        cbAA.Value = false; chainFrom(3); shots{end+1} = shot(3, 'gui_3_alias_tone_noAA');
        [P, f] = psdDb(xs, fs); [~, i] = max(P); o.aliasPeakHz = f(i);
        cbAA.Value = true; chainFrom(3); shots{end+1} = shot(3, 'gui_3_alias_tone_AA'); o.aaPower = mean(xs.^2)/0.405;
        o.figs = saveTab(3); o.shots = shots;
        delete(fig);
    end

    function o = runPlutoTest()
        % The real radio: demo voice, 8 kHz, 8 bits, TX -> cable -> RX, several TX gains.
        od = fullfile(HERE, 'plutotest'); if ~exist(od, 'dir'), mkdir(od); end
        lastDir = od; findRadio(); o = struct('id', pluto.id, 'gain', [], 'ber', [], 'ebn0', [], 'df', []);
        if isempty(pluto.id), delete(fig); return, end
        ddMode.Value = ddMode.Items{2}; modeChanged();
        cbAnt.Value = true; cbCab.Value = true; cbUsb.Value = true; checklist();
        if strcmpi(cmd, 'cablerepeat')    % only the cable test, 5 times
            o.snr = zeros(1, 5); o.nerr = zeros(1, 5); o.gap = zeros(1, 5); o.dly = zeros(1, 5);
            for q = 1:5
                cableTest(); o.snr(q) = cab.snr; o.gap = [o.gap(1:q-1) cab.top - cab.err o.gap(q+1:end)]; o.dly(q) = cab.dly;
                o.nerr(q) = sscanf(info0.Value{4}, 'Bit errors: %d');
                shot(0, sprintf('pluto_0_connect_run%d', q)); copyfile(saveCable(), fullfile(lastDir, sprintf('fig0_cable_test_run%d.png', q))); pause(1);
            end
            delete(fig); return
        end
        cableTest(); shot(0, 'pluto_0_connect');
        o.cableOK = pluto.cableOK; o.cableInfo = info0.Value;
        if ~pluto.cableOK, delete(fig); return, end
        ddSrc.Value = 'Demo voice'; srcChanged(); getSource();
        ddFs.Value = '8 kHz'; spB.Value = 8; chainFrom(3); spSec.Value = 2;
        for g = [-20 -40 -60 -70]
            spTxG.Value = g; LK.done = false; runLink();
            if isfield(LK, 'done') && LK.done
                o.gain(end+1) = g; o.ber(end+1) = LK.nerr/numel(LK.bits); o.ebn0(end+1) = LK.ebn0; o.df(end+1) = LK.df;
                shot(5, sprintf('pluto_gain%d', -g));
            else
                o.gain(end+1) = g; o.ber(end+1) = NaN; o.ebn0(end+1) = NaN; o.df(end+1) = NaN; o.msg{numel(o.gain)} = stat.Text;
            end
        end
        delete(fig);
    end

    function fn = shot(k, name)
        TG.SelectedTab = TG.Children(k + 1); drawnow;
        fn = fullfile(lastDir, [name '.png']);
        try, exportapp(fig, fn); catch e, fn = ['exportapp failed: ' e.message]; end
    end
end

% ======================================================== local functions
function [P, A] = tabLayout(T, nAx)
g = uigridlayout(T, [1 2]); g.ColumnWidth = {300, '1x'}; g.Padding = [6 6 6 6];
P = ctrlPanel(g);
ga = uigridlayout(g, [nAx 1]); ga.Padding = [0 0 0 0];
A = gobjects(nAx, 1); for i = 1:nAx, A(i) = uiaxes(ga); end
end

function P = ctrlPanel(g)
P = uigridlayout(g, [24 1]); P.RowHeight = repmat({'fit'}, 1, 24); P.RowSpacing = 6; P.Padding = [6 6 6 6];
P.Scrollable = 'on'; P.BackgroundColor = [0.95 0.96 0.98];
end

function l = lbl(P, s)
l = uilabel(P, 'Text', s, 'FontWeight', 'bold', 'FontSize', 13);
end

function t = infoBox(P, n)
t = uitextarea(P, 'Editable', 'off', 'FontSize', 13, 'Value', repmat({''}, n, 1));
P.RowHeight{t.Layout.Row} = 20*n + 12;
end

function [ef, ok] = ansRow(g, s)
uilabel(g, 'Text', s); ef = uieditfield(g, 'text', 'BackgroundColor', [1 0.97 0.84]);
ok = uilabel(g, 'Text', '', 'FontSize', 16, 'FontWeight', 'bold');
end

function titles(A, s)
for i = 1:numel(A)
    title(A(i), s{i}); A(i).FontSize = 12; A(i).Box = 'on';
    A(i).Toolbar.Visible = 'on';
end
end

function stems(ax, t, v, c)
if numel(t) > 400, plot(ax, t, v, '.', 'Color', c); return, end
t = t(:); v = v(:);
plot(ax, [t t nan(size(t))].', [zeros(size(v)) v nan(size(v))].', '-', 'Color', c);
hold(ax, 'on'); plot(ax, t, v, 'o', 'Color', c, 'MarkerFaceColor', c, 'MarkerSize', 5);
end

function shade(ax, a, bnd)
if bnd > a, p = patch(ax, [a bnd bnd a], [-200 -200 50 50], [0.82 0.2 0.18], 'FaceAlpha', 0.07, 'EdgeColor', 'none'); p.Annotation.LegendInformation.IconDisplayStyle = 'off'; end
end

function [k, q] = quant(x, b, V)
% Uniform mid-rise quantizer on -V..V with 2^b levels; codes 0..2^b-1.
L = 2^b; D = 2*V/L;
k = min(max(floor((x + V)/D), 0), L - 1); q = -V + (k + 0.5)*D;
end

function y = butterLpf(x, Fs, fc, N)
% Analog Butterworth low-pass of order N (magnitude and phase), applied with the FFT.
n = numel(x); f = fftFreq(n, Fs); s = 1j*f/fc;
pk = exp(1j*pi*(2*(1:N) + N - 1)/(2*N));
H = 1./prod(s - pk, 2); H = H/abs(1/prod(-pk));
y = real(ifft(fft(x(:)).*H));
end

function f = fftFreq(n, Fs)
f = (0:n-1).'/n*Fs; f(f >= Fs/2) = f(f >= Fs/2) - Fs;
end

function h = rrc(a, span, sps)
% Root raised cosine, unit energy.
t = (-span*sps/2:span*sps/2).'/sps; h = zeros(size(t));
for i = 1:numel(t)
    ti = t(i);
    if abs(ti) < 1e-12, h(i) = 1 - a + 4*a/pi;
    elseif abs(abs(4*a*ti) - 1) < 1e-9
        h(i) = a/sqrt(2)*((1 + 2/pi)*sin(pi/(4*a)) + (1 - 2/pi)*cos(pi/(4*a)));
    else
        h(i) = (sin(pi*ti*(1 - a)) + 4*a*ti.*cos(pi*ti*(1 + a)))./(pi*ti.*(1 - (4*a*ti).^2));
    end
end
h = h/sqrt(sum(h.^2));
end

function [snr, g, d, e, segc] = alignSnr(w, seg)
% seg: received copy, already aligned to a whole sample. Find the leftover delay d
% (|d| < 0.6 sample), then the gain g and the error e. segc = seg with the delay undone.
w = w(:); seg = seg(:); n = numel(w); f = [0:ceil(n/2)-1, -floor(n/2):-1].'/n; W = fft(w);
dl = @(d) real(ifft(W.*exp(-2j*pi*f*d)));
cost = @(d) -abs(dl(d)'*seg)^2/(dl(d)'*dl(d));
ds = -0.6:0.05:0.6; c = arrayfun(cost, ds); [~, k] = min(c);
d = fminbnd(cost, ds(max(k-1, 1)), ds(min(k+1, numel(ds))), optimset('TolX', 1e-4));
wd = dl(d); g = (wd'*seg)/(wd'*wd); e = seg - g*wd;
snr = 10*log10(sum(abs(g*wd).^2)/sum(abs(e).^2));
segc = ifft(fft(seg).*exp(2j*pi*f*d));
end

function [P, f] = perDb(x, fs, n)
% one periodogram of the whole record (no windowing: the power adds up exactly), smoothed over n bins
x = x(:); N = numel(x); S = fftshift(abs(fft(x)).^2)/N; P = 10*log10(conv(S, ones(n, 1)/n, 'same') + 1e-20);
f = ((0:N-1).' - floor(N/2))*fs/N;
end

function Ps = smoothDb(P, n)
% moving average of the power (not of the dB values), n bins
Ps = 10*log10(conv(10.^(P/10), ones(n, 1)/n, 'same') + 1e-20);
end

function annotation_arrow(ax, x, y1, y2, txt)
% small double arrow between two levels [dB] at frequency x [kHz], with a label
plot(ax, [x x], [y2 y1], '-', 'Color', [0.2 0.2 0.2], 'LineWidth', 1.2, 'HandleVisibility', 'off');
plot(ax, x, y1, 'v', 'Color', [0.2 0.2 0.2], 'MarkerFaceColor', [0.2 0.2 0.2], 'MarkerSize', 5, 'HandleVisibility', 'off');
plot(ax, x, y2, '^', 'Color', [0.2 0.2 0.2], 'MarkerFaceColor', [0.2 0.2 0.2], 'MarkerSize', 5, 'HandleVisibility', 'off');
text(ax, x + 0.8, (y1 + y2)/2, txt, 'FontName', 'Times New Roman', 'FontSize', 12, 'FontWeight', 'bold', 'Color', [0.2 0.2 0.2], ...
    'BackgroundColor', 'w', 'Margin', 1);
end

function o = snrCalcTest()
% pure calculation, no radio: known w, delays 0..0.5 sample, known noise
rs = RandStream('mt19937ar', 'Seed', 3); bits = randi(rs, [0 1], 4000, 1); sps = 4;
h = rrc(0.35, 8, sps); up = zeros((4000 + 128)*sps, 1); up(64*sps + (1:sps:4000*sps)) = 2*bits - 1;
w = conv(up, h); w = w/max(abs(w))*0.8; n = numel(w); f = [0:ceil(n/2)-1, -floor(n/2):-1].'/n;
o = []; for snrK = [12 20 30], for d = [0 0.1 0.25 0.4 0.5]
    wd = real(ifft(fft(w).*exp(-2j*pi*f*d))); sg = 0.7*exp(0.6j)*wd;
    nz = randn(rs, n, 1) + 1j*randn(rs, n, 1); nz = nz/norm(nz)*norm(sg)/10^(snrK/20);
    seg = sg + nz; [snr, ~, dh] = alignSnr(w, seg); trueSnr = 10*log10(sum(abs(sg).^2)/sum(abs(nz).^2));
    o(end+1, :) = [snrK d dh snr snr - trueSnr]; %#ok<AGROW>
end, end
% pure 0.5-sample delay, no noise: old method gives ~12 dB, new one a high value
wd = real(ifft(fft(w).*exp(-2j*pi*f*0.5))); [snr0, ~, dh] = alignSnr(w, wd*(0.5 + 0.2j));
fprintf('snrK  d_true  d_est  snr_est  err_dB\n'); fprintf('%4d %6.2f %6.3f %7.2f %6.2f\n', o.');
g = (w'*wd)/(w'*w); old = 10*log10(sum(abs(g*w).^2)/sum(abs(wd - g*w).^2));
fprintf('noise-free 0.5 sample: new %.1f dB (d=%.3f), old whole-sample method %.1f dB\n', snr0, dh, old);
o = struct('table', o, 'maxerr', max(abs(o(:, 5))), 'noiseFree05', snr0, 'old05', old);
end

function [P, f] = psdDb(x, fs, centered)
% Averaged spectrum in dB (Hann, 50% overlap). centered = two-sided, for complex signals.
if nargin < 3, centered = false; end
x = x(:); N = min(8192, 2^floor(log2(numel(x))));
w = 0.5 - 0.5*cos(2*pi*(0:N-1).'/N); hop = N/2; nS = max(1, floor((numel(x) - N)/hop) + 1);
S = zeros(N, 1);
for k = 1:nS, X = fft(x((k-1)*hop + (1:N)).*w); S = S + abs(X).^2; end
S = S/nS;
if centered, P = 10*log10(fftshift(S) + 1e-20); f = (-N/2:N/2-1).'*fs/N;
else, P = 10*log10(S(1:N/2+1) + 1e-20); f = (0:N/2).'*fs/N; end
end

function fm = f99(x, fs)
[P, f] = psdDb(x, fs); p = 10.^(P/10); p(f < 80) = 0; c = cumsum(p)/sum(p); fm = f(find(c >= 0.99, 1));
end

function stftImg(ax, x, fs, N, hop, rng)
w = 0.5 - 0.5*cos(2*pi*(0:N-1).'/N); nF = floor((numel(x) - N)/hop) + 1; S = zeros(N/2+1, nF);
for k = 1:nF, X = fft(x((k-1)*hop + (1:N)).*w); S(:, k) = 20*log10(abs(X(1:N/2+1)) + 1e-12); end
cla(ax); imagesc(ax, ((0:nF-1)*hop + N/2)/fs, (0:N/2)*fs/N/1e3, S); axis(ax, 'xy'); colormap(ax, turbo);
m = max(S(:)); clim(ax, [m - rng m]); xlim(ax, [0 numel(x)/fs]);
xlabel(ax, 'Time [s]'); ylabel(ax, 'Frequency [kHz]'); cb = colorbar(ax); cb.Label.String = 'dB';
end

function startPlayer(ap)
% outside the main function, where the name play is MATLAB's own
play(ap);
end

function x = simVoice(dur, FS)
t = (0:round(dur*FS)-1).'/FS; f0 = 120 + 15*sin(2*pi*0.7*t); ph = 2*pi*cumsum(f0)/FS; x = zeros(size(t));
for h = 1:40
    fh = h*mean(f0); g = exp(-((fh-700)/300).^2) + 0.6*exp(-((fh-1200)/400).^2) + 0.3*exp(-((fh-2600)/500).^2) + 0.02;
    x = x + g/h^0.3*sin(h*ph);
end
x = x.*max(0, sin(2*pi*2.2*t)).^0.5;
end

function s = onoff(v), if v, s = 'ON'; else, s = 'OFF'; end, end
function v = iff(c, a, b), if c, v = a; else, v = b; end, end

function drawSetup(ax)
% A drawing of the bench: PC -- USB -- ADALM-Pluto, and a cable TX -> RX.
cla(ax); hold(ax, 'on'); axis(ax, 'equal'); axis(ax, 'off');
bx = [0 6.4 6.4 0 0]; by = [0 0 3.2 3.2 0];
fill(ax, bx, by, [0.16 0.38 0.62], 'EdgeColor', [0.08 0.2 0.35], 'LineWidth', 2);
text(ax, 3.2, 2.15, 'ADALM-PLUTO', 'Color', 'w', 'FontWeight', 'bold', 'FontSize', 15, 'HorizontalAlignment', 'center');
text(ax, 3.2, 1.35, 'one radio: a transmitter and a receiver', 'Color', [0.85 0.9 1], 'FontSize', 10, 'HorizontalAlignment', 'center');
% SMA ports on the right end
yTX = 2.4; yRX = 0.8;
for yy = [yTX yRX]
    fill(ax, [6.4 6.9 6.9 6.4], yy + [-0.22 -0.22 0.22 0.22], [0.85 0.7 0.25], 'EdgeColor', [0.5 0.4 0.1]);
end
text(ax, 6.2, yTX, 'TX', 'Color', 'w', 'FontWeight', 'bold', 'FontSize', 14, 'HorizontalAlignment', 'right');
text(ax, 6.2, yRX, 'RX', 'Color', 'w', 'FontWeight', 'bold', 'FontSize', 14, 'HorizontalAlignment', 'right');
% the cable from TX back to RX
cab = [0.1 0.1 0.1]; xa = 9.2;
plot(ax, [6.9 xa xa 6.9], [yTX yTX yRX yRX], 'Color', cab, 'LineWidth', 4);
text(ax, xa + 0.4, 1.6, {'TX gain -20 dB', '(never above -10 dB)'}, 'FontSize', 11, 'Color', [0.82 0.2 0.18]);
text(ax, 7.9, yTX + 0.45, 'SMA cable', 'FontSize', 11, 'Color', cab);
% no antennas
ant = @(x0, y0) plot(ax, [x0 x0 x0-0.35 x0 x0+0.35], [y0 y0+1.1 y0+1.5 y0+1.1 y0+1.5], 'Color', [0.45 0.45 0.45], 'LineWidth', 2);
ant(3.6, 3.45); ant(5.0, 3.45);
plot(ax, [3.0 5.6], [3.3 5.1], 'Color', [0.82 0.2 0.18], 'LineWidth', 3);
plot(ax, [3.0 5.6], [5.1 3.3], 'Color', [0.82 0.2 0.18], 'LineWidth', 3);
text(ax, 5.9, 4.4, 'No antennas: nothing goes on the air', 'Color', [0.82 0.2 0.18], 'FontWeight', 'bold', 'FontSize', 11);
% USB to the computer on the left end
plot(ax, [-3.0 0], [1.6 1.6], 'Color', cab, 'LineWidth', 3);
fill(ax, [-0.25 0 0 -0.25], [1.4 1.4 1.8 1.8], [0.6 0.6 0.6]);
text(ax, -1.5, 1.9, 'USB', 'FontSize', 11, 'HorizontalAlignment', 'center');
fill(ax, [-5.6 -3.0 -3.0 -5.6], [1.0 1.0 2.8 2.8], [0.93 0.95 0.98], 'EdgeColor', [0.4 0.4 0.4], 'LineWidth', 1.5);
fill(ax, [-6.0 -2.6 -3.0 -5.6], [0.6 0.6 1.0 1.0], [0.8 0.8 0.82], 'EdgeColor', [0.4 0.4 0.4]);
text(ax, -4.3, 1.9, {'PC', 'MATLAB'}, 'FontSize', 11, 'HorizontalAlignment', 'center');
xlim(ax, [-6.3 13]); ylim(ax, [0 5.4]); hold(ax, 'off');
end

function D = plutoSettings(I, D)
% The table of tab 0: what the radio is, and the settings this lab uses.
if nargin < 2 || isempty(D)
    D = {
    'Radio ID',          '-',                 'How MATLAB finds the radio (usb:0 = the first one)'
    'Serial number',     '-',                 'Each Pluto has its own'
    'Firmware',          '-',                 'The program inside the Pluto (its own OS); it can be updated'
    'Hardware',          '-',                 'Which version of the circuit board is inside'
    'Frequency range',   '325 - 3800 MHz',    'Where the Pluto can tune (AD9363 chip)'
    'Extended range',    '70 - 6000 MHz',     'After a firmware setting (AD9364 mode): also FM radio, 88 - 108 MHz'
    'Sample rate range', '65.1 kS/s - 61.44 MS/s', 'Complex (I/Q) samples per second'
    'ADC / DAC',         '12 bit',            'The radio quantizes too!'
    'RF bandwidth',      '0.2 - 20 MHz',      'How wide a band it sees at once (we need 86 kHz)'
    'TX gain range',     '-89.75 - 0 dB',     'Attenuation of the transmitter, 0 dB = max (~7 dBm)'
    'RX gain',           'AGC Slow Attack',   'The receiver sets its own gain'
    'Carrier (this lab)', '2450 MHz',         'Center frequency of TX and RX'
    'TX gain (this lab)', '-20 dB (max -10)',  'About -13 dBm straight into RX through the cable'
    'Max RX input',      '+2.5 dBm',          'More can harm RX: so TX gain stays at -10 dB or less'
    'Receiver sensitivity', 'about -110 dBm',  'Weakest signal it decodes, for our 86 kHz (depends on B)'
    'Attenuator',        'none',              'The Pluto attenuates itself: TX gain -20 dB'
    'Clock accuracy',    '+/- 25 ppm',        '+/- 60 kHz at 2.45 GHz between two radios; 0 with one'
    'Samples per frame', '65536',             'One RX read; burst mode = no gaps'
    'Signal',            'BPSK, RRC a = 0.35', 'Bandwidth B = (1 + a) R'
    };
end
if isfield(I, 'RadioID'), D{1, 2} = I.RadioID; end
if isfield(I, 'SerialNum'), s = char(I.SerialNum); D{2, 2} = ['...' s(max(1, end-7):end)]; end
if isfield(I, 'RadioFirmwareVersion'), D{3, 2} = char(string(I.RadioFirmwareVersion)); end
if isfield(I, 'HardwareVersion'), D{4, 2} = char(string(I.HardwareVersion)); end
if isfield(I, 'fc'), D{12, 2} = sprintf('%g MHz', I.fc); end
end
