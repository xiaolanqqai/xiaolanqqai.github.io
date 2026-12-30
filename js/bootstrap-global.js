/**
 * Bootstrap 6 bridge: exposes the ESM bundle as window.bootstrap for inline page scripts.
 * Loaded with <script type="module" src="..."> before page scripts.
 */
import * as bootstrap from './bootstrap.bundle.min.js';
window.bootstrap = bootstrap;
