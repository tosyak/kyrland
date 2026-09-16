import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Run the build audit and fail the build on anything it classes as an error.
 *
 * The point of wiring it in here rather than leaving it a script somebody runs
 * is the hreflang reciprocity check. A non-reciprocal alternate is invisible in
 * a browser, invisible in review, and makes a search engine discard the whole
 * cluster — so it has to be impossible to ship, not something to remember.
 *
 * Set `SKIP_AUDIT=1` to bypass it locally while working on something else. It
 * is deliberately not skippable by default, and CI should never set it.
 */
export default function audit() {
  return {
    name: 'ala-too:audit',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        if (process.env.SKIP_AUDIT === '1') {
          logger.warn('SKIP_AUDIT=1 — build audit not run');
          return;
        }

        const result = spawnSync(
          process.execPath,
          ['scripts/audit-build.mjs', fileURLToPath(dir)],
          { stdio: 'inherit' },
        );

        if (result.status !== 0) {
          throw new Error(
            'Build audit failed. The faults above would ship silently — fix them, ' +
              'or run with SKIP_AUDIT=1 if you are mid-change and know why.',
          );
        }
      },
    },
  };
}
