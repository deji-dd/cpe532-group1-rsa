import random
import math
import time

def is_prime(n, k=5):
    """
    Miller-Rabin Primality Test
    ---------------------------
    Probabilistic test to determine if a number n is prime.
    - Runs k iterations of testing using random bases a.
    - Probability of a composite number passing k tests is at most (1/4)^k.
    """
    if n <= 1: 
        return False
    if n <= 3: 
        return True
    if n % 2 == 0 or n % 3 == 0: 
        return False
    
    # Write n - 1 as 2^r * d by repeatedly dividing n-1 by 2
    d = n - 1
    while d % 2 == 0:
        d //= 2
    
    # Witness loop: test primality using k random bases
    for _ in range(k):
        a = random.randint(2, n - 2)
        x = pow(a, d, n)  # Compute a^d mod n
        if x == 1 or x == n - 1:
            continue
        while d != n - 1:
            x = (x * x) % n
            d *= 2
            if x == 1:
                return False
            if x == n - 1:
                break
        else:
            return False
    return True

def generate_prime(bit_length):
    """
    Generates a prime number of the specified bit length.
    - Uses random.getrandbits to create candidate numbers.
    - Sets the Most Significant Bit (MSB) to guarantee bit length.
    - Sets the Least Significant Bit (LSB) to guarantee the number is odd.
    """
    while True:
        p = random.getrandbits(bit_length)
        # Ensure correct bit length and odd property
        p |= (1 << (bit_length - 1)) | 1
        if is_prime(p):
            return p

def mod_inverse(e, phi):
    """
    Extended Euclidean Algorithm (EGCD)
    -----------------------------------
    Computes the Modular Multiplicative Inverse of e modulo phi.
    Finds integer d such that (d * e) % phi == 1.
    """
    def egcd(a, b):
        if a == 0:
            return (b, 0, 1)
        else:
            g, y, x = egcd(b % a, a)
            return (g, x - (b // a) * y, y)
    
    g, x, y = egcd(e, phi)
    if g != 1:
        raise Exception('Modular inverse does not exist (e and phi are not coprime)')
    else:
        return x % phi

def generate_keypair(bit_length=64):
    """
    Generates an RSA Public and Private Key Pair
    ---------------------------------------------
    1. Generates two large distinct prime numbers: p and q.
    2. Computes the modulus n = p * q.
    3. Computes Euler's Totient phi(n) = (p - 1) * (q - 1).
    4. Selects public exponent e (commonly 65537 or random coprime to phi).
    5. Computes private exponent d as the modular inverse of e modulo phi.
    
    Returns:
        Public Key:  (e, n)
        Private Key: (d, n)
        Primes:      p, q
    """
    p = generate_prime(bit_length)
    q = generate_prime(bit_length)
    
    n = p * q
    phi = (p - 1) * (q - 1)
    
    # Common choice for public exponent e
    e = 65537
    # Fallback to random odd integer if e is not coprime to phi
    while math.gcd(e, phi) != 1:
        e = random.randrange(3, phi)
        
    d = mod_inverse(e, phi)
    
    return ((e, n), (d, n), p, q)

def encrypt(pk, plaintext):
    """
    RSA Encryption
    --------------
    Encrypts a plaintext string using the recipient's Public Key (e, n).
    - Converts each character to its ASCII code M = ord(char).
    - Applies modular exponentiation: C = (M ^ e) mod n.
    
    Returns:
        cipher: List of integer ciphertext blocks.
        elapsed: Execution time in milliseconds.
    """
    e, n = pk
    start_time = time.time()
    
    # Character-by-character modular exponentiation
    cipher = [pow(ord(char), e, n) for char in plaintext]
    
    end_time = time.time()
    elapsed = (end_time - start_time) * 1000  # ms
    return cipher, elapsed

def decrypt(pk, ciphertext):
    """
    RSA Decryption
    --------------
    Decrypts a list of ciphertext integers using the recipient's Private Key (d, n).
    - Applies modular exponentiation: M = (C ^ d) mod n.
    - Converts resultant integer M back to character: chr(M).
    
    Returns:
        plain: Decrypted string message.
        elapsed: Execution time in milliseconds.
    """
    d, n = pk
    start_time = time.time()
    
    # Reverse transformation: C^d mod n -> ASCII integer -> character
    plain = [chr(pow(char, d, n)) for char in ciphertext]
    
    end_time = time.time()
    elapsed = (end_time - start_time) * 1000  # ms
    return ''.join(plain), elapsed
