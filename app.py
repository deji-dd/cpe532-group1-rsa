import streamlit as st
import time
import rsa_core

import random

st.set_page_config(page_title="RSA Visualizer", layout="wide")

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
st.markdown("A clean, interactive demonstration of textbook RSA algorithm parameters, encryption, transmission, and decryption.")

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
        st.code(f"p = {st.session_state.p}\nq = {st.session_state.q}\n\nModulus (n) = {n}\n\nPublic Exponent (e) = {e}\nPrivate Exponent (d) = {d}", language="text")

st.divider()

# Main layout for communication
col_alice, col_channel, col_bob = st.columns([3, 1, 3])

# Point A: Alice
with col_alice:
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
                
    else:
        st.warning("Waiting for Bob to generate his keys.")

# Emulated Transmission Channel
with col_channel:
    st.write("")
    st.write("")
    st.write("")
    if st.session_state.ciphertext and not st.session_state.transmission_done:
        progress_bar = st.progress(0)
        status_text = st.empty()
        status_text.text("Transmitting...")
        for i in range(100):
            time.sleep(0.01) # Simulate network delay
            progress_bar.progress(i + 1)
        status_text.text("Delivered!")
        st.session_state.transmission_done = True
        st.rerun()
    elif st.session_state.transmission_done:
        st.success("Delivered!")
    else:
        st.markdown("<div style='text-align: center; color: gray; margin-top: 50px;'>-- Channel --</div>", unsafe_allow_html=True)

# Point B: Bob
with col_bob:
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
    else:
        st.warning("Waiting for ciphertext...")
