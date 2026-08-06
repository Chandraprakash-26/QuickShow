import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

console.log('\x1b[36m%s\x1b[0m', '==============================================');
console.log('\x1b[35m%s\x1b[0m', '   Starting QuickShow (Server + Client)...    ');
console.log('\x1b[36m%s\x1b[0m', '==============================================\n');

// 1. Start Server
const serverProcess = spawn(npmCmd, ['run', 'server'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit',
  shell: true,
});

// 2. Start Client
const clientProcess = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'client'),
  stdio: 'inherit',
  shell: true,
});

const cleanup = () => {
  console.log('\nShutting down QuickShow services...');
  if (isWin) {
    if (serverProcess.pid) spawn('taskkill', ['/pid', serverProcess.pid.toString(), '/f', '/t']);
    if (clientProcess.pid) spawn('taskkill', ['/pid', clientProcess.pid.toString(), '/f', '/t']);
  } else {
    serverProcess.kill();
    clientProcess.kill();
  }
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
