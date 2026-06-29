import bcrypt from 'bcryptjs'

const PASSWORD_HASH = process.env.APP_PASSWORD_HASH || bcrypt.hashSync('admin123', 10)

export async function verifyPassword(password: string): Promise<boolean> {
  return bcrypt.compare(password, PASSWORD_HASH)
}

export function getPasswordHash(): string {
  return PASSWORD_HASH
}
