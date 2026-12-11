import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

// Yandex Cloud Postbox: AWS SES v2-compatible API, data stays in Russia.
const POSTBOX_ENDPOINT = 'https://postbox.cloud.yandex.net';
const POSTBOX_REGION = 'ru-central1';

function getEnv(key: string): string {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

let mailClientInstance: SESv2Client | null = null;

function getMailClient(): SESv2Client {
  if (!mailClientInstance) {
    mailClientInstance = new SESv2Client({
      endpoint: POSTBOX_ENDPOINT,
      region: POSTBOX_REGION,
      credentials: {
        accessKeyId: getEnv('POSTBOX_ACCESS_KEY_ID'),
        secretAccessKey: getEnv('POSTBOX_SECRET_ACCESS_KEY'),
      },
    });
  }

  return mailClientInstance;
}

async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  await getMailClient().send(
    new SendEmailCommand({
      FromEmailAddress: getEnv('MAIL_FROM_EMAIL'),
      Destination: { ToAddresses: [to] },
      Content: {
        Simple: {
          Subject: { Data: subject, Charset: 'UTF-8' },
          Body: { Html: { Data: html, Charset: 'UTF-8' } },
        },
      },
    }),
  );
}

export async function sendPasswordEmail(to: string, password: string): Promise<void> {
  await sendEmail(
    to,
    'Код доступа: корпорация — ваш пароль',
    `
      <p>Здравствуйте!</p>
      <p>Вы успешно зарегистрировались в системе «Код доступа: корпорация».</p>
      <p>Ваш пароль: <strong>${password}</strong></p>
      <p>Используйте его для входа на сайт. Рекомендуем сохранить пароль в надежном месте.</p>
    `,
  );
}

export async function sendPasswordResetEmail(to: string, password: string): Promise<void> {
  await sendEmail(
    to,
    'Код доступа: корпорация — новый пароль',
    `
      <p>Здравствуйте!</p>
      <p>Вы запросили восстановление пароля.</p>
      <p>Ваш новый пароль: <strong>${password}</strong></p>
      <p>Используйте его для входа на сайт.</p>
    `,
  );
}

export async function sendAdminPasswordResetEmail(to: string, password: string): Promise<void> {
  await sendEmail(
    to,
    'Код доступа: корпорация — новый пароль администратора',
    `
      <p>Здравствуйте!</p>
      <p>Вы запросили восстановление пароля администратора.</p>
      <p>Ваш новый пароль: <strong>${password}</strong></p>
      <p>Рекомендуем сохранить пароль в надежном месте.</p>
    `,
  );
}
