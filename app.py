import streamlit as st
import time
import rsa_core

import random

st.set_page_config(page_title="CPE 532 Group 1", layout="wide")

hide_streamlit_style = """
<style>
#MainMenu {visibility: hidden;}
header {visibility: hidden;}
[data-testid="stToolbar"] {visibility: hidden !important;}
footer {visibility: hidden;}
</style>
"""
st.markdown(hide_streamlit_style, unsafe_allow_html=True)

st.title("CPE 532 Group 1 RSA Encryption Assignment")
st.markdown("An interactive demonstration of RSA algorithm parameters, encryption, transmission, and decryption.")

with st.expander("System Architecture & Data Flow Diagram", expanded=False):
    st.graphviz_chart("""
    digraph RSA_Protocol {
        rankdir=LR;
        node [shape=box, style="rounded,filled", fillcolor="#f8f9fa", fontname="sans-serif", color="#6c757d"];
        
        subgraph cluster_bob {
            label = "Bob (Recipient)";
            style = dashed;
            color = "#0d6efd";
            Bob_KeyGen [label="1. Key Generation\nCompute (e,n) & (d,n)", fillcolor="#e7f1ff"];
            Bob_Decrypt [label="4. Decrypt Payload\nM = C^d mod n", fillcolor="#d1e7dd"];
        }
        
        subgraph cluster_alice {
            label = "Alice (Sender)";
            style = dashed;
            color = "#fd7e14";
            Alice_Encrypt [label="3. Encrypt Message\nC = M^e mod n", fillcolor="#ffe5d0"];
        }
        
        Public_Directory [label="Public Key Directory\nPublic Key (e, n)", shape=ellipse, fillcolor="#fff3cd"];
        Channel [label="Transmission Channel\n[ Ciphertext C ]", shape=diamond, fillcolor="#f8d7da"];
        
        Bob_KeyGen -> Public_Directory [label="Publish Public Key"];
        Public_Directory -> Alice_Encrypt [label="Fetch Public Key"];
        Alice_Encrypt -> Channel [label="Transmit Ciphertext"];
        Channel -> Bob_Decrypt [label="Receive Ciphertext"];
    }
    """)

# State initialization
if 'public_key' not in st.session_state:
    st.session_state.public_key = None
    st.session_state.private_key = None
    st.session_state.p = None
    st.session_state.q = None
    st.session_state.ciphertext = None
    st.session_state.encryption_time = 0
    st.session_state.decryption_time = 0
    st.session_state.decrypted_msg = None
    st.session_state.transmission_done = False

# Sidebar or Top section: Bob generates keys
st.header("1. Key Generation (Bob)")
col_key1, col_key2 = st.columns([1, 2])

with col_key1:
    bit_size = st.selectbox("Select Prime Bit Size", options=[32, 64, 128, 256], index=1, help="Larger sizes take more time but are more secure.")
    if st.button("Generate Key Pair"):
        with st.spinner("Generating primes and computing keys..."):
            pk, priv_k, p, q = rsa_core.generate_keypair(bit_length=bit_size)
            st.session_state.public_key = pk
            st.session_state.private_key = priv_k
            st.session_state.p = p
            st.session_state.q = q
            st.session_state.ciphertext = None
            st.session_state.transmission_done = False

with col_key2:
    if st.session_state.public_key:
        e, n = st.session_state.public_key
        d, _ = st.session_state.private_key
        st.success("Keys successfully generated!")
        with st.expander("Show Math (Key Generation)", expanded=True):
            st.markdown("**1. Choose two prime numbers, $p$ and $q$:**")
            st.latex(rf"p = {st.session_state.p}")
            st.latex(rf"q = {st.session_state.q}")
            st.markdown("**2. Compute the modulus, $n = p \\times q$:**")
            st.latex(rf"n = {n}")
            st.markdown("**3. Compute Euler's Totient, $\\phi(n) = (p-1)(q-1)$:**")
            phi_n = (st.session_state.p - 1) * (st.session_state.q - 1)
            st.latex(rf"\phi(n) = {phi_n}")
            st.markdown("**4. Choose a public exponent $e$ such that $1 < e < \\phi(n)$ and $\\gcd(e, \\phi(n)) = 1$:**")
            st.latex(rf"e = {e}")
            st.markdown("**5. Compute the private exponent $d$ (Modular Inverse of $e \\pmod{\\phi(n)}$):**")
            st.latex(rf"d \\equiv e^{{-1}} \\pmod{{\\phi(n)}} \\implies d = {d}")

st.divider()

# Main layout for communication

# Point A: Alice
st.divider()
st.header("Point A (Alice)")
st.markdown("Alice wants to send a secure message to Bob using his public key.")

if st.session_state.public_key:
    st.info(f"Using Bob's Public Key: (e={st.session_state.public_key[0]}, n=...)")
    
    if 'msg_input' not in st.session_state:
        st.session_state.msg_input = "Hello Bob!"

    def gen_random():
        words = ["CONFIDENTIAL", "REPORT", "DATA", "LAUNCH", "CODE", "SECURE", "PROTOCOL", "MISSION", "ALPHA", "OMEGA"]
        st.session_state.msg_input = " ".join(random.sample(words, 3)) + f" {random.randint(1000, 9999)}"
        
    st.button("Generate Random Message", on_click=gen_random)
    message = st.text_area("Message to encrypt:", key="msg_input", height=100)
    
    if st.button("Encrypt Message"):
        if not message:
            st.error("Please enter a message.")
        else:
            cipher, enc_time = rsa_core.encrypt(st.session_state.public_key, message)
            st.session_state.ciphertext = cipher
            st.session_state.encryption_time = enc_time
            st.session_state.transmission_done = False
            st.session_state.decrypted_msg = None
            st.session_state.message_to_encrypt = message
            
    if st.session_state.ciphertext is not None:
        first_char = st.session_state.message_to_encrypt[0]
        m_val = ord(first_char)
        c_val = st.session_state.ciphertext[0]
        e, n = st.session_state.public_key
        with st.expander("Show Detailed Math & Character Transformation Table", expanded=True):
            st.markdown("#### First Character Sample Step:")
            st.markdown(f"**Character:** `{first_char}` → **ASCII:** `{m_val}`")
            st.latex(rf"C = {m_val}^{{{e}}} \pmod{{{n}}} = {c_val}")
            
            st.markdown("#### Full Message Character-by-Character Transformation Table:")
            table_data = []
            for idx, ch in enumerate(st.session_state.message_to_encrypt):
                ascii_code = ord(ch)
                cipher_block = st.session_state.ciphertext[idx]
                table_data.append({
                    "Index": idx + 1,
                    "Character": ch,
                    "ASCII Code (M)": ascii_code,
                    "Formula": f"{ascii_code}^{e} mod n",
                    "Ciphertext Block (C)": str(cipher_block)
                })
            st.table(table_data)
            
else:
    st.warning("Waiting for Bob to generate his keys.")

# Emulated Transmission Channel
st.divider()
st.write("")
st.write("")
st.write("")
if st.session_state.ciphertext and not st.session_state.transmission_done:
    st.markdown("<h4 style='text-align: center;'>Transmission</h4>", unsafe_allow_html=True)
    terminal_output = st.empty()
    progress_bar = st.progress(0)
    
    logs = [
        "[Point A] Initiating secure tunnel...",
        "[Point A] Encrypting payloads...",
        "[Network] Routing through proxy node 1...",
        "[Network] Bypassing firewall...",
        "[Network] Routing through proxy node 2...",
        "[Point B] Packets arriving...",
        "[Point B] Ciphertext fully received."
    ]
    
    for i in range(100):
        time.sleep(0.02) # Simulate network delay
        progress_bar.progress(i + 1)
        
        idx = int((i / 100) * len(logs))
        if idx < len(logs):
            display_text = "\n".join(logs[:idx+1])
            terminal_output.code(display_text, language="bash")
            
    st.session_state.transmission_done = True
    st.rerun()
elif st.session_state.transmission_done:
    st.success("Transmission Complete")
    logs = [
        "[Point A] Initiating secure tunnel...",
        "[Point A] Encrypting payloads...",
        "[Network] Routing through proxy node 1...",
        "[Network] Bypassing firewall...",
        "[Network] Routing through proxy node 2...",
        "[Point B] Packets arriving...",
        "[Point B] Ciphertext fully received."
    ]
    st.code("\n".join(logs), language="bash")
else:
    st.markdown("<div style='text-align: center; color: gray; margin-top: 50px;'>-- Channel --</div>", unsafe_allow_html=True)

# Point B: Bob
st.divider()
st.header("Point B (Bob)")
st.markdown("Bob receives the ciphertext and decrypts it with his private key.")

if st.session_state.transmission_done:
    st.info("Received Ciphertext (array of large integers):")
    
    # Displaying array cleanly, truncated if too large
    cipher_str = str(st.session_state.ciphertext)
    if len(cipher_str) > 200:
        st.code(cipher_str[:200] + " ... [truncated]", language="text")
    else:
        st.code(cipher_str, language="text")
        
    st.metric("Encryption Time (Alice)", f"{st.session_state.encryption_time:.2f} ms")
    
    if st.button("Decrypt Ciphertext"):
        with st.spinner("Decrypting..."):
            plain, dec_time = rsa_core.decrypt(st.session_state.private_key, st.session_state.ciphertext)
            st.session_state.decrypted_msg = plain
            st.session_state.decryption_time = dec_time
    
    if st.session_state.decrypted_msg is not None:
        st.success("Decryption Successful!")
        st.text_area("Decrypted Message:", value=st.session_state.decrypted_msg, height=100, disabled=True)
        st.metric("Decryption Time", f"{st.session_state.decryption_time:.2f} ms")
        
        c_val = st.session_state.ciphertext[0]
        first_char = st.session_state.decrypted_msg[0]
        m_val = ord(first_char)
        d, n = st.session_state.private_key
        with st.expander("Show Detailed Math & Character Decryption Table", expanded=True):
            st.markdown("#### First Ciphertext Block Sample Step:")
            st.markdown(f"**Ciphertext Block:** `{c_val}`")
            st.latex(rf"M = {c_val}^{{{d}}} \pmod{{{n}}} = {m_val}")
            st.markdown(f"**ASCII Code:** `{m_val}` → **Recovered Character:** `{first_char}`")
            
            st.markdown("#### Full Message Character-by-Character Decryption Table:")
            dec_table_data = []
            for idx, ch in enumerate(st.session_state.decrypted_msg):
                ascii_code = ord(ch)
                cipher_block = st.session_state.ciphertext[idx]
                dec_table_data.append({
                    "Index": idx + 1,
                    "Ciphertext Block (C)": str(cipher_block),
                    "Formula": f"{cipher_block}^{d} mod n",
                    "Decoded ASCII (M)": ascii_code,
                    "Recovered Character": ch
                })
            st.table(dec_table_data)
else:
    st.warning("Waiting for ciphertext...")

if st.session_state.decrypted_msg is not None:
    st.divider()
    st.header("Proof of Correctness")
    st.markdown("Why does $C^d \\pmod{n}$ perfectly reverse $M^e \\pmod{n}$?")
    with st.expander("Show Mathematical Proof", expanded=False):
        st.markdown("According to the rules of modular arithmetic and Euler's Totient Theorem, we can prove that decryption will always yield the original message:")
        st.latex(r"C \equiv M^e \pmod{n}")
        st.latex(r"M' \equiv C^d \equiv (M^e)^d \equiv M^{ed} \pmod{n}")
        st.markdown(r"Since $d \equiv e^{-1} \pmod{\phi(n)}$, we know that $ed = 1 + k\phi(n)$ for some integer $k$.")
        st.latex(r"M^{ed} \equiv M^{1 + k\phi(n)} \equiv M^1 \cdot (M^{\phi(n)})^k \pmod{n}")
        st.markdown(r"By **Euler's Theorem**, $M^{\phi(n)} \equiv 1 \pmod{n}$.")
        st.latex(r"M \cdot (1)^k \equiv M \pmod{n}")
        st.success("Thus, the decrypted message is mathematically guaranteed to equal the original message $M$!")
