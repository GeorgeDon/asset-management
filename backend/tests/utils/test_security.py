import pytest
from datetime import datetime, timedelta, timezone

from app.core.security import (
    create_access_token,
    create_refresh_token,
    verify_token,
    verify_password,
    get_password_hash,
)


class TestSecurityPassword:
    def test_password_hashing(self):
        password = "TestPassword123!"
        hashed = get_password_hash(password)

        assert hashed != password
        assert len(hashed) > 0

    def test_password_verification_correct(self):
        password = "TestPassword123!"
        hashed = get_password_hash(password)

        assert verify_password(password, hashed) is True

    def test_password_verification_incorrect(self):
        password = "TestPassword123!"
        hashed = get_password_hash(password)

        assert verify_password("WrongPassword", hashed) is False

    def test_different_passwords_different_hashes(self):
        password1 = "Password1!"
        password2 = "Password2!"

        hash1 = get_password_hash(password1)
        hash2 = get_password_hash(password2)

        assert hash1 != hash2


class TestSecurityTokens:
    def test_create_access_token(self):
        data = {"sub": "user123", "username": "testuser"}
        token = create_access_token(data)

        assert token is not None
        assert len(token) > 0
        assert isinstance(token, str)

    def test_create_refresh_token(self):
        data = {"sub": "user123", "username": "testuser"}
        token = create_refresh_token(data)

        assert token is not None
        assert len(token) > 0
        assert isinstance(token, str)

    def test_verify_valid_access_token(self):
        data = {"sub": "user123", "username": "testuser"}
        token = create_access_token(data)
        payload = verify_token(token)

        assert payload is not None
        assert payload["sub"] == "user123"
        assert payload["username"] == "testuser"
        assert payload["type"] == "access"

    def test_verify_valid_refresh_token(self):
        data = {"sub": "user123", "username": "testuser"}
        token = create_refresh_token(data)
        payload = verify_token(token)

        assert payload is not None
        assert payload["sub"] == "user123"
        assert payload["type"] == "refresh"

    def test_verify_invalid_token(self):
        payload = verify_token("invalid.token.here")
        assert payload is None

    def test_verify_tampered_token(self):
        data = {"sub": "user123", "username": "testuser"}
        token = create_access_token(data)
        tampered_token = token[:-5] + "xxxxx"
        payload = verify_token(tampered_token)
        assert payload is None

    def test_access_token_expiration(self):
        data = {"sub": "user123"}
        short_delta = timedelta(minutes=-1)
        token = create_access_token(data, expires_delta=short_delta)
        payload = verify_token(token)
        assert payload is None

    def test_custom_expiration(self):
        data = {"sub": "user123"}
        custom_delta = timedelta(hours=1)
        token = create_access_token(data, expires_delta=custom_delta)
        payload = verify_token(token)

        assert payload is not None
        assert payload["sub"] == "user123"
