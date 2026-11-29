%% vco_lab.m  –  VCO lab: theory, simulation, the scope, measurements, cables
%  Communications Lab, JCT – Dr. Eyal Magory
%
%  Run section by section (Ctrl+Enter / Cmd+Enter).
%  Sections 1–3: at the start of the lab, with YOUR VCO's datasheet (theory + simulation).
%  Sections 4–6: after you measured (fill in your numbers and run again).
%  Every figure is saved as PNG in this folder – use them in the report.

%% 1. Your VCO – copy from ITS datasheet (not from the example!)
%  Example below: Mini-Circuits ZX95-550A+ (datasheet table, +25 °C).
%  Replace model, Vds and fds with the VCO you took from the box.
model = 'ZX95-550A+';
Vds = [0 0.5 1 2 3 4 5 5.5 6 7 8 8.5 9 9.5 10 10.5 11 12 13 14];              % Vtune [V]
fds = [515.8 518.4 520.6 524.8 529.3 534.3 539.9 542.7 545.5 551.1 ...
       556.3 558.8 561.2 563.5 565.7 567.9 570.0 573.9 577.7 581.2];          % f [MHz]
Vcc       = 5;      % supply voltage from the datasheet [V]
VtuneMin  = 0.5;    % Tuning Voltage Range – Min  (Electrical Specifications) [V]
VtuneMax  = 14;     % Tuning Voltage Range – Max  [V]
Npoints   = 15;     % how many measurement points you want on the graph (10–15)
Pout_dBm  = 3;      % typical output power from the datasheet [dBm]

%% 2. Theory: f0 and Kv  (f = f0 + Kv*Vtune), and your measurement plan
use = Vds >= VtuneMin & Vds <= VtuneMax;   % only the range the datasheet specifies
c   = polyfit(Vds(use), fds(use), 1);
Kv  = c(1);  f0 = c(2);                    % MHz/V, MHz
fprintf('\n%s:  f0 = %.1f MHz,  Kv = %.2f MHz/V   (linear fit, %g–%g V)\n', model, f0, Kv, VtuneMin, VtuneMax);
fprintf('Expected range in the lab: %.1f – %.1f MHz\n', polyval(c,VtuneMin), polyval(c,VtuneMax));
dV    = (VtuneMax - VtuneMin)/(Npoints - 1);          % voltage step
Vplan = VtuneMin + (0:Npoints-1)*dV;                   % the voltages you will set
fprintf('Step: dV = (%.1f - %.1f)/(%d - 1) = %.3f V  ->  you may round it (e.g. %.1f V)\n', ...
        VtuneMax, VtuneMin, Npoints, dV, round(dV*2)/2);
fprintf('Plan (Vtune [V] -> expected f [MHz]):\n'); fprintf('  %5.2f V -> %6.1f MHz\n', [Vplan; polyval(c,Vplan)]);

f1 = figure('Name','VCO characteristic','Color','w','Position',[80 80 900 650]);
tiledlayout(f1,2,1,'TileSpacing','compact');
nexttile;
plot(Vds, fds, 'o', 'MarkerFaceColor',[.2 .45 .8]); hold on; grid on;
V = linspace(0, max(Vds), 200);
plot(V, polyval(c,V), 'r-', 'LineWidth',1.4);
xline([VtuneMin VtuneMax],'k--',{'V_{min}','V_{max}'},'LabelVerticalAlignment','bottom');
ylabel('f_{out} [MHz]'); legend('datasheet','f_0 + K_v V_{tune}','Location','northwest');
title(sprintf('%s:  f_0 = %.1f MHz,  K_v = %.2f MHz/V', model, f0, Kv));
nexttile;
dev = fds(use) - polyval(c, Vds(use));           % how far the datasheet is from the straight line
stem(Vds(use), dev, 'filled', 'LineWidth',1.2); grid on; yline(0,'r-');
xlabel('V_{tune} [V]'); ylabel('datasheet − line [MHz]');
title('Deviation from the straight line (this is what your measurement will show)');
exportgraphics(f1, 'vco_fig1_characteristic.png', 'Resolution',150);

%% 3. The VCO in time (simulation):  s(t) = A sin(2*pi*∫ f(t) dt)
%  Vtune ramps 0 -> VtuneMax in T; f(t) follows the characteristic.
T   = 1e-6;  fsim = 40e9;  t = (0:1/fsim:T-1/fsim)';
Vt  = VtuneMin + (VtuneMax-VtuneMin) * t/T;      % control voltage
ft  = interp1(Vds, fds, Vt, 'linear','extrap')*1e6;   % instantaneous frequency [Hz]
ph  = 2*pi*cumsum(ft)/fsim;                      % phase = 2*pi * integral of f
A   = sqrt(2*50*10^((Pout_dBm-30)/10));          % peak amplitude into 50 ohm [V]
s   = A*sin(ph);

f2 = figure('Name','VCO in time','Color','w','Position',[100 60 1000 700]);
tiledlayout(f2,3,2,'TileSpacing','compact');
nexttile([1 2]); plot(t*1e9, Vt, 'LineWidth',1.4); grid on; ylabel('V_{tune} [V]');
yyaxis right; plot(t*1e9, ft/1e6, 'LineWidth',1.4); ylabel('f(t) [MHz]');
xlabel('t [ns]'); title('Control voltage and instantaneous frequency');
w1 = t < 10e-9;  w2 = t > T-10e-9;
nexttile; plot(t(w1)*1e9, s(w1)*1e3); grid on; xlabel('t [ns]'); ylabel('s(t) [mV]');
title(sprintf('Start: V_{tune}=%g V, f ≈ %.0f MHz, T ≈ %.2f ns', VtuneMin, ft(1)/1e6, 1e9/ft(1)));
nexttile; plot(t(w2)*1e9, s(w2)*1e3); grid on; xlabel('t [ns]'); ylabel('s(t) [mV]');
title(sprintf('End: V_{tune}=%g V, f ≈ %.0f MHz, T ≈ %.2f ns', VtuneMax, ft(end)/1e6, 1e9/ft(end)));
nexttile([1 2]);
N = 2^nextpow2(numel(s)); S = abs(fft(s.*hann(numel(s)),N)); fa = (0:N/2-1)*fsim/N;
plot(fa/1e6, 20*log10(S(1:N/2)/max(S)), 'LineWidth',1); grid on;
xlim([min(fds)-20, max(fds(use))+20]); ylim([-60 3]);
xlabel('f [MHz]'); ylabel('dB'); title('Spectrum of the whole sweep: the VCO "paints" the band f(0)…f(V_{max})');
exportgraphics(f2, 'vco_fig2_time.png', 'Resolution',150);

%% 4. AFTER the lab: your measurements  (f from the spectrum analyzer)
Vmeas = Vplan;                                          % the Vtune you set [V] (edit if you rounded the step)
fmeas = nan(size(Vmeas));                               % measured f [MHz]  <- fill in
Pmeas = nan(size(Vmeas));                               % measured power [dBm] <- fill in
if all(isnan(fmeas))
    disp('Section 4: fill in fmeas (and Pmeas) with your measurements, then run again.');
else
    ok = ~isnan(fmeas); cm = polyfit(Vmeas(ok), fmeas(ok), 1);
    fprintf('\nMeasured: f0 = %.1f MHz, Kv = %.2f MHz/V   (datasheet fit: %.1f, %.2f)\n', cm(2), cm(1), f0, Kv);
    fprintf('Kv error: %.1f %%,  max deviation from datasheet: %.2f MHz\n', 100*(cm(1)-Kv)/Kv, ...
            max(abs(fmeas(ok) - interp1(Vds,fds,Vmeas(ok)))));
    f4 = figure('Name','Theory vs measurement','Color','w','Position',[140 60 900 650]);
    tiledlayout(f4,2,1,'TileSpacing','compact');
    nexttile;
    plot(V, polyval(c,V), 'r-', 'LineWidth',1.3); hold on; grid on;
    plot(Vds, fds, 'o', 'Color',[.5 .5 .5]);
    plot(Vmeas(ok), fmeas(ok), 'ks', 'MarkerFaceColor','k');
    plot(V, polyval(cm,V), 'k--');
    xlim([VtuneMin-0.5 VtuneMax+0.5]); ylabel('f_{out} [MHz]');
    legend('theory (linear)','datasheet','measured','measured fit','Location','northwest');
    title(sprintf('%s: measured K_v = %.2f MHz/V, theory %.2f MHz/V', model, cm(1), Kv));
    nexttile;
    stem(Vmeas(ok), fmeas(ok) - polyval(c, Vmeas(ok)), 'filled'); grid on;
    xlabel('V_{tune} [V]'); ylabel('measured − theory [MHz]'); title('Deviation from the linear model');
    exportgraphics(f4, 'vco_fig4_measured.png', 'Resolution',150);
end

%% 5. AFTER the lab: explain what the OSCILLOSCOPE showed you
%  Fill in YOUR scope (front panel / Utility menu) and the Vtune you used.
scopeBW = 100e6;     % [Hz]   e.g. 70e6, 100e6, 200e6 ...
scopeFs = 1e9;       % [Sa/s] e.g. 1e9, 2e9 ...
Vset    = 5;         % the Vtune you set [V]
% your scope readings from Table 3 (same Vtune values as on the analyzer)
Vsc     = [VtuneMin (VtuneMin+VtuneMax)/2 VtuneMax];   % Vtune [V]: min, middle, max
f_scope = nan(size(Vsc));       % frequency the scope's Measure showed [MHz]  <- fill in
Vpp_sc  = nan(size(Vsc));       % Vpp the scope showed [mV]                   <- fill in

fx   = interp1(Vds, fds, Vset)*1e6;              % VCO frequency at Vset
Tw   = 40e-9; tt = (0:1/fsim:Tw-1/fsim)'; x = A*sin(2*pi*fx*tt);
G    = 10^(-3/20*(fx/scopeBW)^2);                % Gaussian-like front end: -3 dB at BW
fal  = abs(fx - scopeFs*round(fx/scopeFs));      % where the samples "think" the signal is
ns   = 0.5e-3*randn(size(tt));                   % ~0.5 mV scope noise
xs   = G*x + ns;                                 % after the front end
ts   = (0:1/scopeFs:Tw)';  xsamp = interp1(tt, xs, ts, 'linear', 0);
fprintf('\nVCO at %.1f MHz, scope %g MHz / %g GSa/s:\n', fx/1e6, scopeBW/1e6, scopeFs/1e9);
fprintf('  front-end gain  ≈ %.1f dB  -> amplitude %.2f mV instead of %.0f mV\n', 20*log10(G), G*A*1e3, A*1e3);
fprintf('  samples per period = %.2f  -> apparent (alias) frequency %.1f MHz\n', scopeFs/fx, fal/1e6);

f3 = figure('Name','What the scope shows','Color','w','Position',[120 40 1000 760]);
tiledlayout(f3,3,1,'TileSpacing','compact');
nexttile; plot(tt*1e9, x*1e3, 'LineWidth',1); grid on; ylabel('mV');
title(sprintf('(a) The real signal at the VCO output: %.1f MHz, %.0f mV peak', fx/1e6, A*1e3));
nexttile; plot(ts*1e9, xsamp*1e3, '.-', 'MarkerSize',10); grid on; ylabel('mV');
yl = max(abs(xsamp))*1.3*1e3; if yl < 2, yl = 2; end; ylim([-yl yl]);
title(sprintf('(b) What a %g MHz / %g GSa/s scope shows: gain %.0f dB, looks like %.0f MHz', ...
      scopeBW/1e6, scopeFs/1e9, 20*log10(G), fal/1e6));
xlabel('t [ns]');
nexttile;
fsa = linspace(fx-5e6, fx+5e6, 801); rbw = 100e3;
Psa = Pout_dBm + 10*log10(exp(-((fsa-fx)/(rbw/2.355*1.0)).^2/2)+1e-10); Psa = max(Psa, -90+2*randn(size(fsa)));
plot(fsa/1e6, Psa, 'LineWidth',1); grid on; xlabel('f [MHz]'); ylabel('dBm'); ylim([-100 10]);
title(sprintf('(c) The spectrum analyzer at the same moment: a clear line at %.1f MHz, %+.0f dBm', fx/1e6, Pout_dBm));
exportgraphics(f3, 'vco_fig5_scope_explained.png', 'Resolution',150);
if any(~isnan(f_scope))
    fprintf('\n Vtune   f analyzer   f scope   Vpp scope   expected Vpp\n');
    for k = 1:numel(Vsc)
        fprintf('%5.1f V  %8.1f MHz  %7.1f MHz  %7.1f mV  %7.0f mV\n', Vsc(k), interp1(Vds,fds,Vsc(k)), ...
                f_scope(k), Vpp_sc(k), 2*A*1e3);
    end
end

%% 6. AFTER the lab: cable attenuation  (BNC vs SMA)
%  Method: P_ref = VCO straight into the analyzer (shortest SMA adapter/cable).
%          Then insert the cable under test – the power that is missing is the loss:
%          A = P_ref − P_cable  [dB],   per meter  alpha = A / L  [dB/m]
Vcab  = [VtuneMin (VtuneMin+VtuneMax)/2 VtuneMax];   % Vtune: min, middle, max [V]
f_cab = nan(size(Vcab));     % frequency at each Vtune (from the analyzer) [MHz]
P_ref = nan(size(Vcab));     % reference power, no cable under test [dBm]
P_SMA = nan(size(Vcab));     % with the SMA cable [dBm]
P_BNC = nan(size(Vcab));     % with the BNC cable + 2 SMA↔BNC adapters [dBm]
L_SMA = 1.0;  L_BNC = 1.0;   % cable lengths [m]  <- measure them
if all(isnan(P_ref))
    disp('Section 6: fill in f_cab, P_ref, P_SMA, P_BNC and the lengths, then run again.');
else
    A_SMA = P_ref - P_SMA;  A_BNC = P_ref - P_BNC;           % loss [dB]
    fprintf('\n  f [MHz]   A_SMA [dB]  A_BNC [dB]   SMA [dB/m]  BNC [dB/m]   power lost in BNC\n');
    for k = 1:numel(Vcab)
        fprintf('%8.1f   %8.2f   %8.2f   %9.2f   %9.2f     %5.1f %%\n', f_cab(k), A_SMA(k), A_BNC(k), ...
                A_SMA(k)/L_SMA, A_BNC(k)/L_BNC, 100*(1-10^(-A_BNC(k)/10)));
    end
    f5 = figure('Name','Cable attenuation','Color','w','Position',[160 80 800 450]);
    plot(f_cab, A_SMA/L_SMA, 'o-', f_cab, A_BNC/L_BNC, 's-', 'LineWidth',1.4); grid on;
    xlabel('f [MHz]'); ylabel('attenuation [dB/m]'); legend('SMA cable','BNC cable + adapters','Location','northwest');
    title('Measured cable attenuation: A = P_{ref} − P_{cable}, per meter');
    exportgraphics(f5, 'vco_fig6_cables.png', 'Resolution',150);
end
