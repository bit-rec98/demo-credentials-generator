# Demo Credentials Generator

Generate throwaway demo accounts for portfolio projects, so visitors can sign in and look around. It has no dependencies, makes no network calls and saves nothing.

```console
$ demo-credentials --roles admin,staff
| Role  | Email                  | Password         |
| ----- | ---------------------- | ---------------- |
| admin | admin.demo@example.com | <16 characters>  |
| staff | staff.demo@example.com | <16 characters>  |
```

## Usage

Requires Node.js 22 or later.

```bash
git clone https://github.com/bit-rec98/demo-credentials-generator.git
cd demo-credentials-generator
npm link            # makes the demo-credentials command available
demo-credentials
```

Without `npm link`, run `node src/cli.js` instead.

| Option | Description | Default |
| --- | --- | --- |
| `-r`, `--roles <list>` | Comma-separated roles | `admin,user` |
| `-f`, `--format <name>` | `table` (valid Markdown), `env` or `json` | `table` |
| `-c`, `--client-prefix <name>` | With `env`: repeat the variables for the frontend | none |
| `-d`, `--domain <name>` | Reserved example domain | `example.com` |
| `-l`, `--length <number>` | Password length, 12 to 64 | `16` |
| `-s`, `--same-password` | Use one password for every account | off |

### Add demo accounts to a project

```bash
demo-credentials -r admin,staff -f env -c VITE_ >> .env
```

This appends `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD`, `DEMO_STAFF_EMAIL` and `DEMO_STAFF_PASSWORD` for the backend to seed, plus `VITE_DEMO_*` copies for the sign-in page to show. Running it again appends a second set, so remove the old lines first.

### Use it from code

```js
import { generateCredentials } from 'demo-credentials-generator';

const accounts = generateCredentials({ roles: ['admin', 'staff'] });
// [{ role, email, password }, …]
```

## What it generates

- **Passwords** come from Node's cryptographic random generator. Each has upper and lower case letters, a digit and `@`, starts with a letter, and avoids look-alikes such as `0` and `O`. They need no quoting in `.env` files.
- **Emails** use only domains reserved for examples, so a demo app can never email a real person.

## Keep demos safe

Anything shown on a sign-in page is public. In the app that uses these accounts:

- Never reuse a demo password for a real account.
- Give demo accounts limited permissions and sample data only.
- Block changes to their email and password, and reset their data regularly.
- Hash the passwords when seeding, as for any other user.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
