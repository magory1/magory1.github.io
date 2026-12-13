%% Builds Lab6_Sampling.slx - the circuit of Figure 4 in the Lab 6 handout
% Communication Lab 130661 - JCT
%
% Sine -> ZOH -> x Pulse Generator -> Butterworth 450 Hz -> To Workspace (spectrum)
%                                   -> LPF -> Gain 1/fs -> Scope
%
% Open Lab6_Sampling.slx and press Run. To change the experiment, type in the
% Command Window and press Run again, for example:  fs = 4   or   Pw = 1
% Needs: Simulink + DSP System Toolbox (Analog Filter Design block).

model = 'Lab6_Sampling';
here  = fileparts(mfilename('fullpath')); if isempty(here), here = pwd; end
if bdIsLoaded(model), close_system(model, 0); end
new_system(model);

% default values - used unless you set them in the Command Window
params = strjoin({
  'if ~exist(''fs'',''var''),    fs = 10;     end  % sampling rate [Hz]'
  'if ~exist(''Pw'',''var''),    Pw = 5;      end  % pulse width [%]'
  'if ~exist(''fcRec'',''var''), fcRec = 1.5; end  % reconstruction LPF [Hz]'
  'Fa = 10000;   % simulation step 1/Fa'
  }, newline);

% after the run: the spectrum of the sampled signal (handout steps 4-6)
spectrum = strjoin({
  'N = numel(sampled_signal); X = abs(fft(sampled_signal))/N*2; f = (0:N-1)*Fa/N;'
  'figure(''Name'', sprintf(''fs = %g Hz, Pw = %g%%'', fs, Pw));'
  'subplot(2,1,1); plot(f, X); xlim([0 500]); grid on; xlabel(''Frequency [Hz]'');'
  'title(sprintf(''Spectrum of the sampled signal, fs = %g Hz, Pw = %g%%'', fs, Pw));'
  'subplot(2,1,2); plot(f, X); xlim([0 10]); grid on; xlabel(''Frequency [Hz]''); title(''Zoom 0-10 Hz'');'
  }, newline);

set_param(model, 'SolverType', 'Fixed-step', 'Solver', 'ode4', 'FixedStep', '1/Fa', ...
    'StopTime', '10', 'ReturnWorkspaceOutputs', 'off', ...
    'PreLoadFcn', params, 'InitFcn', params, 'StopFcn', spectrum);

% the blocks of Figure 4
add_block('simulink/Sources/Sine Wave', [model '/Sine Wave'], 'Position', [40 60 90 100], ...
    'Amplitude', '1', 'Frequency', '2*pi*1', 'SampleTime', '1/Fa');
add_block('simulink/Discrete/Zero-Order Hold', [model '/Zero-Order Hold'], 'Position', [150 60 200 100], ...
    'SampleTime', 'round(Fa/fs)/Fa');
add_block('simulink/Sources/Pulse Generator', [model '/Pulse Generator'], 'Position', [140 160 210 200], ...
    'PulseType', 'Sample based', 'SampleTime', '1/Fa', 'Period', 'round(Fa/fs)', ...
    'PulseWidth', 'round(Pw/100*Fa/fs)', 'Amplitude', 'Fa/round(Pw/100*Fa/fs)');   % area of each pulse = 1
add_block('simulink/Math Operations/Product', [model '/Product'], 'Position', [270 95 310 135]);
add_block('dspfdesign/Analog Filter Design', [model '/Butterworth 450 Hz'], 'Position', [380 40 480 90], ...
    'method', 'Butterworth', 'filttype', 'Lowpass', 'N', '8', 'Wlo', '2*pi*450');
add_block('simulink/Sinks/To Workspace', [model '/To Workspace'], 'Position', [540 50 630 80], ...
    'VariableName', 'sampled_signal', 'SaveFormat', 'Array', 'SampleTime', '1/Fa', 'MaxDataPoints', 'inf');
add_block('dspfdesign/Analog Filter Design', [model '/LPF'], 'Position', [380 150 480 200], ...
    'method', 'Butterworth', 'filttype', 'Lowpass', 'N', '8', 'Wlo', '2*pi*fcRec');
add_block('simulink/Math Operations/Gain', [model '/Gain'], 'Position', [530 160 580 190], 'Gain', '1/fs');
add_block('simulink/Sinks/Scope', [model '/Scope'], 'Position', [640 150 680 200], 'NumInputPorts', '2');

add_line(model, 'Sine Wave/1', 'Zero-Order Hold/1');
add_line(model, 'Zero-Order Hold/1', 'Product/1');
add_line(model, 'Pulse Generator/1', 'Product/2');
add_line(model, 'Product/1', 'Butterworth 450 Hz/1', 'autorouting', 'smart');
add_line(model, 'Butterworth 450 Hz/1', 'To Workspace/1');
add_line(model, 'Product/1', 'LPF/1', 'autorouting', 'smart');
add_line(model, 'LPF/1', 'Gain/1');
add_line(model, 'Gain/1', 'Scope/1');                                   % rebuilt
add_line(model, 'Sine Wave/1', 'Scope/2', 'autorouting', 'smart');      % original

save_system(model, fullfile(here, [model '.slx']));
fprintf('Saved %s\n', fullfile(here, [model '.slx']));
