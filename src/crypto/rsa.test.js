import { describe, expect, it } from 'bun:test';
import { generateKeyPair, encrypt, decrypt, isPrime, modPow, modInverse } from './rsa.js';

describe('RSA Core Cryptography', () => {
  it('should correctly test primes', () => {
    expect(isPrime(2n)).toBe(true);
    expect(isPrime(3n)).toBe(true);
    expect(isPrime(5n)).toBe(true);
    expect(isPrime(17n)).toBe(true);
    expect(isPrime(65537n)).toBe(true);
    expect(isPrime(4n)).toBe(false);
    expect(isPrime(9n)).toBe(false);
    expect(isPrime(100n)).toBe(false);
  });

  it('should calculate modPow correctly', () => {
    expect(modPow(2n, 10n, 1000n)).toBe(24n);
    expect(modPow(7n, 256n, 13n)).toBe(9n);
  });

  it('should calculate modular inverse correctly', () => {
    // 3 * d mod 11 = 1 => 3 * 4 = 12 = 1 mod 11 => d = 4
    expect(modInverse(3n, 11n)).toBe(4n);
  });

  it('should generate keypairs and successfully encrypt/decrypt across different bit lengths', () => {
    for (const bits of [32, 64, 128]) {
      const keys = generateKeyPair(bits);
      expect(keys.p * keys.q).toBe(keys.publicKey.n);
      expect(keys.publicKey.n).toBe(keys.privateKey.n);

      const message = "Hello World! CPE 532 Group 1 RSA 2026";
      const encResult = encrypt(keys.publicKey, message);
      expect(encResult.ciphertext.length).toBe(message.length);

      const decResult = decrypt(keys.privateKey, encResult.ciphertext);
      expect(decResult.plaintext).toBe(message);
    }
  });
});
