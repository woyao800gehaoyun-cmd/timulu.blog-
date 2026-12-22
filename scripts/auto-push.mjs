import { execSync } from 'node:child_process';

const msg = process.argv.slice(2).join(' ') || `chore: sync timulu.blog (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`;

const env = {
  ...process.env,
  GIT_TERMINAL_PROMPT: '0',
  GCM_INTERACTIVE: 'never',
};

function run(cmd) {
  return execSync(cmd, { stdio: 'inherit', env, timeout: 60000 });
}

try {
  run('git add -A');
  const status = execSync('git status --porcelain', { env }).toString().trim();
  if (!status) {
    console.log('No local changes to commit.');
  } else {
    run(`git commit -m "${msg.replace(/"/g, '\\"')}"`);
  }
  run('git -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=20 push -u origin main');
  console.log('GitHub push completed cleanly.');
} catch (err) {
  console.error('Auto-push failed:', err.message);
  process.exit(1);
}
