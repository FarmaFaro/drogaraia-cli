// Use the system curl client, with its native user agent and TLS configuration.
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

let nextStart = 0;
export async function postJson(url, body, headers = {}, onResponseBytes) {
  const start = Math.max(Date.now(), nextStart);
  nextStart = start + 250;
  await delay(Math.max(0, start - Date.now()));
  const args = ['--silent', '--show-error', '--max-time', '20', '--write-out', '\\n%{http_code}',
    '--header', 'Content-Type: application/json'];
  for (const [name, value] of Object.entries(headers)) args.push('--header', name + ': ' + value);
  args.push('--data-binary', '@-', '--url', url);
  return new Promise((resolve, reject) => {
    const child = spawn('curl', args);
    const chunks = [];
    child.stdout.on('data', chunk => chunks.push(chunk));
    child.stderr.resume();
    child.on('error', reject);
    child.stdin.on('error', reject);
    child.on('close', code => {
      if (code !== 0) return reject(new NetworkError('curl terminou com código ' + code));
      const raw = Buffer.concat(chunks);
      const end = raw.lastIndexOf(10);
      const status = Number(raw.subarray(end + 1).toString());
      if (status !== 200) return reject(new HttpError(status, 'HTTP ' + status));
      try {
        onResponseBytes?.(end);
        resolve(JSON.parse(raw.subarray(0, end).toString()));
      } catch (error) { reject(error); }
    });
    child.stdin.end(JSON.stringify(body));
  });
}

export class NetworkError extends Error {}
