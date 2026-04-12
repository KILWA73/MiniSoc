---
name: crypto-implementation-reviewer
description: |
  Auditing the use of algorithms like AES-256 for proper key management and IV usage. Trigger when the user asks to "review my encryption", "how do I encrypt this",  or "is my AES implementation secure?".
---

# Cryptography Implementation Reviewer

## Workflow
1. **Algorithm Check:** Ensure modern, secure algorithms are used (e.g., AES-256-GCM, ChaCha20-Poly1305). Flag deprecated/weak algorithms immediately (DES, 3DES, RC4, AES-ECB).
2. **IV/Nonce Management:** Verify that Initialization Vectors (IV) or nonces are generated securely (cryptographically random) and NEVER reused for the same key.
3. **Key Management:** Ensure encryption keys are NOT hardcoded in the source code. They must be loaded from secure environment variables or a KMS.
4. **Authenticated Encryption:** Enforce the use of authenticated encryption (like GCM) to detect ciphertext tampering.
5. **Output Format:** Provide a secure encryption/decryption snippet using the language's native/standard cryptography library.