import { complex } from './config.js';
import { initNavigation } from './components/navigation.js';
import { initPlanner, initScenarios } from './components/planner.js';
import { createZonedClock, initAtmosphere } from './components/time.js';

const now = createZonedClock(complex.timeZone);
initNavigation();
initAtmosphere(now, complex.atmosphere, complex.components.atmosphere);
if (complex.components.planner && typeof HTMLDialogElement !== 'undefined') initPlanner(complex, now);
if (complex.components.scenarios) initScenarios(complex);
