import { scrypt, randomBytes, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(scrypt);

export class HashService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${derivedKey.toString('hex')}.${salt}`;
  }

  async compare(password: string, storedHash: string): Promise<boolean> {
    const parts = storedHash.split('.');
    if (parts.length !== 2) {
      return false;
    }
    const [hash, salt] = parts;
    const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
    const hashedBuf = Buffer.from(hash, 'hex');
    return timingSafeEqual(derivedKey, hashedBuf);
  }
}
