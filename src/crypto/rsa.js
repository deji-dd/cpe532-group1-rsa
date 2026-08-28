/**
 * RSA Cryptographic Core Engine in JavaScript using Native BigInt
 * Provides Miller-Rabin primality testing, Extended Euclidean GCD,
 * key generation, modular exponentiation, and timed encryption/decryption.
 */

/**
 * Modular Exponentiation: (base ^ exp) mod mod
 * Efficient binary exponentiation algorithm for BigInt
 */
export function modPow(base, exp, mod) {
  if (mod === 1n) return 0n;
  let result = 1n;
  base = base % mod;
  while (exp > 0n) {
    if (exp % 2n === 1n) {
      result = (result * base) % mod;
    }
    exp = exp / 2n;
    base = (base * base) % mod;
  }
  return result;
}

/**
 * Greatest Common Divisor (GCD)
 */
export function gcd(a, b) {
  while (b > 0n) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

/**
 * Extended Euclidean Algorithm (EGCD)
 * Finds g = gcd(a, b) and coefficients x, y such that a*x + b*y = g
 */
function egcd(a, b) {
  if (a === 0n) {
    return [b, 0n, 1n];
  }
  const [g, y, x] = egcd(b % a, a);
  return [g, x - (b / a) * y, y];
}

/**
 * Modular Multiplicative Inverse
 * Computes d such that (e * d) mod phi === 1
 */
export function modInverse(e, phi) {
  const [g, x] = egcd(e, phi);
  if (g !== 1n) {
    throw new Error('Modular inverse does not exist (e and phi are not coprime)');
  }
  let d = x % phi;
  if (d < 0n) {
    d += phi;
  }
  return d;
}

/**
 * Miller-Rabin Probabilistic Primality Test
 * k iterations give composite passing probability <= (1/4)^k
 */
export function isPrime(n, k = 8) {
  if (n <= 1n) return false;
  if (n <= 3n) return true;
  if (n % 2n === 0n || n % 3n === 0n) return false;

  // Factor n - 1 as 2^r * d
  let d = n - 1n;
  while (d % 2n === 0n) {
    d /= 2n;
  }

  for (let i = 0; i < k; i++) {
    // Generate random base a in [2, n - 2]
    const a = getRandomBigIntInRange(2n, n - 2n);
    let x = modPow(a, d, n);

    if (x === 1n || x === n - 1n) continue;

    let witnessPassed = false;
    let tempD = d;
    while (tempD !== n - 1n) {
      x = (x * x) % n;
      tempD *= 2n;

      if (x === 1n) return false;
      if (x === n - 1n) {
        witnessPassed = true;
        break;
      }
    }

    if (!witnessPassed) return false;
  }

  return true;
}

/**
 * Generate a random BigInt within range [min, max] inclusive
 */
function getRandomBigIntInRange(min, max) {
  const range = max - min + 1n;
  const bitLength = range.toString(2).length;
  const byteLength = Math.ceil(bitLength / 8);
  const bytes = new Uint8Array(byteLength);

  while (true) {
    crypto.getRandomValues(bytes);
    let hex = '';
    for (let i = 0; i < bytes.length; i++) {
      hex += bytes[i].toString(16).padStart(2, '0');
    }
    const val = BigInt('0x' + hex);
    if (val < range) {
      return min + val;
    }
  }
}

/**
 * Generates a random BigInt of exact bit length with MSB and LSB set
 */
export function randomBigInt(bitLength) {
  const byteLength = Math.ceil(bitLength / 8);
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);

  // Convert to hex string
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }

  let num = BigInt('0x' + hex);

  // Mask to exact bit length
  const mask = (1n << BigInt(bitLength)) - 1n;
  num = num & mask;

  // Set Most Significant Bit (guarantees bit size) and Least Significant Bit (guarantees odd)
  const msb = 1n << BigInt(bitLength - 1);
  num = num | msb | 1n;

  return num;
}

/**
 * Generates a prime number of the specified bit length
 */
export function generatePrime(bitLength) {
  while (true) {
    const candidate = randomBigInt(bitLength);
    if (isPrime(candidate)) {
      return candidate;
    }
  }
}

/**
 * Generates an RSA Public and Private Key Pair
 */
export function generateKeyPair(bitLength = 64) {
  let p = generatePrime(bitLength);
  let q = generatePrime(bitLength);

  while (p === q) {
    q = generatePrime(bitLength);
  }

  const n = p * q;
  const phi = (p - 1n) * (q - 1n);

  let e = 65537n;
  if (e >= phi || gcd(e, phi) !== 1n) {
    // Pick small prime e coprime to phi
    e = 3n;
    while (gcd(e, phi) !== 1n) {
      e += 2n;
    }
  }

  const d = modInverse(e, phi);

  return {
    publicKey: { e, n },
    privateKey: { d, n },
    p,
    q,
    phi,
    bitLength,
  };
}

/**
 * RSA Encryption
 * Encrypts plaintext string character-by-character: C = (M ^ e) mod n
 */
export function encrypt(publicKey, plaintext) {
  const { e, n } = publicKey;
  const startTime = performance.now();

  const eBig = typeof e === 'bigint' ? e : BigInt(e);
  const nBig = typeof n === 'bigint' ? n : BigInt(n);

  const ciphertext = [];
  const tableData = [];

  for (let i = 0; i < plaintext.length; i++) {
    const char = plaintext[i];
    const asciiCode = BigInt(char.charCodeAt(0));
    const cipherBlock = modPow(asciiCode, eBig, nBig);

    ciphertext.push(cipherBlock.toString());
    tableData.push({
      index: i + 1,
      char: char === ' ' ? '␣ (Space)' : char,
      rawChar: char,
      ascii: asciiCode.toString(),
      formula: `${asciiCode}^${eBig.toString()} mod n`,
      cipherBlock: cipherBlock.toString(),
    });
  }

  const endTime = performance.now();
  const elapsed = endTime - startTime; // milliseconds

  return {
    ciphertext,
    tableData,
    elapsed,
  };
}

/**
 * RSA Decryption
 * Decrypts array of ciphertext blocks: M = (C ^ d) mod n -> Character
 */
export function decrypt(privateKey, ciphertext) {
  const { d, n } = privateKey;
  const startTime = performance.now();

  const dBig = typeof d === 'bigint' ? d : BigInt(d);
  const nBig = typeof n === 'bigint' ? n : BigInt(n);

  const decryptedChars = [];
  const tableData = [];

  for (let i = 0; i < ciphertext.length; i++) {
    const cVal = BigInt(ciphertext[i]);
    const mVal = modPow(cVal, dBig, nBig);
    const char = String.fromCharCode(Number(mVal));

    decryptedChars.push(char);
    tableData.push({
      index: i + 1,
      cipherBlock: ciphertext[i],
      formula: `${cVal}^${dBig.toString()} mod n`,
      ascii: mVal.toString(),
      char: char === ' ' ? '␣ (Space)' : char,
      rawChar: char,
    });
  }

  const endTime = performance.now();
  const elapsed = endTime - startTime; // milliseconds
  const plaintext = decryptedChars.join('');

  return {
    plaintext,
    tableData,
    elapsed,
  };
}
