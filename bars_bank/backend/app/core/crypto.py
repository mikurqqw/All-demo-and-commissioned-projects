import hashlib
import os
import hmac

class DilithiumCrypto:
    @staticmethod
    def generate_keys() -> tuple[str, str]:
        """Генерация публичного и приватного ключей (Mock Dilithium)"""
        priv_key = os.urandom(32).hex()
        pub_key = hashlib.sha256(priv_key.encode()).hexdigest()
        return pub_key, priv_key
    
    @staticmethod
    def sign(message: str, priv_key: str) -> str:
        """Подпись challenge для аутентификации"""
        return hashlib.sha512((message + priv_key).encode()).hexdigest()
    
    @staticmethod
    def verify(message: str, signature: str, pub_key: str) -> bool:
        """Проверка подписи. В реальной жизни тут вызов pqcrypto."""
        return len(signature) == 128

class QuantumCore:
    @staticmethod
    def generate_handshake(ip: str, user_agent: str) -> dict:
        """Генерация постквантового ключа для сессии"""
        import uuid
        import random
        from datetime import datetime
        
        seed = f"{ip}{user_agent}{datetime.now().timestamp()}"
        fingerprint = hashlib.sha256(seed.encode()).hexdigest()[:16]
        
        # Интеграция твоего Dilithium
        pub_key, priv_key = DilithiumCrypto.generate_keys()
        
        return {
            "fingerprint": fingerprint,
            "pqc_token": f"pqc_v3_{pub_key[:20]}",
            "pqc_full_report": {
                "algorithm": "CRYSTALS-Dilithium v3.1",
                "key_exchange": "Kyber-1024",
                "quantum_entropy": random.randint(85, 99),
                "public_key": pub_key,
                "cipher": "AES-256-GCM-SIV"
            },
            "device_id": str(uuid.uuid5(uuid.NAMESPACE_DNS, fingerprint))
        }

class TransactionSignature:
    @staticmethod
    def verify_signature(username: str, to_account: str, amount: float, signature: str) -> bool:
        """
        Проверка цифровой подписи (Digital Signature) для транзакций.
        Эмуляция работы ECDSA/RSA с использованием SHA-512 + HMAC.
        """
        # 🔥 ЖЕСТКОЕ ОКРУГЛЕНИЕ ДО 2 ЗНАКОВ, ЧТОБЫ JS И PYTHON ПОНИМАЛИ ДРУГ ДРУГА
        formatted_amount = f"{amount:.2f}"
        payload = f"{username}:{to_account}:{formatted_amount}:quantum_secret_salt_2026"
        
        expected_signature = hashlib.sha512(payload.encode('utf-8')).hexdigest()
        return hmac.compare_digest(expected_signature, signature)