import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const CLI = fileURLToPath(new URL('../src/cli.js', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });

test('prints an aligned Markdown table by default', () => {
  const { status, stdout, stderr } = run();
  assert.equal(status, 0, stderr);
  const lines = stdout.trimEnd().split('\n');
  assert.equal(lines.length, 4);
  assert.match(lines[0], /^\| Role +\| Email +\| Password +\|$/);
  assert.match(lines[1], /^\| -+ \| -+ \| -+ \|$/);
  assert.match(lines[2], /^\| admin \| admin\.demo@example\.com \| \S{16} \|$/);
  assert.equal(new Set(lines.map((line) => line.length)).size, 1);
});

test('env output parses, and the client copy matches the server values', () => {
  const { stdout } = run('-r', 'admin,health-worker', '-f', 'env', '-c', 'VITE_');
  const env = parseEnv(stdout);
  assert.equal(Object.keys(env).length, 8);
  assert.equal(env.DEMO_HEALTH_WORKER_EMAIL, 'health-worker.demo@example.com');
  assert.equal(env.DEMO_ADMIN_PASSWORD.length, 16);
  for (const name of ['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'HEALTH_WORKER_EMAIL', 'HEALTH_WORKER_PASSWORD']) {
    assert.equal(env[`VITE_DEMO_${name}`], env[`DEMO_${name}`]);
  }
});

test('json output honors the options', () => {
  const { stdout } = run('-f', 'json', '-d', 'shop.test', '-l', '20', '-s');
  const [admin, user] = JSON.parse(stdout);
  assert.equal(admin.email, 'admin.demo@shop.test');
  assert.equal(admin.password.length, 20);
  assert.equal(admin.password, user.password);
});

test('shows help', () => {
  const { status, stdout } = run('--help');
  assert.equal(status, 0);
  assert.match(stdout, /^Generate throwaway demo accounts/);
});

test('invalid input fails with one error line and no output', () => {
  const cases = [
    ['-f', 'xml'],
    ['-l', 'abc'],
    ['-l', ''],
    ['-r', 'admin,'],
    ['-d', 'gmail.com'],
    ['-c', 'VITE_'],
    ['-f', 'env', '-c', 'vite'],
    ['--unknown'],
  ];
  for (const args of cases) {
    const { status, stdout, stderr } = run(...args);
    assert.equal(status, 1, args.join(' '));
    assert.equal(stdout, '');
    assert.match(stderr, /^Error: .+\n$/);
  }
});
