function toTable(accounts) {
  const rows = [
    ['Role', 'Email', 'Password'],
    ...accounts.map(({ role, email, password }) => [role, email, password]),
  ];
  const widths = [0, 1, 2].map((column) => Math.max(...rows.map((row) => row[column].length)));
  const line = (cells) => `| ${cells.map((cell, i) => cell.padEnd(widths[i])).join(' | ')} |`;
  const [header, ...body] = rows;
  return [line(header), line(widths.map((width) => '-'.repeat(width))), ...body.map(line)].join('\n');
}

function toEnv(accounts, clientPrefix) {
  const lines = (prefix) =>
    accounts.flatMap(({ role, email, password }) => {
      const name = `${prefix}DEMO_${role.toUpperCase().replaceAll('-', '_')}`;
      return [`${name}_EMAIL=${email}`, `${name}_PASSWORD=${password}`];
    });
  return [
    '# Public demo accounts. Never reuse these passwords for a real account.',
    ...lines(''),
    ...(clientPrefix ? lines(clientPrefix) : []),
  ].join('\n');
}

const FORMATTERS = {
  table: toTable,
  env: toEnv,
  json: (accounts) => JSON.stringify(accounts, null, 2),
};

export const FORMATS = Object.keys(FORMATTERS);

export function formatCredentials(accounts, { format = 'table', clientPrefix } = {}) {
  if (!FORMATS.includes(format)) {
    throw new Error(`Unknown format "${format}". Use: ${FORMATS.join(', ')}`);
  }
  if (clientPrefix !== undefined) {
    if (format !== 'env') throw new Error('--client-prefix only works with --format env.');
    if (!/^[A-Z][A-Z0-9_]*_$/.test(clientPrefix)) {
      throw new Error(`Invalid client prefix "${clientPrefix}". Use a form like VITE_ or NEXT_PUBLIC_.`);
    }
  }
  return FORMATTERS[format](accounts, clientPrefix);
}
