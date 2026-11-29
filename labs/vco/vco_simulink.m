%% vco_simulink.m  –  Builds and runs the VCO model in Simulink
%  Vtune (ramp) -> Kv -> + f0 -> integrate -> sin(2*pi*u) -> scope / workspace
%  Put YOUR f0 and Kv (from vco_lab.m section 2) here.
%  Communications Lab, JCT – Dr. Eyal Magory

f0       = 516.0e6;   % [Hz]   free-running frequency (from your fit)
Kv       = 4.87e6;    % [Hz/V] sensitivity (from your fit)
VtuneMin = 0.5;       % [V]
VtuneMax = 14;        % [V]
Tstop    = 1e-6;      % [s]    ramp 0 -> VtuneMax in Tstop
dt       = 1e-11;     % [s]    fixed step (100 samples per ns)

mdl = 'vco_model';
if bdIsLoaded(mdl), close_system(mdl, 0); end
new_system(mdl); if usejava('desktop'), open_system(mdl); end
set_param(mdl, 'Solver','FixedStepDiscrete', 'FixedStep',num2str(dt), 'StopTime',num2str(Tstop));

add_block('simulink/Sources/Ramp',               [mdl '/Vtune'],      'Slope',num2str((VtuneMax-VtuneMin)/Tstop), 'InitialOutput',num2str(VtuneMin), 'Position',[30 100 70 130]);
add_block('simulink/Math Operations/Gain',       [mdl '/Kv'],         'Gain','Kv', 'Position',[120 98 170 132]);
add_block('simulink/Sources/Constant',           [mdl '/f0'],         'Value','f0', 'Position',[120 170 170 200]);
add_block('simulink/Math Operations/Sum',        [mdl '/f(t)'],       'Inputs','++', 'IconShape','rectangular', 'Position',[220 105 250 165]);
add_block('simulink/Discrete/Discrete-Time Integrator', [mdl '/Integrate f'], 'gainval','1', 'SampleTime',num2str(dt), 'Position',[300 115 350 155]);
add_block('simulink/User-Defined Functions/Fcn', [mdl '/VCO'],        'Expression','sin(2*pi*u)', 'Position',[400 118 490 152]);
add_block('simulink/Sinks/Scope',                [mdl '/Scope'],      'NumInputPorts','2', 'Position',[560 20 600 70]);
add_block('simulink/Sinks/To Workspace',         [mdl '/out_v'],      'VariableName','vco_out', 'SaveFormat','Array', 'Position',[560 170 640 200]);
add_block('simulink/Sinks/To Workspace',         [mdl '/out_f'],      'VariableName','f_inst', 'SaveFormat','Array', 'Position',[300 220 380 250]);
add_block('simulink/Sinks/To Workspace',         [mdl '/out_V'],      'VariableName','v_tune', 'SaveFormat','Array', 'Position',[120 20 200 50]);

add_line(mdl,'Vtune/1','Kv/1','autorouting','smart');          add_line(mdl,'Kv/1','f(t)/1','autorouting','smart');
add_line(mdl,'f0/1','f(t)/2','autorouting','smart');           add_line(mdl,'f(t)/1','Integrate f/1','autorouting','smart');
add_line(mdl,'Integrate f/1','VCO/1','autorouting','smart');   add_line(mdl,'VCO/1','Scope/2','autorouting','smart');
add_line(mdl,'VCO/1','out_v/1','autorouting','smart');         add_line(mdl,'f(t)/1','out_f/1','autorouting','smart');
add_line(mdl,'Vtune/1','out_V/1','autorouting','smart');       add_line(mdl,'Vtune/1','Scope/1','autorouting','smart');
save_system(mdl);

out = sim(mdl);
t = (0:numel(out.vco_out)-1)'*dt;  y = out.vco_out(:);  fi = out.f_inst(:);  vt = out.v_tune(:);

fig = figure('Name','Simulink VCO','Color','w','Position',[100 80 1000 650]);
tiledlayout(fig,2,2,'TileSpacing','compact');
nexttile([1 2]); plot(vt, fi/1e6, 'LineWidth',1.5); grid on;
xlabel('V_{tune} [V]'); ylabel('f [MHz]');
title(sprintf('Simulink: f = f_0 + K_v V_{tune}  (f_0 = %.1f MHz, K_v = %.2f MHz/V)', f0/1e6, Kv/1e6));
w1 = t < 10e-9; w2 = t > Tstop-10e-9;
nexttile; plot(t(w1)*1e9, y(w1)); grid on; xlabel('t [ns]'); title(sprintf('V_{tune} ≈ %g V: %.0f MHz', VtuneMin, fi(1)/1e6));
nexttile; plot(t(w2)*1e9, y(w2)); grid on; xlabel('t [ns]'); title(sprintf('V_{tune} ≈ %g V: %.0f MHz', VtuneMax, fi(end)/1e6));
exportgraphics(fig, 'vco_simulink_result.png', 'Resolution',150);
print(['-s' mdl], '-dpng', '-r150', 'vco_simulink_model.png');   % screenshot of the model for the report
