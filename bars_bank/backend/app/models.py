from pydantic import BaseModel
from typing import Optional

class HandshakeRequest(BaseModel): 
    user_agent: str
    resolution: str

class LoginRequest(BaseModel): 
    username: str
    password: str
    color_pin: Optional[str] = None # Для цветной аутентификации

class VerifyOTPRequest(BaseModel): 
    username: str
    otp_code: str
    totp_code: Optional[str] = None # Для 2FA Google Authenticator

class RegisterRequest(BaseModel): 
    username: str
    phone: str
    password: str

class UpdateUserReq(BaseModel): 
    phone: str

class DepositReq(BaseModel): 
    amount: float

# 🔥 Вот тут главное изменение: добавлено поле signature
class TransferReq(BaseModel): 
    transfer_type: str
    to_account: str
    amount: float
    signature: str 

class InvestReq(BaseModel): 
    ticker: str
    amount: float

class GoalReq(BaseModel): 
    name: str
    target: float

class GoalFundReq(BaseModel): 
    name: str
    amount: float

class GoalDelReq(BaseModel): 
    name: str

class CardIdReq(BaseModel): 
    card_id: str

class CardDelReq(BaseModel): 
    card_id: str
    otp_code: str

class ChatRequest(BaseModel): 
    message: str

class IPActionReq(BaseModel):
    ip: Optional[str] = None
    username: Optional[str] = None
    reason: Optional[str] = "Manual ban by Administrator"