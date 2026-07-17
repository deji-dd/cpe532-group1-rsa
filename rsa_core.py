import random
import math
import time

def is_prime(n, k=5):
    """Miller-Rabin primality test"""
    if n <= 1: return False
    if n <= 3: return True
    if n % 2 == 0 or n % 3 == 0: return False
    
    d = n - 1
    while d % 2 == 0:
        d //= 2
    
    for _ in range(k):
        a = random.randint(2, n - 2)
        x = pow(a, d, n)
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
    """Generates a prime number of the specified bit length"""
    while True:
        p = random.getrandbits(bit_length)
        # Ensure it has the correct bit length and is odd
        p |= (1 << bit_length - 1) | 1
        if is_prime(p):
            return p

def mod_inverse(e, phi):
    """Extended Euclidean Algorithm to find modular inverse"""
    def egcd(a, b):
        if a == 0:
            return (b, 0, 1)
        else:
            g, y, x = egcd(b % a, a)
            return (g, x - (b // a) * y, y)
    
    g, x, y = egcd(e, phi)
    if g != 1:
        raise Exception('Modular inverse does not exist')
    else:
        return x % phi

def generate_keypair(bit_length=64):
    """Generates a public and private key pair"""
    p = generate_prime(bit_length)
    q = generate_prime(bit_length)
    
    n = p * q
    phi = (p - 1) * (q - 1)
    
    e = 65537
    while math.gcd(e, phi) != 1:
        e = random.randrange(3, phi)
        
    d = mod_inverse(e, phi)
    
    # Public key: (e, n), Private key: (d, n)
    return ((e, n), (d, n), p, q)

def encrypt(pk, plaintext):
    """Encrypts plaintext using public key"""
    e, n = pk
    start_time = time.time()
    
    # Educational chunking: character by character (ECB mode essentially)
    cipher = [pow(ord(char), e, n) for char in plaintext]
    
    end_time = time.time()
    elapsed = (end_time - start_time) * 1000 # ms
    return cipher, elapsed

def decrypt(pk, ciphertext):
    """Decrypts ciphertext using private key"""
    d, n = pk
    start_time = time.time()
    
    plain = [chr(pow(char, d, n)) for char in ciphertext]
    
    end_time = time.time()
    elapsed = (end_time - start_time) * 1000 # ms
    return ''.join(plain), elapsed
