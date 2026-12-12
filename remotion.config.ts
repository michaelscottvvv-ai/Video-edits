import {Config} from '@remotion/cli/config';
// Use the system Chromium when Remotion's own download is unavailable.
Config.setBrowserExecutable(process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium');
Config.setChromiumOpenGlRenderer('swangle');
Config.setOverwriteOutput(true);
