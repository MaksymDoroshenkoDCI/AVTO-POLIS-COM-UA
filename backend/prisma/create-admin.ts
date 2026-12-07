import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const envPath = resolve(__dirname, '../.env');
if (existsSync(envPath)) {
  loadEnvFile(envPath);
}

const prisma = new PrismaClient();

function getEmail(): string {
  const emailIndex = process.argv.indexOf('--email');
  const email = process.argv[emailIndex + 1]?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(
      'Usage: npm run admin:upsert -- --email admin@example.com',
    );
  }

  return email;
}

function readHiddenPassword(prompt: string): Promise<string> {
  const input = process.stdin;
  if (!input.isTTY || !process.stdout.isTTY) {
    throw new Error('Run this command in an interactive terminal.');
  }

  return new Promise((resolvePassword, reject) => {
    let password = '';
    process.stdout.write(prompt);
    input.setRawMode(true);
    input.resume();

    const cleanup = () => {
      input.off('data', onData);
      input.setRawMode(false);
      input.pause();
    };

    const onData = (key: string) => {
      if (key === '\u0003') {
        cleanup();
        process.stdout.write('\n');
        reject(new Error('Password entry cancelled.'));
        return;
      }

      if (key === '\r' || key === '\n') {
        cleanup();
        process.stdout.write('\n');
        resolvePassword(password);
        return;
      }

      if (key === '\u007f' || key === '\b') {
        password = [...password].slice(0, -1).join('');
      } else if (key >= ' ') {
        password += key;
      }
    };

    input.on('data', onData);
  });
}

async function main() {
  const email = getEmail();
  const password = await readHiddenPassword('New admin password: ');
  const confirmation = await readHiddenPassword('Confirm password: ');

  if (password.length < 12) {
    throw new Error('Password must be at least 12 characters.');
  }
  if (password !== confirmation) {
    throw new Error('Passwords do not match.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    update: { password: hashedPassword, role: Role.ADMIN },
    create: { email, password: hashedPassword, role: Role.ADMIN },
  });

  console.log(`Administrator account updated for ${email}.`);
}

main()
  .catch((error: unknown) => {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    const errorMessage =
      error instanceof Error ? error.message : 'Unexpected failure.';
    console.error(`${errorName}: ${errorMessage}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
