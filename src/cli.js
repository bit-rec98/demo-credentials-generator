#!/usr/bin/env node
import { parseArgs } from 'node:util';
import {
  DEFAULT_DOMAIN,
  DEFAULT_LENGTH,
  DEFAULT_ROLES,
  MAX_LENGTH,
  MIN_LENGTH,
  generateCredentials,
} from './credentials.js';
import { formatCredentials } from './format.js';

const HELP = `Generate throwaway demo accounts for a portfolio project. Nothing is saved.

Usage: demo-credentials [options]

  -r, --roles <list>          Comma-separated roles (default: ${DEFAULT_ROLES.join(',')})
  -f, --format <name>         table (default, valid Markdown), env or json
  -c, --client-prefix <name>  With env: repeat the variables for the frontend,
                              for example VITE_ or NEXT_PUBLIC_
  -d, --domain <name>         Reserved example domain (default: ${DEFAULT_DOMAIN})
  -l, --length <number>       Password length, ${MIN_LENGTH} to ${MAX_LENGTH} (default: ${DEFAULT_LENGTH})
  -s, --same-password         Use one password for every account
  -h, --help                  Show this help

Demo credentials are public. Never reuse them for a real account.
`;

function main() {
  const { values } = parseArgs({
    options: {
      roles: { type: 'string', short: 'r', default: DEFAULT_ROLES.join(',') },
      format: { type: 'string', short: 'f', default: 'table' },
      'client-prefix': { type: 'string', short: 'c' },
      domain: { type: 'string', short: 'd', default: DEFAULT_DOMAIN },
      length: { type: 'string', short: 'l', default: String(DEFAULT_LENGTH) },
      'same-password': { type: 'boolean', short: 's', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    process.stdout.write(HELP);
    return;
  }

  const accounts = generateCredentials({
    roles: values.roles.split(','),
    domain: values.domain,
    length: Number(values.length),
    samePassword: values['same-password'],
  });
  const output = formatCredentials(accounts, {
    format: values.format.toLowerCase(),
    clientPrefix: values['client-prefix'],
  });
  process.stdout.write(`${output}\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`Error: ${error.message}\n`);
  process.exitCode = 1;
}
